const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('url'),{auditPacing,naturalRouteTiming,pacingStandard}=require('../src/pacing.js')
const root=path.resolve(__dirname,'..'),out=path.join(root,'naskah','pacing-v2-qc');fs.mkdirSync(out,{recursive:true})
const old={duration:4,voice:{offset:.08,duration:3.2},rig:{jaka:{x:0,z:0,endX:4,endZ:0,gait:'walk'}}}
const test=auditPacing({clips:[old,{duration:2.8,voice:{offset:.2,duration:1.0},rig:{}},{duration:3.1,rig:{}}]})
assert(test.findings.some(x=>x.kind==='voice-tail'));assert(test.findings.some(x=>x.kind==='reply-gap'));assert(test.findings.some(x=>x.kind==='route-speed'));assert(test.findings.some(x=>x.kind==='visual-hold'))
const fit=naturalRouteTiming(old,{},4,'walk');assert(Math.abs(fit.active-4/3.75)<1e-8);assert(fit.duration>=3.45);assert(fit.end<.4)
const locked=naturalRouteTiming(old,{},4,'walk',{preserveTimeline:true});assert.equal(locked.duration,4);assert(!locked.blocked);assert(naturalRouteTiming(old,{},50,'walk',{preserveTimeline:true}).blocked)
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.SCENE_BROWSER,args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message)})
 await page.goto(pathToFileURL(path.join(root,'index.html')).href);await page.waitForSelector('#moves img',{timeout:120000})
 const measured=await page.evaluate(()=>{
   pause();doc=validate({name:'Pacing QC test',aspect:'9:16',clips:[{cam:'jaka',duration:4,jaka:'walk',rig:{jaka:{x:0,z:0,endX:4,endZ:0,gait:'walk'}}},{cam:'jaka',duration:3.2,jaka:'idle'}]});
   index=0;actor='jaka';time=0;refresh();
   const a=naturalRouteTiming({duration:4},{},4,'walk'),b=naturalRouteTiming({duration:4},{},4,'run');
   return {a,b,flags:auditPacing(doc).findings}
 })
 assert(measured.flags.some(x=>x.kind==='route-speed'))
 await page.click('#pacingOpen');await page.waitForSelector('#pacingDialog[open]');assert(await page.locator('[data-pacing-shot="1"]').count()>0)
 await page.screenshot({path:path.join(out,'pacing-qc.png')})
 await page.locator('[data-pacing-shot="1"]').first().click()
 assert.equal(await page.evaluate(()=>index),0)
 await page.click('#routeBtn');await page.waitForSelector('#routeDlg[open]')
 assert.equal(await page.$eval('#routeNatural',e=>e.checked),true);assert((await page.locator('#routeStats').textContent()).includes('3.75'))
 await page.screenshot({path:path.join(out,'natural-route.png')})
 await page.click('#usePath');
 const route=await page.evaluate(()=>{
   const c=clip(),r=c.rig.jaka,l=routeFor(r).length,active=c.duration*(r.end-r.start),speed=l/active;
   stage.pose(c,0,9/16);const x0=stage.roots.jaka.position.x;
   stage.pose(c,c.duration*r.end,9/16);const x1=stage.roots.jaka.position.x;
   stage.pose(c,c.duration*.999,9/16);const x2=stage.roots.jaka.position.x;
   return {duration:c.duration,active,speed,x0,x1,x2,rig:r}
 })
 assert(Math.abs(route.speed-3.75)<1e-6);assert(Math.abs(route.x1-route.x0-4)<.06);assert(Math.abs(route.x2-route.x1)<.01)
 const pace=await page.evaluate(()=>{const old=transferClip({mode:'tossCatch',prop:'rupiah500',from:'jaka'});const fresh=validate([{jojo:'benda',mode:'tossCatch',prop:'rupiah500',from:'jaka',pace:'v2'}]).clips[0];return [old.duration,fresh.duration]});assert.deepEqual(pace,[3.4,2.1]);
 await page.click('#propActionsOpen');await page.waitForSelector('#propActionsDialog[open]');
 assert.equal(await page.$eval('#propActionsPace',e=>e.value),'v2');
 assert((await page.locator('#propActionsTime').textContent()).includes('2.1'));
 await page.selectOption('#propActionsPace','legacy');assert((await page.locator('#propActionsTime').textContent()).includes('3.4'));
 await page.click('#propActionsClose');
 const output=await page.evaluate(()=>({manifest:JSON.stringify(manifest,null,2),guide:guideText,project:doc}))
 fs.writeFileSync(path.join(root,'manifest.json'),output.manifest);fs.writeFileSync(path.join(root,'Panduan AI.txt'),output.guide)
 fs.writeFileSync(path.join(out,'route-test.json'),JSON.stringify(route,null,2));assert.deepEqual(errors,[])
 console.log('PACING_V2_UI_ROUTE_OK',JSON.stringify(route))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
