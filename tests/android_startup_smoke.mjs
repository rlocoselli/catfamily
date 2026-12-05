// Regression harness for Capacitor Android WebViewLocalServer's HTML5 routing.
// Browser simulation, not an emulator or proof of physical-device behavior.
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname,basename} from 'node:path';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';

const root=resolve('android/app/src/main/assets/public');
const config=JSON.parse(await readFile('android/app/src/main/assets/capacitor.config.json','utf8'));
const nativeServer=await readFile('node_modules/@capacitor/android/capacitor/src/main/java/com/getcapacitor/WebViewLocalServer.java','utf8');
assert(nativeServer.includes('!request.getUrl().getLastPathSegment().contains(".") && html5mode'),
  'Recheck the harness routing against the installed Capacitor version');
assert.equal(config.server.appStartPath,'/apps/web/index.html');
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.ttf':'font/ttf','.webmanifest':'application/manifest+json'};
const server=createServer(async(req,res)=>{
  try{
    const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    // Capacitor uses the ROOT index for extensionless paths, including /apps/web/.
    const asset=path==='/'||!basename(path).includes('.')?'/index.html':path;
    const file=resolve(root,'.'+asset);
    if(!file.startsWith(root+'/')){res.writeHead(403).end();return;}
    res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
    res.end(await readFile(file));
  }catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}`;
let browser;
try{
  browser=await chromium.launch({args:['--no-sandbox']});
  const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+config.server.appStartPath);
  await page.getByRole('button',{name:'Cadastrar gato',exact:true}).click();
  await page.locator('[name=name]').fill('Miko teste Android');
  await page.getByRole('button',{name:'Salvar',exact:true}).click();
  await page.getByRole('heading',{name:'Miko teste Android',exact:true}).waitFor();
  // Both the old folder entry and the root fallback must escape to the real file.
  for(const entry of ['/apps/web/','/',config.server.appStartPath]){
    await page.goto(origin+entry);
    await page.getByRole('heading',{name:'Miko teste Android',exact:true}).waitFor();
    assert.equal(new URL(page.url()).pathname,'/apps/web/index.html');
    assert.equal(await page.getByRole('link',{name:'Abrir CatFamily',exact:true}).count(),0);
    await page.locator('#splash').waitFor({state:'detached'});
  }
  assert.deepEqual(errors,[]);
  await mkdir('test-results',{recursive:true});
  await page.screenshot({path:'test-results/android-routing-home.png'});
  console.log('PASS Capacitor-style HTML5 routing: direct startup, legacy folder/root escape, real app bootstrap and retained records');
}finally{
  await browser?.close();
  await new Promise(r=>server.close(r));
}
