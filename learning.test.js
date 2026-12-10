const test=require('node:test');
const assert=require('node:assert/strict');
const {sweep,assignment,shareCode,record,review,repaired}=require('./learning.js');
const x={v:8,r:400,load:400,parallel:false};
test('hosted assignments recognise directory and index URLs without accepting other origins',()=>{
  const {parse}=require('./session.js');
  const url='https://school.example/class/';
  const hash='#lab=1-8-400-400-1';
  for(const page of [new URL(url),new URL(url+'index.html')]){
    assert.deepEqual(parse(url+hash,assignment,page),assignment(hash));
    assert.deepEqual(parse(url+'index.html'+hash,assignment,page),assignment(hash));
    assert.equal(parse('https://untrusted.example/class/'+hash,assignment,page),null);
    assert.equal(parse(url+'other/'+hash,assignment,page),null);
  }
});
test('all slider combinations can be shared and loaded without changing an input',()=>{
  for(const [lab,parallel] of [[0,false],[1,false],[1,true],[2,false]]){
    for(let v=1;v<=18;v++)for(let r=100;r<=1200;r+=50){
      for(let load=100;load<=2000;load+=50){
        const setup={v,r,load,parallel};
        assert.deepEqual(assignment(shareCode(lab,setup)),{lab,x:setup});
      }
    }
  }
});
test('non-text values cannot masquerade as assignment codes',()=>{
  assert.equal(assignment(['#lab=0-6-300-400-0']),null);
  assert.equal(assignment({toString(){throw Error('unexpected conversion')}}),null);
});
test('graph contains measured point and source endpoints',()=>{
  assert.deepEqual(sweep(0,x),[[0,0],[8,20],[18,45]]);
  assert.deepEqual(sweep(1,{...x,parallel:true})[1],[8,40]);
});
test('Zener graph includes the exact transition',()=>{
  assert.deepEqual(sweep(2,x),[[0,0],[8,4],[10.2,5.1],[18,5.1]]);
  assert.equal(sweep(2,{...x,r:1200,load:100}).length,3);
});
test('share settings round trip',()=>{
  for(const lab of [0,1,2]){
    const setup={...x,parallel:lab===1};
    assert.deepEqual(assignment(shareCode(lab,setup)),{lab,x:setup});
  }
});
test('reject untrusted or out of range settings',()=>{
  for(const s of ['#lab=3-8-400-400-0','#lab=1-0-400-400-1','#lab=0-8-400-400-1','#lab=2-8-401-400-0','#lab=2-8-400-2050-0','#lab=2-8-400-400-0<script>'])
    assert.equal(assignment(s),null);
});
test('practice appears after two misses and clears after two successes',()=>{
  let scores=[record(null,false)];
  assert.deepEqual(review(scores),[]);
  scores[0]=record(scores[0],false);
  assert.deepEqual(review(scores),[0]);
  scores[0]=record(scores[0],true);
  assert.deepEqual(review(scores),[0]);
  scores[0]=record(scores[0],true);
  assert.deepEqual(review(scores),[]);
});
test('detective goals are reachable and reject initial faults',()=>{
  [{...x,v:9,r:600},{...x,v:6,parallel:true},{...x,v:10,r:500,load:1000}].forEach((a,i)=>{
    assert.ok(repaired(i,a));
    assert.ok(!repaired(i,x));
  });
});
