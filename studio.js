'use strict';
// Optional layer. The original workbench remains operable without this file.
function mountStudio(){
  const tools=studyTools(solve,sweep);
  const get=id=>document.getElementById(id);
  const create=(tag,text)=>{
    const node=document.createElement(tag);
    if(text!==undefined)node.textContent=text;
    return node;
  };
  const actions=document.querySelector('.tools');
  const board=document.querySelector('.grid');
  if(!board||!actions||typeof lab==='undefined')return;
  const coach=document.querySelector('.coach');
  const report=create('section');
  report.id='paper';
  report.hidden=true;
  board.after(report);
  const body=create('article');
  const print=create('button','Print / Save PDF');
  print.className='primary';
  print.onclick=()=>window.print();
  const back=create('button','Back to lab');
  report.append(back,print,body);
  const labButton=create('button','Laboratory');
  const recordButton=create('button','Lab record');
  actions.prepend(labButton);
  actions.append(recordButton);
  get('journal').textContent='Learning analytics';
  const panels=[get('dashboard'),get('sharePanel'),report];
  function closePanels(){
    panels.forEach(panel=>panel.hidden=true);
    board.hidden=false;
    get('tamil').hidden=!showTamil;
  }
  let showTamil=!get('tamil').hidden;
  function select(){
    const studying=panels.every(item=>item.hidden);
    labButton.setAttribute('aria-pressed',String(studying&&!detective));
    recordButton.setAttribute('aria-pressed',String(!report.hidden));
    get('journal').setAttribute('aria-expanded',String(!get('dashboard').hidden));
    get('teacher').setAttribute('aria-expanded',String(!get('sharePanel').hidden));
    get('language').setAttribute('aria-expanded',String(showTamil));
  }
  function labView(){
    closePanels();
    if(detective)start(lab);
    select();
  }
  labButton.onclick=labView;
  back.onclick=()=>{closePanels();select();recordButton.focus()};
  const capture=(button,fn)=>button.addEventListener('click',fn,true);
  // Preserve the original panel button's toggle and focus behaviour.
  for(const [id,own] of [['journal',get('dashboard')],['teacher',get('sharePanel')]]){
    capture(get(id),()=>{
      const wasHidden=own.hidden;
      closePanels();
      own.hidden=wasHidden;
    });
  }
  // Keep the assignment panel open so both success and validation messages are visible.
  for(const id of ['detective','language','practice','clear'])capture(get(id),closePanels);
  document.querySelector('nav').addEventListener('click',closePanels,true);
  get('history').addEventListener('click',closePanels,true);
  const form=create('form');
  form.id='mentor';
  const label=create('label','Ask the lab mentor');
  label.htmlFor='ask';
  const ask=create('input');
  ask.id='ask';ask.type='text';ask.maxLength=140;
  ask.placeholder='Why did the current change?';
  const send=create('button','Ask');
  send.type='submit';
  const quick=create('div');
  const reply=create('p');
  reply.setAttribute('role','status');
  const help=create('small','Offline · Rule-based');
  form.append(help,label,ask,send,quick,reply);
  coach.after(form);
  let prompt='',signature='';
  function goalAdvice(){
    if(detective)return repaired(lab,x)?'Fault solved. Explain what you changed.':faults[lab][1]+' '+faults[lab][5];
    if(goal(lab,x))return 'Target reached. Pin the result and change one variable to test it.';
    if(lab===0)return x.v!==6?'Set the supply to 6 V first.':(x.r<600?'Raise':'Lower')+' R₁. Use R = V / 0.010 A.';
    if(lab===1)return x.v!==8||x.r!==400||x.load!==400?'Restore 8 V and both 400 Ω resistors.':'Switch to parallel. Compare the two paths with the single series path.';
    if(x.v!==12)return 'Return the supply to 12 V.';
    return solve(lab,x).zener<5?'Too little Zener current. Try increasing the load resistance or reducing R₁.':'Zener current exceeds 10 mA. Increase R₁.';
  }
  function answer(){
    reply.textContent=tools.mentor(lab,x,pin?.setupData,prompt,goalAdvice());
  }
  form.onsubmit=e=>{e.preventDefault();prompt=ask.value;answer()};
  for(const s of ['Double voltage','What changed?','Check my goal']){
    const b=create('button',s);
    b.type='button';b.onclick=()=>{prompt=s;ask.value=s;answer()};
    quick.append(b);
  }
  const comparison=create('div');
  comparison.id='paired';
  get('comparison').after(comparison);
  function refresh(){
    select();
    const key=shareCode(lab,x)+'/'+detective+'/'+(pin?.setup||'');
    if(signature===key)return;
    if(signature && signature.split('-')[0]!==key.split('-')[0]){prompt='';ask.value='';reply.textContent=''}
    signature=key;
    if(prompt)answer();
    const old=pin?.setupData;
    comparison.replaceChildren();
    if(old){
      comparison.append(drawSweep(tools.chart(lab,x,old)));
      comparison.append(create('p','Shared scale · Dashed = pinned · Solid = now. '+tools.comparison(lab,old,x)));
    }
  }
  function renderRecord(){
    const old=pin?.setupData;
    
    const previous=memory.logs.map(assignment).filter(s=>s&&s.lab===lab&&shareCode(lab,s.x)!==shareCode(lab,x));
    const rows=[x,...previous.map(s=>s.x)].slice(0,6);
    const title=create('h2','AETHER · '+labs[lab][0]+(detective?' · Circuit Detective':''));
    const aim=create('p','Aim — '+get('task').textContent+'. '+get('brief').textContent);
    const figures=create('div');figures.className='figures';
    const circuit=get('drawing').firstElementChild.cloneNode(true);
    circuit.querySelectorAll('.flow').forEach(path=>path.remove());
    const graph=create('div');
    graph.append(drawSweep(tools.chart(lab,x,old)));
    graph.append(create('p',get('axis').textContent+(old?' · Dashed = pinned · Solid = now':'')));
    figures.append(circuit,graph);
    const table=create('table');
    const head=table.createTHead().insertRow();
    for(const col of ['Trial','Inputs',[ 'Current','Supply','Output'][lab],['Power','Equivalent R','Zener current'][lab]]){
      const th=create('th',col);th.scope='col';head.append(th);
    }
    const tbody=table.createTBody();
    rows.forEach((a,n)=>{
      const m=tools.measure(lab,a);
      const extra=lab===0?fmt(m.y.power)+' mW':lab===1?fmt(m.y.resistance)+' Ω':fmt(m.y.zener)+' mA';
      const row=tbody.insertRow();
      for(const value of [n?'Saved '+n:'Current',tools.inputs(lab,a),m.reading,extra])row.insertCell().textContent=value;
    });
    const success=detective?repaired(lab,x):goal(lab,x);
    body.replaceChildren(title,aim,create('b',tools.formula(lab,x)),figures,
      create('h3','Observations · ideal DC simulation'),table,
      create('h3',success?'Result · Target achieved':'Result · Target still open'),
      create('p',tools.explain(lab,x)),
      create('h3','Inference'),create('p',old?tools.comparison(lab,old,x):
        ['At fixed voltage, current is inversely proportional to resistance.','A parallel connection provides additional paths and reduces equivalent resistance.','Regulation begins when the divider would exceed 5.1 V.'][lab]),
      create('p','Simulated values · '+new Date().toLocaleDateString('en-GB')+' · '+shareCode(lab,x)));
  }
  recordButton.onclick=()=>{
    if(!report.hidden){closePanels();select();return}
    renderRecord();
    closePanels();get('tamil').hidden=true;board.hidden=true;report.hidden=false;
    select();back.focus();
  };
  function decorate(){
    [...get('scores').children].forEach((card,i)=>{
      if(card.querySelector('progress'))return;
      const meter=create('progress');
      meter.max=3;
      meter.value=[0,1,2].filter(j=>done.has(3+i*3+j)).length;
      meter.setAttribute('aria-label',labs[i][0]+' predictions completed');
      card.append(meter,create('span',meter.value+' / 3 predictions completed'));
    });
  }
  document.addEventListener('input',refresh);
  document.addEventListener('change',refresh);
  document.addEventListener('click',event=>{
    if(event.target===get('language'))showTamil=!get('tamil').hidden;
    refresh();decorate();
  });
  window.addEventListener('hashchange',()=>{closePanels();refresh();decorate()});
  refresh();decorate();
}
if(typeof document!=='undefined' && typeof studyTools==='function')mountStudio();
if(typeof module!=='undefined')module.exports=mountStudio;
