const test = require('node:test');
const assert = require('node:assert/strict');
const {solve,goal} = require('./physics.js');
const x = {v:8,r:400,load:400};
const near = (a,b) => assert.ok(Math.abs(a-b)<1e-8);
test('Ohm units and power',()=>assert.deepEqual(solve(0,x),{current:20,resistance:400,power:160}));
test('zero source',()=>[0,1,2].forEach(i=>assert.equal(solve(i,{...x,v:0}).current,0)));
test('invalid inputs',()=>{
  for(const change of [{r:0},{load:-5},{v:NaN},{v:Infinity},{v:-1}])
    assert.throws(()=>solve(0,{...x,...change}),RangeError);
});
test('series',()=>assert.equal(solve(1,x).current,10));
test('parallel total and branch',()=>assert.deepEqual(solve(1,{...x,parallel:true}),{current:40,resistance:200,branch:20}));
test('Zener below breakdown',()=>assert.deepEqual(solve(2,x),{current:10,output:4,zener:0}));
test('threshold',()=>assert.equal(solve(2,{...x,v:10.2}).zener,0));
test('current balance across the slider domain',()=>{
  for(let v=1;v<=18;v++) for(let r=100;r<=1200;r+=50) for(let load=100;load<=2000;load+=50){
    const y=solve(2,{v,r,load});
    near(y.current,1000*y.output/load+y.zener);
    assert.ok(y.output<=5.1 && y.zener>=0);
    near(solve(1,{v,r,load,parallel:true}).current,1000*v/r+1000*v/load);
  }
});
test('all goals reachable and reject incomplete setups',()=>{
  [{...x,v:6,r:600},{...x,parallel:true},{v:12,r:550,load:1000}].forEach((a,i)=>{
    assert.ok(goal(i,a)); assert.ok(!goal(i,x));
  });
});
