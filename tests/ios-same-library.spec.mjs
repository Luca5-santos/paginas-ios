import assert from 'node:assert/strict';
const {chromium,webkit}=await import(process.env.EP_PLAYWRIGHT_MODULE||'playwright');
const base=process.env.EP_TEST_ORIGIN||'http://127.0.0.1:8485';
const name=process.env.EP_BROWSER||'chromium';
const launch=name==='webkit'?webkit:chromium;
const browser=await launch.launch(process.env.EP_CHROMIUM&&name==='chromium'?{headless:true,executablePath:process.env.EP_CHROMIUM}:{headless:true});
const fixture=String.raw`
(()=>{
const k='__ep_test_db';
const library=title=>({books:[{id:42,title,status:'lendo',pages:200,readPages:12}],shelves:[{id:'s1',name:'Prateleira de teste',kind:'misto',tex:'madeira',barMode:'theme',sort:'manual',view:'capa',ids:[42]}],log:[]});
const read=()=>JSON.parse(localStorage.getItem(k)); const write=o=>localStorage.setItem(k,JSON.stringify(o));
if(!read())write({rows:{a:{revision:4,payload:library('Exclusivo de A')},b:{revision:7,payload:library('Exclusivo de B')}},writes:[],reads:[]});
if(!localStorage.getItem('entrepaginas_v5'))localStorage.setItem('entrepaginas_v5',JSON.stringify(library('Estante antiga não importada')));
const pop=()=>{const id=localStorage.getItem('__ep_session');return id?{user:{id,email:id+'@example.test'},access_token:'h.'+btoa(JSON.stringify({session_id:'test-'+id+'-'+localStorage.getItem('__ep_generation')}))+'.fixture'}:null};
let handler;
window.epTest={library,read,write,offline:localStorage.getItem('__ep_offline')==='1',pause:false,pending:[],release(){for(const r of this.pending.splice(0))r()}};
function query(table){
 const filters={};let action='select',body;
 const q={select(){return q},eq(k,v){filters[k]=v;return q},upsert(){return q},insert(v){action='insert';body=v;return q},update(v){action='update';body=v;return q},delete(){return q},order(){return q},limit(){return q},in(){return q},range(){return q},neq(){return q},single(){return run()},maybeSingle(){return run()},then(yes,no){return run().then(yes,no)}};
 async function run(){
  if(table!=='reader_state')return {data:[],error:null};
  const id=filters.user_id||body?.user_id;
  if(action==='select'){
   const db=read();db.reads.push(id);write(db);
   if(window.epTest.pause)await new Promise(resolve=>window.epTest.pending.push(resolve));
   if(window.epTest.offline)return {error:{code:'MOCK_OFFLINE'}};
   return {data:read().rows[id]||null,error:null};
  }
  const db=read();db.writes.push({id,action,body});
  if(action==='update'&&db.rows[id]?.revision!==filters.revision){write(db);return {data:null,error:null}}
  if(action==='insert'&&db.rows[id]){write(db);return {error:{code:'23505'}}}
  db.rows[id]={revision:body.revision||1,payload:body.payload};write(db);return {data:{revision:db.rows[id].revision},error:null};
 }
 return q;
}
window.supabase={createClient:()=>({from:query,auth:{
 onAuthStateChange(cb){handler=cb;setTimeout(()=>cb('INITIAL_SESSION',pop()),0)},
 async signInWithPassword({email}){const id=email.split('@')[0];localStorage.setItem('__ep_session',id);localStorage.setItem('__ep_generation',String(Number(localStorage.getItem('__ep_generation')||0)+1));return {data:{session:pop()}}},
 async signOut(){localStorage.removeItem('__ep_session');handler?.('SIGNED_OUT',null);return {error:null}}
}})};
})();
`;
async function checkPhone(width,height,top,bottom){
 const context=await browser.newContext({
  viewport:{width,height},isMobile:true,hasTouch:true,
  userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
  timezoneId:'America/Sao_Paulo',serviceWorkers:'block'});
 await context.route('**/*',async r=>{
  const u=r.request().url();
  if(!u.startsWith(base+'/'))return r.abort();
  if(u.endsWith('/vendor/supabase-2.49.4.js'))return r.fulfill({body:fixture,contentType:'application/javascript'});
  // Desktop engines expose zero insets. Exercise the actual stylesheet with a simulated notch.
  if(bottom&&new URL(u).pathname.endsWith('/caderno.css')){
   const response=await r.fetch();
   const body=(await response.text()).replace(/env\(safe-area-inset-(top|bottom)(?:,[^)]*)?\)/g,
    (_,side)=>(side==='top'?top:bottom)+'px');
   return r.fulfill({response,body});
  }
  return r.continue();
 });
 await context.addInitScript(()=>{
  if(!localStorage.getItem('entrepaginas_v5'))localStorage.setItem('entrepaginas_v5',JSON.stringify({books:[{id:42,title:'Estante antiga não importada',status:'lendo'}],shelves:[],log:[]}));
 });
 const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await p.goto(base);
 await p.getByRole('button',{name:'Entrar',exact:true}).waitFor();
 await p.getByRole('button',{name:'Exportar estante antiga deste aparelho'}).waitFor();
 const legacy=await p.evaluate(()=>localStorage.getItem('entrepaginas_v5'));
 const login=async(id)=>{
  await p.getByLabel('E-mail',{exact:true}).fill(id+'@example.test');
  await p.getByLabel('Senha',{exact:true}).fill('senha-de-teste');
  await p.getByRole('button',{name:'Entrar',exact:true}).click();
 };
 const current=p.locator('#epContinue');
 const book=title=>current.getByRole('button',{name:'Abrir '+title,exact:true});
 const heading=p.getByRole('heading',{name:'Caderno de leitura',exact:true});
 const position=async pages=>{
  await current.getByText('Página '+pages+' de 200',{exact:true}).waitFor();
  await current.getByText(Math.round(pages/2)+'%',{exact:true}).waitFor();
 };
 const cloud=()=>p.evaluate(()=>window.epTest.read());
 await p.evaluate(()=>window.epTest.pause=true);await login('a');
 await p.getByRole('heading',{name:'Sua estante da nuvem',exact:true}).waitFor();
 assert.equal(await p.locator('#readerApp').isVisible(),false);
 assert.equal((await cloud()).writes.length,0);
 await p.waitForFunction(()=>window.epTest.pending.length>0);
 await p.evaluate(()=>{window.epTest.pause=false;window.epTest.release()});
 await book('Exclusivo de A').waitFor();
 await heading.waitFor();
 await position(12);
 const layout=await p.evaluate(()=>{
  const nav=document.querySelector('#readerApp .nav'),rect=nav.getBoundingClientRect();
  return {
   viewport:innerWidth,screenBottom:innerHeight,navBottom:rect.bottom,navTop:rect.top,
   fixed:getComputedStyle(nav).position,
   headerTop:document.querySelector('#readerApp .ep-top').getBoundingClientRect().top,
   mainBottom:document.querySelector('#readerApp>main').getBoundingClientRect().bottom,
   buttons:[...nav.querySelectorAll('button')].map(el=>el.getBoundingClientRect().toJSON())
  };
 });
 assert.equal(layout.viewport,width);
 assert.equal(layout.fixed,'fixed');
 assert.ok(Math.abs(layout.navBottom-layout.screenBottom)<=1);
 assert.ok(layout.headerTop>=top && layout.mainBottom<=layout.navTop+1);
 assert.equal(layout.buttons.length,6);
 for(const b of layout.buttons){
  assert.ok(b.width>0 && b.height>0 && b.left>=-1 && b.right<=width+1);
  assert.ok(b.top>=layout.navTop-1 && b.bottom<=layout.screenBottom-bottom+1);
 }
 assert.equal(await book('Estante antiga não importada').count(),0);
 assert.equal((await cloud()).writes.length,0);
 await p.reload();await book('Exclusivo de A').waitFor();
 // Force a failed cloud read on reload; use only this account's proven scoped cache.
 await p.evaluate(()=>localStorage.setItem('__ep_offline','1'));
 await p.reload();await book('Exclusivo de A').waitFor();
 assert.equal(await p.getByText('Sem conexão · usando cópia desta conta',{exact:true}).count(),1);
 assert.equal((await cloud()).writes.length,0);
 await p.evaluate(()=>{window.epTest.offline=false;localStorage.removeItem('__ep_offline')});
 await p.locator('#readerSignOut').click();
 await p.getByRole('button',{name:'Entrar',exact:true}).waitFor();
 assert.equal(await p.locator('#readerApp').isVisible(),false);
 await login('b');await book('Exclusivo de B').waitFor();
 assert.equal(await book('Exclusivo de A').count(),0);
 assert.equal(await p.evaluate(()=>localStorage.getItem('entrepaginas_v5')),legacy);
 assert.equal((await cloud()).writes.length,0);
 const progress=async amount=>{
  await current.getByRole('button',{name:'Registrar leitura',exact:true}).click();
  await p.locator('input[name=q_pages]').fill(String(amount));
  await p.locator('#progForm').getByRole('button',{name:'Registrar',exact:true}).click();
  await position(amount);
 };
 await progress(22);
 await p.waitForFunction(()=>window.epTest.read().rows.b.payload.books[0].readPages===22);
 assert.equal((await cloud()).rows.a.payload.books[0].readPages,12);
 await p.evaluate(()=>window.epTest.offline=true);await progress(31);
 await p.waitForFunction(()=>document.getElementById('readerAccount').textContent.includes('Sem conexão'));
 const beforeConflict=(await cloud()).writes.length;
 await p.evaluate(()=>{
  const db=window.epTest.read();db.rows.b.revision++;
  db.rows.b.payload.books[0].readPages=27;window.epTest.write(db);
  window.epTest.offline=false;window.dispatchEvent(new Event('online'));
 });
 await p.waitForFunction(()=>document.getElementById('readerAccount').textContent==='Resolver versões dos dados');
 assert.equal((await cloud()).writes.length,beforeConflict);
 assert.equal((await cloud()).rows.b.payload.books[0].readPages,27);
 // A truly new account with no row can view blank only after GET; no sample insert.
 await p.locator('#readerSignOut').click();await login('c');
 await heading.waitFor();
 assert.equal(await p.locator('#epContinue').getByText('Nenhuma leitura em andamento.',{exact:true}).count(),1);
 assert.equal((await cloud()).writes.length,beforeConflict);
 assert.equal((await cloud()).reads.includes('c'),true);
 assert.deepEqual(errors,[]);
 console.log('PASS '+name+' at '+width+'px: remote-before-edit and no blank/demo upsert, legacy intact, reader A reload/offline, sign-out, B isolation + edits/conflict, C empty stays read-only.');
 await context.close();
}
try{
 await checkPhone(320,568,0,0);
 await checkPhone(390,844,47,34);
}finally{await browser.close();}
