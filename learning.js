'use strict';
// Shared between the browser and Node tests.
const engine = typeof module === 'undefined' ? solve : require('./physics.js').solve;

function sweep(lab, x) {
  const knee = 5.1*(1+x.r/x.load);
  const volts = [0,18,x.v];
  if(lab===2 && knee<18) volts.push(knee);
  return [...new Set(volts)].sort((a,b)=>a-b).map(v=>{
    const y=engine(lab,{...x,v});
    return [v, lab===2 ? y.output : y.current];
  });
}

// The slider UI and shared assignments must accept the same values.
const limits = Object.freeze({
  v: Object.freeze({min:1, max:18, step:1}),
  r: Object.freeze({min:100, max:1200, step:50}),
  load: Object.freeze({min:100, max:2000, step:50})
});

function validSetting(key, value) {
  if (!Object.hasOwn(limits,key) || !Number.isInteger(value)) return false;
  const {min,max,step} = limits[key];
  return value >= min && value <= max && (value-min)%step === 0;
}

function assignment(hash) {
  if (typeof hash !== 'string' || hash.length > 24) return null;
  const match=/^#lab=([0-2])-([0-9]{1,2})-([0-9]{3,4})-([0-9]{3,4})-([01])$/.exec(hash);
  if(!match) return null;
  const [lab,v,r,load,p]=match.slice(1).map(Number);
  if (p && lab !== 1) return null;
  if (!validSetting('v',v) || !validSetting('r',r) || !validSetting('load',load)) return null;
  return {lab,x:{v,r,load,parallel:!!p}};
}

function shareCode(lab,x){
  return '#lab='+[lab,x.v,x.r,x.load,Number(x.parallel)].join('-');
}

// Count independent first responses. Two consecutive correct recalls retire a review.
function record(previous,correct){
  const [tries,hits,streak]=previous || [0,0,0];
  return [tries+1,hits+Number(correct),correct?streak+1:0];
}
function review(stats){
  return Array.from({length:9},(_,i)=>i).filter(i=>{
    const [tries,hits,streak]=stats[i]||[0,0,0];
    return tries-hits>=2 && streak<2;
  }).sort((a,b)=>(stats[b][0]-stats[b][1])-(stats[a][0]-stats[a][1]));
}
function repaired(lab,x){
  const y=engine(lab,x);
  return [x.v===9 && Math.abs(y.current-15)<0.001,
    x.v===6 && x.parallel && Math.abs(y.current-30)<0.001 && Math.abs(y.branch-15)<0.001,
    x.v===10 && x.load===1000 && y.zener>=4 && y.zener<=5][lab];
}
if(typeof module!=='undefined')module.exports={sweep,assignment,shareCode,record,review,repaired,validSetting};
