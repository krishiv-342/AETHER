'use strict';
// All labels are text. SVG element types and attributes are chosen by this module.
function htmlNode(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

function svgNode(tag, attributes, text) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
  if (text !== undefined) node.textContent = text;
  return node;
}

function svgLabel(x, y, text) {
  return svgNode('text', {x, y}, text);
}

function drawCircuit(id, input, result) {
  const {v, r, load, parallel} = input;
  const split = id === 1 && parallel;
  const diode = id === 2;
  const junction = split ? 255 : diode ? 320 : 460;
  const resistor = 'H190 l10 -12 18 24 18 -24 18 24 18 -24 18 24 10 -12';
  const vertical = 'v42 l-12 10 24 14 -24 14 24 14 -24 14 12 10 V218';
  const supply = 'M90 114 V52 '+(split ? '' : resistor)+' H'+junction+
    ' M'+junction+' 218 H90 V148';
  const outer = 'M'+junction+' 52 H460 '+(id ? vertical : 'V218')+' H'+junction;
  const branch = split ? 'M255 52 '+vertical : diode ? 'M320 52 V111 M320 147 V218' : '';
  const description = [
    v+' V across '+r+' ohms',
    r+' and '+load+' ohms in '+(split ? 'parallel' : 'series'),
    'Series resistor feeding a 5.1 V Zener in parallel with the load'
  ][id];
  const drawing = svgNode('svg', {viewBox:'0 0 600 260', role:'img', 'aria-label':description});
  const wires = svgNode('g', {fill:'none', stroke:'currentColor', 'stroke-width':3, 'stroke-linejoin':'round'});
  const flow = (d, current) => svgNode('path', {d, class:'flow '+flowRate(current)});
  const outerCurrent = split ? result.branch : diode ? 1000*result.output/load : result.current;
  wires.append(svgNode('path', {d:[supply,outer,branch,'M58 114 H122 M73 148 H107'].join(' ')}),
    flow(supply,result.current), flow(outer,outerCurrent));
  if (split || result.zener) wires.append(flow(branch,split ? 1000*v/r : result.zener));
  if (diode) wires.append(svgNode('path',{d:'M295 101 V111 H345 V121 M300 147 L320 111 L340 147 Z'}));
  drawing.append(wires, svgLabel(44,137,v+' V'), svgLabel(66,101,'+'), svgLabel(67,171,'−'),
    svgLabel(245,29,'R₁ '+r+' Ω'), id ? svgLabel(535,137,(diode?'RL ':'R₂ ')+load+' Ω')
      : svgLabel(519,139,fmt(result.current)+' mA'));
  if (diode) drawing.append(svgLabel(252,135,'5.1 V'), svgLabel(320,246,result.zener?'Regulating':'Off'));
  return drawing;
}

function drawSweep(model) {
  const svg = svgNode('svg', {viewBox:'0 0 540 165',role:'img','aria-label':model.description});
  svg.append(svgNode('path',{stroke:'currentColor',opacity:0.4,fill:'none',d:'M68 20V130H500'}));
  for (const line of model.lines) {
    const group = svgNode('g',{stroke:line.pinned?'var(--gold)':'var(--cyan)'});
    const trace = svgNode('polyline',{points:line.points,fill:'none','stroke-width':3});
    if (line.pinned) trace.setAttribute('stroke-dasharray','6 5');
    group.append(trace,svgNode('circle',{cx:line.cx,cy:line.cy,r:line.pinned?7:4,'stroke-width':3,fill:'none'}));
    svg.append(group);
  }
  svg.append(svgLabel(31,25,model.max),svgLabel(31,47,model.unit),
    svgLabel(68,154,'0'),svgLabel(284,154,'9 V'),svgLabel(500,154,'18 V'));
  return svg;
}

function drawLivePlot(id,input,result) {
  const regulated = id === 2;
  const points = sweep(id,input);
  const unit = regulated ? 'V' : 'mA';
  const max = regulated ? 6 : points.at(-1)[1];
  const px = volts => 54+volts*24;
  const py = n => 126-104*n/max;
  const value = regulated ? result.output : result.current;
  const caption = input.v+' V input → '+fmt(value)+' '+unit;
  const svg = svgNode('svg',{viewBox:'0 0 535 160',role:'img','aria-label':caption});
  const cx = px(input.v), cy = py(value);
  svg.append(
    svgNode('path',{d:'M54 22H486V126H54ZM54 74H486M270 22V126',stroke:'var(--line)',fill:'none'}),
    svgNode('polyline',{points:points.map(([v,n])=>px(v)+','+py(n)).join(' '),stroke:'var(--cyan)',fill:'none','stroke-width':3}),
    svgNode('path',{d:'M'+cx+' 126V'+cy+'H54',stroke:'var(--gold)','stroke-dasharray':'4 4',fill:'none'}),
    svgNode('circle',{cx,cy,r:6,fill:'var(--gold)'}),
    svgLabel(27,26,+max.toFixed(1)),svgLabel(27,50,unit),svgLabel(54,150,'0'),
    svgLabel(270,150,'9 V'),svgLabel(486,150,'18 V'));
  const explanation = regulated
    ? (points.at(-1)[1]<5.1?'No regulation within this sweep.':'The flat section is the 5.1 V limit.')
    : 'The slope is steeper at lower equivalent resistance.';
  el('axis').textContent = regulated?'Output voltage vs supply voltage':'Supply current vs voltage';
  el('plot').replaceChildren(svg,htmlNode('p',caption+' · '+explanation));
}

function displayMeters(meters) {
  el('meters').replaceChildren(...meters.map(([name,n,unit])=>{
    const item = htmlNode('div',name);
    item.append(htmlNode('b',fmt(n)+' '+unit));
    return item;
  }));
}
