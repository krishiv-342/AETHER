'use strict';
// Independent helpers for the mentor and printable report. No user HTML is accepted.
function studyTools(solve, sweep) {
  const number = n => String(+n.toFixed(3));
  function measure(i,a) {
    const y = solve(i,a);
    const value = i===2 ? y.output : y.current;
    return {value, unit:i===2?'V':'mA', reading:number(value)+(i===2?' V':' mA'), y};
  }
  function inputs(i,a) {
    return a.v+' V · '+a.r+' Ω'+(i?' / '+a.load+' Ω':'')+
      (i===1?(a.parallel?' parallel':' series'):'');
  }
  function formula(i,a) {
    return [
      'I = V / R₁ · P = VI',
      (a.parallel?'Rₑ = R₁R₂ / (R₁ + R₂)':'Rₑ = R₁ + R₂')+' · I = V / Rₑ',
      'Vout = min(5.1 V, Vin × RL / (R₁ + RL)) · IZ = (Vin − Vout) / R₁ − Vout / RL'
    ][i];
  }
  function explain(i,a){
    const {reading,y}=measure(i,a);
    if(i===0)return a.v+' V ÷ '+a.r+' Ω × 1000 = '+reading+'. Multiplying by '+a.v+' V gives '+number(y.power)+' mW.';
    if(i===1)return a.parallel?
      'Both paths have '+a.v+' V across them. Their currents add to '+reading+' ('+number(1000*a.v/a.r)+' mA + '+number(y.branch)+' mA, rounded).':
      'The same current passes through both resistors. '+a.v+' V ÷ '+number(y.resistance)+' Ω × 1000 = '+reading+'.';
    if(!y.zener)return 'The divider delivers '+reading+'. To conduct, the ideal Zener needs input above '+number(5.1*(1+a.r/a.load))+' V at these resistances. Reducing R₁ lowers this threshold.';
    return 'Output holds at 5.1 V. Supply '+number(y.current)+' mA minus load '+number(5100/a.load)+' mA gives '+number(y.zener)+' mA through the diode (rounded).';
  }
  function comparison(i,old,a){
    const keys=['v','r',...(i?['load']:[]),...(i===1?['parallel']:[])];
    const changed=keys.filter(k=>old[k]!==a[k]);
    if(!changed.length)return 'Change one control to compare with the pinned setup.';
    const before=measure(i,old),after=measure(i,a);
    const diff=after.value-before.value;
    const result=before.reading+' → '+after.reading+'. ';
    if(changed.length>1)return result+'Several controls changed. Repeat with one change to isolate its effect.';
    const key=changed[0];
    const cause={v:'Supply voltage',r:'R₁',load:i===2?'Load resistance':'R₂',parallel:'Connection'}[key];
    if(Math.abs(diff)<1e-9)return result+cause+' changed while regulation held the output steady. Zener current changed from '+number(before.y.zener)+' to '+number(after.y.zener)+' mA.';
    const percent=Math.abs(100*diff/before.value);
    const trend=percent<0.05?'less than 0.05%':number(percent)+'%';
    const why=key==='parallel'?'Parallel paths reduce equivalent resistance.':
      i===2?'The divider sets the voltage until the 5.1 V limit is reached.':
      key==='v'?'Current follows voltage at fixed resistance.':'Increasing equivalent resistance reduces current at fixed voltage.';
    return result+cause+' changed. '+(i===2?'Output':'Current')+(diff>0?' rose by ':' fell by ')+trend+'. '+why;
  }
  function mentor(i,a,old,question,goalText){
    const s=question.toLowerCase().trim();
    if(/wrong|goal|hint|stuck|repair|fix|mistake/.test(s))return goalText;
    if(/double|twice|2x/.test(s)&&/voltage|supply|r1|r₁|resistan|load|r2|r₂/.test(s)){
      const key=/load|r2|r₂/.test(s)&&i?'load':/resistan|r1|r₁/.test(s)?'r':'v';
      const next={...a,[key]:2*a[key]};
      const limit={v:18,r:1200,load:2000}[key];
      return 'Doubling '+({v:'supply voltage',r:'R₁',load:i===2?'load resistance':'R₂'}[key])+
        (next[key]>limit?' (theoretical, beyond the slider)':'')+'. '+comparison(i,a,next);
    }
    if(/change|decreas|increas|fell|drop|compare|rise/.test(s)){
      return old?comparison(i,old,a):'Pin readings, change one input and ask again. '+explain(i,a);
    }
    if(/why|how|current|voltage|power|resist|zener|regulat|calculate|explain|series|parallel/.test(s))return explain(i,a);
    return 'Try “Explain this result”, “Double the voltage”, “What changed?” or “Check my goal”.';
  }
  function chart(i,a,old){
    const sets=old?[sweep(i,old),sweep(i,a)]:[sweep(i,a)];
    const top=i===2?6:Math.max(...sets.map(points=>points.at(-1)[1]));
    const X=v=>68+v*24, Y=n=>130-110*n/top;
    const unit=i===2?'V':'mA';
    const lines=sets.map((points,j)=>{
      const prior=old&&j===0, setup=prior?old:a;
      return '<g stroke="'+(prior?'#ce8432':'#159e98')+'"><polyline fill="none" stroke-width="3" '+
        (prior?'stroke-dasharray="6 5" ':'')+'points="'+points.map(([v,n])=>X(v)+','+Y(n)).join(' ')+'"/>'+
        '<circle cx="'+X(setup.v)+'" cy="'+Y(measure(i,setup).value)+'" r="'+(prior?7:4)+'" stroke-width="3" fill="none"/></g>';
    }).join('');
    return '<svg viewBox="0 0 540 165" role="img" aria-label="Supply sweep from zero to eighteen volts">'+
      '<path stroke="currentColor" opacity=".5" fill="none" d="M68 20V130H500"/>'+lines+
      '<text x="31" y="25">'+number(+top.toFixed(1))+'</text><text x="31" y="47">'+unit+'</text>'+
      '<text x="68" y="154">0</text><text x="284" y="154">9 V</text><text x="500" y="154">18 V</text></svg>';
  }
  return {measure,inputs,formula,explain,comparison,mentor,chart};
}
if(typeof module!=='undefined')module.exports=studyTools;
