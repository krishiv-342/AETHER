'use strict';
const faults=[
  ['Restore the indicator','Keep 9 V. The indicator needs 15 mA. Which resistance will fix the excess current?',9,150,400,'Use R = 9 / 0.015.'],
  ['Balance two branches','At 6 V, supply two parallel branches with 15 mA each. The supply must deliver 30 mA.',6,400,200,'Choose parallel and use R = 6 / 0.015 for each branch.'],
  ['Recover the reference','Keep 10 V and a 1000 Ω load. Set series resistance for 4–5 mA through the Zener.',10,1100,1000,'The load draws 5.1 mA. Aim for about 9.8 mA total across a 4.9 V drop.']
];
let detective=false;
const topics=['Inverse resistance','Power and voltage','Ampere conversion','Topology','Series current','Parallel voltage','Supply limit','Current sharing','Zener balance'];
function restoreLearning(){
  try{
    const saved=JSON.parse(localStorage.getItem('aether-learning'));
    if(!Array.isArray(saved.stats)||!Array.isArray(saved.logs))throw Error();
    const stats=saved.stats.slice(0,9).map(a=>Array.isArray(a)&&a.length===3&&a.every(n=>Number.isSafeInteger(n)&&n>=0)&&a[0]>=a[1]&&a[1]>=a[2]?a:null);
    const logs=saved.logs.filter(s=>typeof s==='string'&&assignment(s)).slice(0,10);
    return {stats,logs};
  }catch{return {stats:[],logs:[]}}
}
let memory=restoreLearning();
function saveLearning(){
  try{localStorage.setItem('aether-learning',JSON.stringify(memory))}catch{}
}
function flowRate(mA){
  return mA<5?'slow':mA<15?'medium':mA<35?'fast':'rapid';
}
function plot(y){
  const points=sweep(lab,x);
  const unit=lab===2?'V':'mA';
  const max=lab===2?6:points.at(-1)[1];
  const px=v=>54+v*24, py=value=>126-104*value/max;
  const value=lab===2?y.output:y.current;
  const path=points.map(([v,n])=>px(v)+','+py(n)).join(' ');
  const caption=x.v+' V input → '+fmt(value)+' '+unit;
  el('axis').textContent=lab===2?'Output voltage vs supply voltage':'Supply current vs voltage';
  el('plot').innerHTML=`<svg viewBox="0 0 535 160" role="img" aria-label="${caption}">
    <path d="M54 22H486V126H54ZM54 74H486M270 22V126" stroke="var(--line)" fill="none"/>
    <polyline points="${path}" stroke="var(--cyan)" fill="none" stroke-width="3"/>
    <path d="M${px(x.v)} 126V${py(value)}H54" stroke="var(--gold)" stroke-dasharray="4 4" fill="none"/>
    <circle cx="${px(x.v)}" cy="${py(value)}" r="6" fill="var(--gold)"/>
    <text x="27" y="26">${+max.toFixed(1)}</text><text x="27" y="50">${unit}</text>
    <text x="54" y="150">0</text><text x="270" y="150">9 V</text><text x="486" y="150">18 V</text></svg>
    <p>${caption} · ${lab===2?(points.at(-1)[1]<5.1?'No regulation within this sweep.':'The flat section is the 5.1 V limit.'):'The slope is steeper at lower equivalent resistance.'}</p>`;
}
function rememberSetup(){
  const code=shareCode(lab,x);
  memory.logs=[code,...memory.logs.filter(s=>s!==code)].slice(0,10);
  saveLearning();dashboard();
}
function loadSetup(raw){
  const setup=assignment(raw.slice(raw.indexOf('#')));
  if(!setup){el('shareStatus').textContent='Invalid setup. Paste an AETHER code or link.';return}
  start(setup.lab,setup.x);
  el('shareStatus').textContent='Loaded. Try the guided goal.';
}
function dashboard(){
  const scores=el('scores');
  scores.replaceChildren();
  labs.forEach(([name],i)=>{
    const rows=memory.stats.slice(i*3,i*3+3);
    const total=rows.reduce((n,row)=>n+(row?.[0]||0),0);
    const hits=rows.reduce((n,row)=>n+(row?.[1]||0),0);
    const item=document.createElement('div');
    item.innerHTML='<b>'+name+'</b>'+(done.has(i)?'Goal reached':'Goal open')+'<br>'+hits+' / '+total+' correct on first try'+(done.has(12+i)?'<br>Fault solved':'');
    scores.append(item);
  });
  const queue=review(memory.stats);
  el('recommend').textContent=queue.length?'Review '+topics[queue[0]]+'. Get two first tries right in a row to clear this topic.':'Topics missed on two separate attempts will appear here.';
  el('practice').hidden=!queue.length;
  el('practice').onclick=()=>{
    const key=queue[0];
    start(Math.floor(key/3));q=key%3;quiz();el('options').firstChild.focus();
  };
  el('history').replaceChildren();
  memory.logs.forEach(code=>{
    const {lab:i,x:a}=assignment(code);
    const y=solve(i,a);
    const b=document.createElement('button');
    b.textContent=labs[i][0]+' · '+a.v+' V · '+a.r+' Ω'+(i?' / '+a.load+' Ω':'')+(i===1?(a.parallel?' parallel':' series'):'')+' → '+(i===2?fmt(y.output)+' V':fmt(y.current)+' mA');
    b.onclick=()=>{loadSetup(code);el('reset').focus()};
    el('history').append(b);
  });
}
function tamilGuide(){
  if(el('tamil').hidden)return;
  const y=solve(lab,x);
  const goals=['6 V மின்னழுத்தத்தில் 10 mA பெற மின்தடையை மாற்றுங்கள்.','8 V மின்னழுத்தத்தில் இரண்டு 400 Ω மின்தடைகளை இணைத்து 40 mA பெறுங்கள்.','12 V உள்ளீட்டில் 5.1 V வெளியீடும் 5 முதல் 10 mA வரை செனர் மின்னோட்டமும் பெறுங்கள்.'];
  const repairs=['9 V மின்னழுத்தத்தில் 15 mA பெறுங்கள்.','6 V மின்னழுத்தத்தில் இணைப்பக்கக் கிளைகள் இரண்டிலும் தலா 15 mA பெறுங்கள்.','10 V உள்ளீட்டிலும் 1000 Ω சுமையிலும் செனர் மின்னோட்டத்தை 4 முதல் 5 mA வரை கொண்டுவருங்கள்.'];
  el('taTitle').textContent=['ஓம் விதி','தொடர் மற்றும் பக்க இணைப்பு','செனர் டையோடு'][lab];
  const notes=['மின்னழுத்தம் மாறாமல் இருக்கும்போது மின்தடை அதிகரித்தால் மின்னோட்டம் குறையும்.',
    x.parallel?'பக்க இணைப்பில் கிளை மின்னோட்டங்களின் கூட்டுத்தொகையே மொத்த மின்னோட்டம்.':'தொடர் இணைப்பில் எல்லா மின்தடைகள் வழியாகவும் ஒரே மின்னோட்டம் பாயும்.',
    y.zener?'செனர் டையோடு வெளியீட்டை 5.1 V ஆக நிலைநிறுத்துகிறது.':'செனர் டையோடு இன்னும் மின்னோட்டத்தைக் கடத்தவில்லை. சுமையின் மின்தடையை அதிகரித்துப் பாருங்கள்.'];
  el('taText').textContent=(detective?repairs:goals)[lab]+' '+notes[lab]+' மொத்த மின்னோட்டம் '+fmt(y.current)+' mA.';
  el('taQuiz').textContent='கணித்துப் பாருங்கள் — '+[
    'மின்னழுத்தம் மாறாமல் மின்தடை இரட்டிப்பானால் மின்னோட்டம் என்ன ஆகும்?','மின்தடை மாறாமல் மின்னழுத்தம் இரட்டிப்பானால் திறன் என்ன ஆகும்?','9 V, 300 Ω எனில் மின்னோட்டம் எவ்வளவு?',
    'சமமான இரு மின்தடைகளைத் தொடரிலிருந்து பக்க இணைப்புக்கு மாற்றினால் மொத்த மின்னோட்டம் என்ன ஆகும்?','தொடர் இணைப்பில் எந்த மின்தடையில் அதிக மின்னோட்டம் பாயும்?','8 V பக்க இணைப்பில் ஒவ்வொரு 400 Ω மின்தடையின் குறுக்கேயும் மின்னழுத்தம் எவ்வளவு?',
    '4 V உள்ளீட்டில் 5.1 V வெளியீட்டை நிலைநிறுத்த முடியுமா?','வெளியீடு நிலையாக இருக்கும்போது சுமை மின்தடை அதிகரித்தால் செனர் மின்னோட்டம் என்ன ஆகும்?','12 V, 500 Ω தொடர் மின்தடை, 1 kΩ சுமை எனில் செனர் மின்னோட்டம் எவ்வளவு?'
  ][lab*3+q];
}
function connectTools(){
  el('detective').onclick=()=>start(lab,null,!detective);
  el('language').onclick=()=>{
    el('tamil').hidden=!el('tamil').hidden;
    el('language').textContent=el('tamil').hidden?'தமிழ் வழிகாட்டி':'வழிகாட்டியை மூடு';
    tamilGuide();
  };
  el('journal').onclick=()=>{el('dashboard').hidden=!el('dashboard').hidden;dashboard()};
  el('teacher').onclick=()=>{
    el('sharePanel').hidden=!el('sharePanel').hidden;
    el('code').value=(location.protocol.startsWith('http')?location.origin+location.pathname:'')+shareCode(lab,x);
    el('shareStatus').textContent='Setup captured. Reopen to refresh after changes.';
  };
  el('copy').onclick=async()=>{
    el('code').select();
    try{await navigator.clipboard.writeText(el('code').value);el('shareStatus').textContent='Copied.'}
    catch{el('shareStatus').textContent='Press Ctrl+C or use Copy on the selected text.'}
  };
  el('apply').onclick=()=>loadSetup(el('code').value.trim());
  window.addEventListener('hashchange',()=>loadSetup(location.hash));
  if(location.hash)loadSetup(location.hash);
}
