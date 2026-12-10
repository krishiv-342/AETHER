// Minimal DOM doubles exercise actual event handlers without a browser or dependencies.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = name => fs.readFileSync(__dirname+'/'+name,'utf8');

function setup(storage, lightMode=false){
  const nodes = {};
  function element(tag){
    return {
      tag, children:[], textContent:'', events:{},
      set id(value){this.key=value;nodes[value]=this},
      get id(){return this.key},
      get firstElementChild(){return this.children[0]},
      after(item){this.sibling=item},
      prepend(item){this.children.unshift(item)},
      querySelector(name){return this.children.find(n=>n.tag===name)},
      querySelectorAll(){return []},
      cloneNode(){return element(this.tag)},
      createTHead(){return this},
      createTBody(){return this},
      insertRow(){const row=element('tr');this.append(row);return row},
      insertCell(){const cell=element('td');this.append(cell);return cell},
      addEventListener(type,fn,capture=false){(this.events[type]??=[]).push({fn,capture})},
      get lastChild(){return this.children.at(-1)},
      get firstChild(){return this.children[0]},
      append(...items){
        this.children.push(...items);
        for(const item of items) if(item.id) nodes[item.id]=item;
      },
      replaceChildren(...items){this.children=[];this.append(...items)},
      setAttribute(key,value){this[key]=value},
      focus(){},
      click(){
        const handlers=this.events.click||[];
        for(const h of handlers)if(h.capture)h.fn();
        this.onclick();
        for(const h of handlers)if(!h.capture)h.fn();
        for(const h of document.events.click||[])h.fn({target:this});
      }
    };
  }
  for(const [,id] of read('index.html').matchAll(/id="([^"]+)"/g)) nodes[id]=element();
  for(const key of ['nav','.tools','.grid','.coach'])nodes[key]=element(key);
  const document={
    ...element('document'),getElementById:id=>nodes[id],createElement:element,createElementNS:(_,tag)=>element(tag),
    querySelector:key=>nodes[key],querySelectorAll:()=>nodes.nav.children
  };
  for(const id of ['dashboard','tamil','sharePanel'])nodes[id].hidden=true;
  const classes=new Set();
  document.body={classList:{toggle(name){
    if(classes.has(name))classes.delete(name);else classes.add(name);
    return classes.has(name);
  }}};
  const matchMedia=query=>({matches:lightMode && query.includes('color-scheme')});
  const context=vm.createContext({document,URL,localStorage:storage,matchMedia,confirm:()=>true,
    location:{protocol:'file:',hash:''},window:{addEventListener(){}}});
  for(const [,file] of read('index.html').matchAll(/<script src="([a-z]+\.js)"/g)){
    vm.runInContext(read(file),context,{filename:file});
  }
  nodes.change=(key,value)=>{
    nodes[key].value=value;
    nodes[key].oninput();
    for(const h of document.events.input||[])h.fn();
  };
  return nodes;
}
test('system light preference can still be overridden',()=>{
  const n=setup(null,true);
  assert.equal(n.theme.textContent,'Dark mode');
  n.theme.click();
  assert.equal(n.theme.textContent,'Light mode');
});
test('assignment feedback stays visible after invalid and valid submissions',()=>{
  const n=setup();
  n.teacher.click();
  n.code.value='broken';
  n.apply.click();
  assert.equal(n.sharePanel.hidden,false);
  assert.match(n.shareStatus.textContent,/Invalid/);
  n.code.value='#lab=1-8-400-400-1';
  n.apply.click();
  assert.equal(n.sharePanel.hidden,false);
  assert.match(n.shareStatus.textContent,/Loaded/);
  assert.equal(n.mode.selectedIndex,1);
});
test('mentor and comparison graph agree after a resistance change',()=>{
  const n=setup();
  n.pin.click();n.change('r',600);
  n.ask.value='what changed?';
  n.mentor.onsubmit({preventDefault(){}});
  assert.match(n.mentor.lastChild.textContent,/fell by 50%/);
  assert.equal(n.paired.firstChild.tag,'svg');
  assert.equal(n.paired.firstChild.children.filter(c=>c.tag==='g').length,2);
});
test('lab record and return navigation work in all three labs',()=>{
  const n=setup();
  for(const button of n.nav.children){
    button.click();n['.tools'].lastChild.click();
    assert.equal(n.paper.hidden,false);
    assert.equal(n['.grid'].hidden,true);
    assert.ok(n.paper.lastChild.querySelector('table'));
    n.paper.firstChild.click();
    assert.equal(n['.grid'].hidden,false);
  }
});
test('accessible slider values include the correct units after adjustment',()=>{
  const n=setup();
  assert.equal(n.v['aria-valuetext'],'6 V');
  n.change('r',600);
  assert.equal(n.r['aria-valuetext'],'600 Ω');
  n.change('r',601);
  assert.equal(n.r['aria-valuetext'],'600 Ω');
});
test('invalid slider input does not corrupt the live circuit',()=>{
  const n=setup();
  for(const bad of [-1,0,101,Infinity,'invalid',1300]){
    n.change('r',bad);
    assert.equal(n.r.value,300);
    assert.match(n.plot.lastChild.textContent,/20 mA/);
  }
});
test('untrusted assignment links leave the current experiment intact',()=>{
  const n=setup();
  n.change('r',600);
  for(const prefix of ['javascript:alert(1)','unrelated','https://example.org/','https://krishiv-342.github.io/other/']){
    n.code.value=prefix+'#lab=1-8-400-400-1';
    n.apply.click();
    assert.match(n.shareStatus.textContent,/Invalid/);
    assert.equal(Number(n.r.value),600);
  }
  n.code.value='https://krishiv-342.github.io/AETHER/#lab=1-8-400-400-1';
  n.apply.click();
  assert.equal(n.mode.selectedIndex,1);
});
test('disabled storage leaves pinning and scoring functional',()=>{
  const deny=()=>{throw Error('Storage blocked')};
  const n=setup({getItem:deny,setItem:deny});
  n.pin.click();
  n.change('r',600);
  n.check.click();
  assert.match(n.progress.textContent,/1 \/ 3/);
  assert.equal(n.history.children.length,1);
});
test('progress and valid pins survive a reload and clear together',()=>{
  const data=new Map();
  const storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  const n=setup(storage);
  n.change('r',600);n.pin.click();n.check.click();
  const restored=setup(storage);
  assert.equal(restored.history.children.length,1);
  restored.history.firstChild.click();
  assert.equal(Number(restored.r.value),600);
  assert.match(restored.progress.textContent,/1 \/ 3/);
  restored.clear.click();
  assert.equal(setup(storage).history.children.length,0);
});
test('malformed or oversized saved state is ignored',()=>{
  for(const raw of ['{','null','x'.repeat(5000),'{"logs":false,"stats":{}}']){
    const n=setup({getItem:()=>raw,setItem(){}});
    assert.equal(n.history.children.length,0);
    assert.match(n.progress.textContent,/0 \/ 3/);
  }
});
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
  assert.match(n.plot.lastChild.textContent,/15 mA/);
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
