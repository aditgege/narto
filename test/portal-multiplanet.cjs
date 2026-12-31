const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('url');
const root=path.resolve(__dirname,'..'),out=path.join(__dirname,'portal-qc');fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({executablePath:process.env.SCENE_BROWSER,args:['--enable-unsafe-swiftshader']});try{
const p=await browser.newPage({viewport:{width:1440,height:900}});const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('ERR',e.message)});
await p.goto(pathToFileURL(path.join(root,'index.html')).href);await p.waitForSelector('#moves img',{timeout:120000});
const data=await p.evaluate(()=>{
 pause();
 const render=(clip,w=640,h=900,t=.9)=>{const cv=imageCanvas(w,h);draw(cv,clip,t);draw(cv,clip,t);return cv.toDataURL().split(',')[1]};
 const clips=[],images={}; const original=warungSet();if(original.items.some(o=>o.type==='portalDoor'))throw Error('old clip changed');
 for(let i=0;i<portalDestinations.length;i++){
   const d=portalDestinations[i],clip=validate({aspect:'9:16',clips:[{jojo:'portal',tujuanPortal:d.id}]}).clips[0];
   const o=clip.scenery.items.find(x=>x.type==='portalDoor');
   if(o.variant!==i||o.x!==-9.12||o.z!==.65)throw Error(d.id+' bad destination');
   clips.push(clip);images[d.id]=render(clip);
   // Door close-up: scene camera targets side-door location via actor.
   const extra=structuredClone(clip.extras[0]);extra.rig.x=-9.12;extra.rig.z=.65;extra.rig.yaw=0;extra.name='Portal target';
   const isolated={...clip,scenery:{ground:'warungMalam',items:[o]},extras:[extra],pov:'establishing',zoom:1.0,lift:0,angle:0};
   images[d.id+'-close']=render(isolated,440,660,1.1);
   if(i>0&&render(clip,640,900,1.8)===images[d.id])throw Error('portal static');
 }
 const invalid=(raw)=>{try{validate(raw);return false}catch{return true}};
 if(!invalid([{jojo:'portal',tujuanPortal:'NOPE'}]))throw Error('invalid destination accepted');
 if(!invalid([{jojo:'portal',scenery:{ground:'warungMalam',items:[{type:'portalDoor',variant:8}]}}]))throw Error('bad variant accepted');
 if(JSON.stringify(validate({aspect:'9:16',clips}).clips)!==JSON.stringify(clips))throw Error('roundtrip');
 return {images,project:validate({name:'Jojo Mart - Multiplanet portals',aspect:'9:16',clips}),presets:manifest.jojo.portalDestinations}
});
for(const [name,b64] of Object.entries(data.images))fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(b64,'base64'));
fs.writeFileSync(path.join(root,'Portal Multiplanet Test.json'),JSON.stringify(data.project,null,2));
assert.equal(data.presets.length,8);
await p.click('#shopOpen');await p.locator('[data-shot="portal"]').click();await p.selectOption('#shopPortal','thalassa');await p.screenshot({path:path.join(out,'shop-picker.png')});await p.click('#shopInsert');assert.equal(await p.evaluate(()=>clip().scenery.items.find(o=>o.type==='portalDoor').variant),5);
await p.click('#sceneryBtn');await p.click('[data-type="portalDoor"]');assert.equal(await p.locator('#sceneNewVariant option').count(),8);await p.selectOption('#sceneNewVariant','7');await p.click('#sceneAdd');await p.selectOption('#sceneVariant','6');await p.click('#sceneApply');assert.equal(await p.evaluate(()=>clip().scenery.items.filter(o=>o.type==='portalDoor').at(-1).variant),6);
const saved=await p.evaluate(()=>JSON.stringify(doc));await p.reload();await p.waitForSelector('#moves img');assert.equal(await p.evaluate(()=>JSON.stringify(doc)),saved);
assert.deepEqual(errors,[]);console.log('PORTAL_NATIVE_OK: all 8 variants rendered, animated, JSON validated, UI inserted, variant switched and reloaded; no errors.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
