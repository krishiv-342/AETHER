// Minimal DOM doubles exercise actual event handlers without a browser or dependencies.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = name => fs.readFileSync(__dirname+'/'+name,'utf8');

function setup(){
  const nodes = {};
  function element(){
    return {
      children:[], textContent:'',
      set innerHTML(html){
        this.markup=html;
        if(html.includes('<output>')) this.lastChild=element();
        if(html.includes('<select')) nodes.mode=element();
      },
      get firstChild(){return this.children[0]},
      append(...items){
        this.children.push(...items);
        for(const item of items) if(item.id) nodes[item.id]=item;
      },
      replaceChildren(){this.children=[]},
      setAttribute(key,value){this[key]=value},
      focus(){}, click(){this.onclick()}
    };
  }
  for(const [,id] of read('index.html').matchAll(/id="([^"]+)"/g)) nodes[id]=element();
  nodes.nav=element();
  const document={
    getElementById:id=>nodes[id],createElement:element,
    querySelector:key=>nodes[key],querySelectorAll:()=>nodes.nav.children
  };
  for(const id of ['dashboard','tamil','sharePanel'])nodes[id].hidden=true;
  const context=vm.createContext({document,matchMedia:()=>({matches:false}),confirm:()=>true,
    location:{protocol:'file:',hash:''},window:{addEventListener(){}}});
  for(const file of ['physics.js','learning.js','instruments.js','lab.js'])vm.runInContext(read(file),context);
  nodes.change=(key,value)=>{nodes[key].value=value;nodes[key].oninput()};
  return nodes;
}
test('pin and compare, then complete the first experiment',()=>{
  const n=setup();
  n.pin.click(); n.change('r',600);
  assert.match(n.comparison.textContent,/20 → 10 mA/);
  n.check.click(); assert.match(n.progress.textContent,/1 \/ 3/);
  n.reset.click(); assert.equal(n.comparison.textContent,'');
});
test('a pinned parallel setup can be loaded offline without exposing a path',()=>{
  const n=setup();
  n.nav.children[1].click();
  n.mode.onchange({target:{selectedIndex:1}});
  n.pin.click();n.teacher.click();
  assert.equal(n.code.value,'#lab=1-8-400-400-1');
  n.reset.click();n.apply.click();assert.equal(n.mode.selectedIndex,1);
  n.reset.click();n.history.firstChild.click();assert.equal(n.mode.selectedIndex,1);
  n.code.value='#lab=0-0-0-0-0';n.apply.click();
  assert.match(n.shareStatus.textContent,/Invalid/);
});
test('detective, graph and bilingual guidance',()=>{
  const n=setup();
  n.detective.click();n.change('r',600);n.check.click();
  assert.match(n.feedback.textContent,/Fault solved/);
  assert.match(n.plot.markup,/15 mA/);
  n.language.click();assert.match(n.taText.textContent,/15 mA/);
  n.nav.children[2].click();assert.match(n.taTitle.textContent,/செனர்/);
});
test('retries within one prediction do not trigger review',()=>{
  const n=setup();
  n.options.firstChild.click();n.options.firstChild.click();
  assert.equal(n.practice.hidden,true);
  n.reset.click();n.options.firstChild.click();
  assert.equal(n.practice.hidden,false);
  n.practice.click();n.options.children[1].click();
  n.practice.click();n.options.children[1].click();
  assert.equal(n.practice.hidden,true);
});
test('network and regulator missions share progress and support clear',()=>{
  const n=setup();
  n.nav.children[1].click(); n.check.click();
  assert.match(n.feedback.textContent,/second path/);
  n.mode.onchange({target:{selectedIndex:1}}); n.check.click();
  n.nav.children[2].click(); n.change('r',550); n.change('load',1000); n.check.click();
  assert.match(n.progress.textContent,/2 \/ 3/);
  n.clear.click(); assert.match(n.progress.textContent,/0 \/ 3/);
});
test('wrong prediction, retry, complete nine unique questions',()=>{
  const n=setup();
  n.options.children[0].click(); assert.match(n.answer.textContent,/Try again/);
  [[1,1,0],[2,2,0],[1,0,2]].forEach((keys,i)=>{
    n.nav.children[i].click();
    for(const key of keys){
      n.options.children[key].click();
      assert.match(n.answer.textContent,/Correct/);
      n.next.click();
    }
  });
  assert.match(n.progress.textContent,/9 \/ 9/);
});
