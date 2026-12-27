// Browser smoke test with isolated fixtures. Requires Chrome and Node 22+.
import {createServer} from 'vite';
import {spawn} from 'node:child_process';
import {mkdtemp,rm,access} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const candidates=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe','/usr/bin/google-chrome'].filter(Boolean);
let chrome;
for(const file of candidates){try{await access(file);chrome=file;break}catch{}}
if(!chrome)throw new Error('Set CHROME_PATH to a Chrome executable.');
const fixture=path.join(root,'tests/admin-preview');
const server=await createServer({root,configFile:false,server:{host:'127.0.0.1',port:5198,strictPort:true},
  plugins:[{name:'admin-test-fixtures',enforce:'pre',
    resolveId(source,importer){
      if(importer?.includes('AdminWorkspace.jsx')){
        if(source==='../context/AuthContext.jsx')return path.join(fixture,'auth.js');
        if(source==='../lib/supabaseClient.js')return path.join(fixture,'supabase.js');
      }
    },
    configureServer(server){server.middlewares.use('/api/schemes',(_req,res)=>{
      res.setHeader('Content-Type','application/json');res.end(JSON.stringify({items:[],total:0}));
    })}
  }]});
const profile=await mkdtemp(path.join(tmpdir(),'schemesaathi-test-'));
let browser,ws;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function waitFor(fn){
  for(let i=0;i<100;i++){try{const x=await fn();if(x)return x}catch{}await sleep(150)}
  throw new Error('Timed out waiting for browser');
}
try{
  await server.listen();
  browser=spawn(chrome,['--headless=new','--disable-gpu','--no-sandbox','--disable-breakpad','--disable-crash-reporter','--no-first-run','--no-default-browser-check',
    '--remote-debugging-port=9237','--user-data-dir='+profile,'http://127.0.0.1:5198/tests/admin-preview/index.html'],
    {windowsHide:true,stdio:'ignore'});
  const tab=await waitFor(async()=>{const tabs=await (await fetch('http://127.0.0.1:9237/json/list')).json();
    return tabs.find(t=>t.url.includes('admin-preview'))});
  ws=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject});
  let id=0;const pending=new Map();
  const errors=[],navigation=[];
  ws.onmessage=e=>{const msg=JSON.parse(e.data);if(msg.method==='Runtime.exceptionThrown')errors.push(msg.params.exceptionDetails);
    if(msg.method?.startsWith('Page.frame')&&msg.params?.url)navigation.push(msg.params.url);
    if(msg.id&&pending.has(msg.id)){
    const {resolve,reject}=pending.get(msg.id);pending.delete(msg.id);msg.error?reject(msg.error):resolve(msg.result)
  }};
  const send=(method,params={})=>new Promise((resolve,reject)=>{
    const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));
  });
  const evaluate=async expression=>(await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})).result.value;
  await send('Runtime.enable'); await send('Page.reload');
  try {await waitFor(()=>evaluate("document.body.innerText.includes('Test Applicant')"))}
  catch(e){console.error(errors.map(x=>x.exception?.description||x.text),await evaluate("document.querySelector('vite-error-overlay')?.shadowRoot?.textContent || document.body.innerText"));throw e}
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
  assert.equal(await evaluate('document.documentElement.scrollWidth <= window.innerWidth'),true);
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  assert.equal(await evaluate('document.documentElement.scrollWidth <= window.innerWidth'),true);
  await evaluate("document.querySelector('[aria-label=\"Toggle navigation\"]').click()");
  assert.equal(await evaluate("document.querySelector('.adm-shell').classList.contains('drawer-open')"),true);
  await evaluate("document.querySelector('.adm-scrim').click()");
  const rowAction=async(name,action)=>evaluate(`[...([...document.querySelectorAll('tr')].find(r=>r.innerText.includes('${name}')).querySelectorAll('button'))].find(b=>b.textContent==='${action}').click()`);
  await rowAction('Test Applicant','Approve');
  await waitFor(()=>evaluate("!!document.querySelector('dialog[open]')"));
  await evaluate("[...document.querySelectorAll('button')].find(b=>b.textContent==='Confirm').click()");
  await waitFor(()=>evaluate("document.body.innerText.includes('Administrator access updated.')"));
  await waitFor(()=>evaluate("[...document.querySelectorAll('tr')].some(r=>r.innerText.includes('Test Applicant')&&r.innerText.includes('Approved'))"));
  await sleep(400);
  await rowAction('Second Applicant','Reject');
  await waitFor(()=>evaluate("!!document.querySelector('dialog[open]')"));
  await evaluate("document.querySelector('dialog textarea').value='Test reason'");
  await evaluate("[...document.querySelectorAll('button')].find(b=>b.textContent==='Confirm').click()");
  await waitFor(()=>evaluate("[...document.querySelectorAll('tr')].some(r=>r.innerText.includes('Second Applicant')&&r.innerText.includes('Rejected'))"));
  await sleep(400);
  await evaluate("[...document.querySelectorAll('a')].find(a=>a.textContent.includes('Manage Administrators')).click()");
  await waitFor(()=>evaluate("[...document.querySelectorAll('button')].some(b=>b.textContent==='Suspend')"));
  await rowAction('Test Applicant','Suspend');
  await waitFor(()=>evaluate("!!document.querySelector('dialog[open]')"));
  await evaluate("[...document.querySelectorAll('button')].find(b=>b.textContent==='Confirm').click()");
  await waitFor(()=>evaluate("document.body.innerText.includes('Suspended')"));
  await sleep(400);
  await rowAction('Test Applicant','Reactivate');
  await waitFor(()=>evaluate("!!document.querySelector('dialog[open]')"));
  await evaluate("[...document.querySelectorAll('button')].find(b=>b.textContent==='Confirm').click()");
  await waitFor(()=>evaluate("[...document.querySelectorAll('button')].some(b=>b.textContent==='Promote')"));
  await sleep(400);
  await rowAction('Test Applicant','Promote');
  await waitFor(()=>evaluate("!!document.querySelector('dialog[open]')"));
  await evaluate("[...document.querySelectorAll('button')].find(b=>b.textContent==='Confirm').click()");
  await waitFor(()=>evaluate("[...document.querySelectorAll('button')].some(b=>b.textContent==='Demote')"));
  await sleep(400);
  await rowAction('Test Applicant','Demote');
  await waitFor(()=>evaluate("!!document.querySelector('dialog[open]')"));
  await evaluate("[...document.querySelectorAll('button')].find(b=>b.textContent==='Confirm').click()");
  await waitFor(()=>evaluate("[...document.querySelectorAll('button')].some(b=>b.textContent==='Revoke')"));
  await sleep(400);
  await rowAction('Test Applicant','Revoke');
  await waitFor(()=>evaluate("!!document.querySelector('dialog[open]')"));
  await evaluate("[...document.querySelectorAll('button')].find(b=>b.textContent==='Confirm').click()");
  await waitFor(()=>evaluate("document.body.innerText.includes('Revoked')"));
  await send('Emulation.clearDeviceMetricsOverride');
  console.log('Admin browser smoke passed at 390px, including drawer and approval confirmation (mock RPC).');
  await send('Page.enable');
  await send('Page.navigate',{url:'http://127.0.0.1:5198/tests/admin-preview/contact.html#/contact'});
  await waitFor(()=>evaluate("!!document.querySelector('.contact-email a')"));
  const mailto='mailto:parepallinagavinay1234@gmail.com';
  assert.equal(await evaluate("document.querySelector('.contact-email a').getAttribute('href')"),mailto);
  for(const width of [390,768,1440]){
    await send('Emulation.setDeviceMetricsOverride',{width,height:850,deviceScaleFactor:1,mobile:width===390});
    assert.equal(await evaluate('document.documentElement.scrollWidth <= window.innerWidth'),true);
  }
  await evaluate(`(()=>{
    const f=document.querySelector('#contact-form');
    f.elements.name.value='Test Visitor';f.elements.email.value='visitor@example.org';
    f.elements.phone.value='+91 98765 43210';f.elements.subject.value='Scheme information';
    f.elements.message.value='Please explain this scheme.';
    f.elements.message.dispatchEvent(new Event('input',{bubbles:true}));
  })()`);
  assert.equal(await evaluate("document.querySelector('#contact-count').textContent"),'27 / 1000');
  await evaluate("document.querySelector('#contact-form').requestSubmit()");
  await waitFor(()=>evaluate("document.querySelector('#contact-result').textContent.includes('sent successfully')"));
  assert.equal(await evaluate("window.lastContact.subject"),'Scheme information');
  assert.equal(await evaluate("document.querySelector('#contact-count').textContent"),'0 / 1000');
  await send('Browser.grantPermissions',{origin:'http://127.0.0.1:5198',
    permissions:['clipboardReadWrite','clipboardSanitizedWrite']});
  await send('Runtime.evaluate',{expression:"document.querySelector('.contact-copy').click()",userGesture:true});
  await waitFor(()=>evaluate("document.querySelector('#contact-copy-status').textContent.includes('Email copied')"));
  assert.equal(await evaluate('navigator.clipboard.readText()'), 'parepallinagavinay1234@gmail.com');
  await send('Runtime.evaluate',{expression:"document.querySelector('.contact-email a').click()",userGesture:true});
  await waitFor(async()=>navigation.includes(mailto));
  console.log('Contact copy and mailto navigation passed; layout checked at mobile, tablet and desktop widths.');
}finally{
  ws?.close();browser?.kill();await server.close();
  await sleep(500);
  if(path.dirname(profile)===path.resolve(tmpdir())&&path.basename(profile).startsWith('schemesaathi-test-'))
    await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:300}).catch(()=>{});
}
