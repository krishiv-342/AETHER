'use strict';
const el = id => document.getElementById(id);
const labs = [
  ['Ohm’s law','Beginner','Find 10 mA at 6 V','Set the supply to 6 V. Adjust R₁ until the current reaches 10 mA. What happens if you double R₁?',6,300,400],
  ['Networks','Intermediate','Turn 10 mA into 40 mA','Use 8 V and two 400 Ω resistors. Compare series with parallel. Which connection draws 40 mA?',8,400,400],
  ['Zener diode','Advanced','Repair the regulator','Set 12 V. Restore a 5.1 V output with 5–10 mA through the Zener. Try a lighter load or a smaller series resistor.',12,900,400]
];
const quizzes = [
  [['At fixed voltage, double R₁. What happens to current?',['It doubles','It halves','No change'],1,'I = V ÷ R. Twice the denominator gives half the current.'],
   ['At fixed resistance, double voltage. What happens to power?',['×2','×4','×½'],1,'P = V² ÷ R. Doubling V multiplies power by four.'],
   ['At 9 V with 300 Ω, predict the current.',['30 mA','3 mA','300 mA'],0,'9 ÷ 300 = 0.03 A, or 30 mA.']],
  [['Two equal resistors switch from series to parallel. Supply current?',['×2','×½','×4'],2,'Resistance falls from 2R to R/2. Current rises fourfold.'],
   ['In series, which resistor carries more current?',['Larger','Smaller','Equal'],2,'There is only one path for charge.'],
   ['Two 400 Ω branches share 8 V in parallel. Voltage across each?',['8 V','4 V','16 V'],0,'Each branch connects to both supply terminals.']],
  [['At 4 V input, can this passive circuit maintain 5.1 V?',['Yes','No'],1,'The divider output cannot exceed the source.'],
   ['While regulated, increase load resistance. Zener current?',['Rises','Falls','Unchanged'],0,'Load current falls. More of the fixed series current enters the Zener.'],
   ['With 12 V, 500 Ω series and 1 kΩ load, predict Zener current.',['13.8 mA','5.1 mA','8.7 mA'],2,'The source supplies 13.8 mA. Subtract the 5.1 mA load current.']]
];
let lab, x, pin, attempts, q, misses;
const done = sessionData.completed();
function progress(){
  sessionData.saveCompleted(done);
  const goals = [...done].filter(n=>n<3).length;
  const solved=[...done].filter(n=>n>=12).length;
  el('progress').textContent = goals+' / 3 experiments · '+(done.size-goals-solved)+' / 9 predictions · '+solved+' / 3 faults';
  dashboard();
}
const fmt = n => String(+n.toFixed(2));

