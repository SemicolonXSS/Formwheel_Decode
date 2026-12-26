'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),wrapper=process.env.TOOL_DECODE_HTML;
function content(url){const u=new URL(url),prefix='/Formwheel_Decode/';let name=u.hostname==='127.0.0.1'?u.pathname.slice(1):u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):null;if(name===null)return null;
 if(name==='tool-decode.html'&&wrapper)return {file:wrapper,type:'text/html; charset=utf-8'};
 if(!name)name='index.html';let file=path.resolve(root,name);
 if(name==='assets/app.js'&&process.env.DECODE_SOURCE)file=process.env.DECODE_SOURCE;
 if(!(file.startsWith(root+path.sep)||file===process.env.DECODE_SOURCE)||!fs.existsSync(file)||!fs.statSync(file).isFile())return null;
 const type=name.endsWith('.html')?'text/html; charset=utf-8':name.endsWith('.js')?'text/javascript':name.endsWith('.css')?'text/css':'image/svg+xml';
 return {file,type};
}
const server=http.createServer((req,res)=>{const c=content(new URL(req.url,'http://127.0.0.1'));if(!c){res.writeHead(404);return res.end()}res.setHeader('content-type',c.type);res.end(fs.readFileSync(c.file))});
async function check(scope){
 await scope.locator('#method').selectOption('morse');await scope.locator('#decodeBtn').click();
 const input=scope.locator('#input'),output=scope.locator('#output'),status=scope.locator('#status');
 const convert=scope.getByRole('button',{name:'변환하기',exact:true});
 await input.fill('... --- ......');await convert.click();
 assert.equal(await output.inputValue(),'');assert.match(await status.innerText(),/올바르지 않은 모스/);assert.equal(await input.inputValue(),'... --- ......');
 await scope.getByRole('button',{name:'자동 분석',exact:true}).click();
 assert.doesNotMatch(await scope.locator('#detectResult').innerText(),/Morse Code 후보/);
 await input.fill('.../---/...');await scope.getByRole('button',{name:'자동 인식 → Decode',exact:true}).click();assert.equal(await output.inputValue(),'S O S');
 await scope.locator('#encodeBtn').click();await input.fill('A/B?');await convert.click();assert.equal(await output.inputValue(),'.- -..-. -... ..--..');
 await scope.locator('#decodeBtn').click();await input.fill('.- -..-. -... ..--..');await convert.click();assert.equal(await output.inputValue(),'A/B?');
 await scope.locator('#encodeBtn').click();await input.fill('한글');await convert.click();assert.equal(await output.inputValue(),'');assert.match(await status.innerText(),/지원하지 않는 모스/);
}
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 try{
  for(const [kind,width] of [['direct',320],['direct',390],['direct',1280],...(wrapper?[['Tool iframe',390],['Tool iframe',1280]]:[])]){
   const context=await browser.newContext({viewport:{width,height:844},isMobile:width<700,hasTouch:width<700});let errors=[];
   const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));
   await context.route('**/*',r=>{const u=new URL(r.request().url());if(u.hostname==='127.0.0.1')return r.continue();if(u.hostname==='semicolonxss.github.io'&&u.pathname.startsWith('/Formwheel_Decode/')){const c=content(u);if(c)return r.fulfill({path:c.file,contentType:c.type,headers:{'Access-Control-Allow-Origin':'*'}})}return r.abort()});
   await p.goto(origin+(kind==='direct'?'/':'/tool-decode.html')+'?utm_source=chatgpt');
   const scope=kind==='direct'?p:p.frameLocator('#workspace');await check(scope);
   assert.deepEqual(errors,[]);await context.close();console.log('PASS Decode '+kind+' '+width+'px: invalid input, auto detection, slash and punctuation, conversion result');
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
