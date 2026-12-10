const test=require('node:test');
const assert=require('node:assert/strict');
const {solve}=require('./physics.js');
const {sweep}=require('./learning.js');
const tools=require('./study.js')(solve,sweep);
const x={v:6,r:300,load:400,parallel:false};
test('doubling the only load changes resistance rather than supply',()=>{
  const reply=tools.mentor(0,x,null,'double the load','');
  assert.match(reply,/20 mA → 10 mA/);
  assert.match(tools.mentor(0,x,null,'double R2',''),/only R₁/);
});
test('Ohm comparison shows the direction and magnitude',()=>{
  assert.match(tools.comparison(0,x,{...x,r:600}),/fell by 50%/);
  assert.match(tools.mentor(0,x,null,'double voltage',''),/rose by 100%/);
});
test('several changed inputs do not imply causation',()=>{
  assert.match(tools.comparison(0,x,{...x,v:12,r:600}),/Several controls/);
});
test('network comparison uses total supply current',()=>{
  const a={...x,v:8,r:400};
  assert.match(tools.comparison(1,a,{...a,parallel:true}),/10 mA → 40 mA/);
});
test('regulation holds voltage but changes diode current',()=>{
  const a={...x,v:12,load:1000};
  assert.match(tools.comparison(2,a,{...a,v:14}),/regulation held/);
  assert.match(tools.explain(2,{...x,v:12,r:900}),/16.575/);
});
test('unknown text is not reflected or evaluated',()=>{
  assert.match(tools.mentor(0,x,null,'<script>',''),/^Try/);
  assert.equal(tools.mentor(0,x,null,'goal','check controls'),'check controls');
});
test('pinned and current lines visibly diverge on a shared axis',()=>{
  const svg=JSON.stringify(tools.chart(0,{...x,r:600},x));
  assert.match(svg,/500,20/);
  assert.match(svg,/500,75/);
});
test('boundary configurations have finite labels and curves',()=>{
  for(const i of [0,1,2])for(const r of [100,1200])for(const load of [100,2000])
    for(const v of [1,18])for(const parallel of [false,true]){
      const a={r,load,v,parallel};
      assert.doesNotMatch(JSON.stringify(tools.chart(i,a,x))+tools.explain(i,a)+tools.comparison(i,x,a),/NaN|Infinity|undefined/);
    }
});