function readings(y){
  return [
    [['Current',y.current,'mA'],['Resistance',x.r,'Ω'],['Power',y.power,'mW']],
    [['Supply',y.current,'mA'],['Equivalent',y.resistance,'Ω'],['Through R₂',y.branch,'mA']],
    [['Output',y.output,'V'],['Zener',y.zener,'mA'],['Supply',y.current,'mA']]
  ][lab];
}
function update(){
  const y = solve(lab,x);
  el('drawing').replaceChildren(drawCircuit(lab,x,y));
  drawLivePlot(lab,x,y);
  tamilGuide();
  const meters = readings(y);
  displayMeters(meters);
  el('comparison').textContent = pin ? 'Pinned at '+pin.setup+' · '+meters.map(([name,n,u],i)=>
    name+' '+fmt(pin.values[i][1])+' → '+fmt(n)+' '+u).join(' · ') : '';
  el('why').textContent = [
    ()=>'I = V / R. '+x.v+' V ÷ '+x.r+' Ω gives '+fmt(y.current)+' mA. More resistance restricts current at the same voltage.',
    ()=>(x.parallel?'Both paths receive '+x.v+' V. Their currents add, so equivalent resistance is below either resistor.':'One path carries the same current through both resistors. Their resistances add.')+' The supply sees '+fmt(y.resistance)+' Ω.',
    ()=>y.zener ? 'The diode holds 5.1 V. Of '+fmt(y.current)+' mA supplied, '+fmt(5100/x.load)+' mA feeds the load. The rest flows through the Zener.' :
    'The divider gives '+fmt(y.output)+' V. Regulation requires more than '+fmt(5.1*(1+x.r/x.load))+' V input with this load. Increase load resistance to draw less current.'
  ][lab]();
  el('feedback').textContent='';
}
function start(i,setup=null,fault=false){
  detective=fault;
  el('detective').setAttribute('aria-pressed',String(fault));
  el('detective').textContent=fault?'Leave Circuit Detective':'Circuit Detective';
  lab=i; pin=null; attempts=0; q=0;
  const [title,,task,steps,v,r,load]=labs[i];
  const mission=faults[i];
  x=setup?{...setup}:fault?{v:mission[2],r:mission[3],load:mission[4],parallel:false}:{v,r,load,parallel:false};
  document.querySelectorAll('nav button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  el('title').textContent=title;
  el('task').textContent=fault?mission[0]:task;
  el('brief').textContent=fault?mission[1]:['Keep 6 V and tune R₁.','Use 8 V with two 400 Ω resistors.','At 12 V aim for 5.1 V out and 5–10 mA through the Zener.'][i];
  el('steps').textContent=fault?mission[1]:steps;
  el('pin').textContent='Pin readings';
  buildControls(i);
  update();
  quiz();
  progress();
}

function buildControls(i) {
  el('controls').replaceChildren();
  if(i===1){
    const mode = htmlNode('select');
    mode.id='mode';
    mode.append(htmlNode('option','Series'),htmlNode('option','Parallel'));
    const connection = htmlNode('label','Connection');
    connection.append(mode);
    el('controls').append(connection);
    el('mode').selectedIndex=x.parallel?1:0;
    el('mode').onchange=e=>{x.parallel=e.target.selectedIndex===1;update()};
  }
  const controls = [
    ['v','Supply voltage','V'],
    ['r','Resistance R₁','Ω'],
    ['load',i===2?'Load resistance':'Resistance R₂','Ω']
  ];
  for(const [key,name,unit] of controls){
    if(!i && key==='load') continue;
    const {min,max,step}=limits[key];
    const label=document.createElement('label');
    label.htmlFor=key;
    label.textContent=name;
    const readout=htmlNode('output',x[key]+' '+unit);
    readout.setAttribute('aria-hidden','true');
    label.append(readout);
    const slider=document.createElement('input');
    Object.assign(slider,{type:'range',id:key,min,max,step,value:x[key]});
    slider.setAttribute('aria-valuetext',readout.textContent);
    slider.oninput=()=>{
      const candidate=Number(slider.value);
      if(!validSetting(key,candidate)){
        slider.value=x[key];
        return;
      }
      x[key]=candidate;
      readout.textContent=x[key]+' '+unit;
      slider.setAttribute('aria-valuetext',readout.textContent);
      update();
    };
    el('controls').append(label,slider);
  }
}
function guide(hint){
  if(detective){
    if(repaired(lab,x)){
      done.add(12+lab);progress();
      el('feedback').textContent='Fault solved. Pin your repair to keep it in Learning analytics.';
    }else{
      attempts++;
      el('feedback').textContent=hint||attempts>1?faults[lab][5]:'Still outside the target. '+faults[lab][1];
    }
    return;
  }
  if(goal(lab,x)){
    done.add(lab); progress();
    el('feedback').textContent='Goal reached. Pin these readings and change one input to test your explanation.';
    return;
  }
  attempts++;
  const y=solve(lab,x);
  const tips=[
    x.v!==6?'Set 6 V first.':y.current>10?'Current is high. Increase R₁.':'Current is low. Reduce R₁.',
    x.v!==8||x.r!==400||x.load!==400?'Use 8 V and two equal 400 Ω resistors.':'Try a second path for current.',
    x.v!==12?'Set 12 V first.':y.zener<5?'Too little Zener current. Reduce R₁ or increase load resistance.':'Too much Zener current. Increase R₁.'
  ];
  el('feedback').textContent=tips[lab]+(attempts>1||hint?' '+['R = 6 / 0.010 = 600 Ω.','Parallel halves the resistance of one equal resistor.','Try 550 Ω in series with a 1000 Ω load.'][lab]:'');
}
function quiz(){
  misses=0;
  tamilGuide();
  const [prompt,choices,correct,reason]=quizzes[lab][q];
  el('question').textContent=(q+1)+'/3 · '+prompt;
  el('answer').textContent='';
  el('next').hidden=true;
  el('options').replaceChildren();
  choices.forEach((choice,i)=>{
    const b=document.createElement('button');
    b.textContent=choice;
    b.onclick=()=>{
      if(!misses){
        const key=3*lab+q;
        memory.stats[key]=record(memory.stats[key],i===correct);
        saveLearning();dashboard();
      }
      if(i!==correct){
        misses++;
        el('answer').textContent='Try again. '+(misses>1?reason:['Check which variable is in the denominator. Use P = VI for power.','Trace each path from the positive terminal.','Subtract load current from supply current. The source sets the upper voltage limit.'][lab]);
        return;
      }
      done.add(3+lab*3+q); progress();
      el('answer').textContent='Correct. '+reason;
      el('next').hidden=false;
      el('next').textContent=q===2?'Review predictions ↻':'Next prediction →';
      el('next').focus();
      el('options').replaceChildren();
    };
    el('options').append(b);
  });
}
labs.forEach(([name,level],i)=>{
  const b=document.createElement('button');
  b.append(htmlNode('span','0'+(i+1)+' · '+level),name);
  b.onclick=()=>start(i);
  document.querySelector('nav').append(b);
});
el('next').onclick=()=>{q=(q+1)%3;quiz();el('options').firstChild.focus()};
el('hint').onclick=()=>guide(true);
el('check').onclick=()=>guide(false);
el('reset').onclick=()=>start(lab,null,detective);
el('pin').onclick=()=>{
  if(pin){
    pin=null;
  }else{
    rememberSetup();
    const topology=lab===1 ? (x.parallel?' parallel':' series') : '';
    const second=lab ? ', '+x.load+' Ω' : '';
    pin={
      setupData:{...x},
      values:readings(solve(lab,x)),
      setup:x.v+' V, '+x.r+' Ω'+second+topology
    };
  }
  el('pin').textContent=pin?'Unpin':'Pin readings';update();
};
el('clear').onclick=()=>{if(confirm('Clear progress, practice scores and saved experiments on this device?')){done.clear();memory=sessionData.empty();saveLearning();start(lab)}};
el('theme').onclick=()=>{el('theme').textContent=document.body.classList.toggle('light')?'Dark mode':'Light mode'};
el('motion').onclick=()=>{el('motion').textContent=document.body.classList.toggle('paused')?'Resume flow':'Pause flow'};
if(matchMedia('(prefers-reduced-motion: reduce)').matches) el('motion').click();
if(matchMedia('(prefers-color-scheme: light)').matches) el('theme').click();
start(0);
connectTools();
