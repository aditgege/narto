const {chromium}=require('playwright');const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{const b=await chromium.launch({executablePath:process.env.SCENE_BROWSER||undefined,args:['--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});p.on('dialog',d=>d.accept());
 await p.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);await p.waitForSelector('#moves img');const before=await p.evaluate(()=>JSON.stringify(doc));
 await p.click('#sceneryBtn');await p.click('#sceneExample');await p.waitForTimeout(500);await p.screenshot({path:path.resolve(__dirname,'world-map.png')});
 await p.click('#sceneOrbit');await p.waitForTimeout(500);await p.screenshot({path:path.resolve(__dirname,'world-orbit.png')});
 await p.click('#sceneClose');assert.equal(await p.evaluate(()=>JSON.stringify(doc)),before);
 await p.click('#sceneryBtn');await p.click('#sceneExample');await p.click('[data-type=tree]');await p.selectOption('#sceneNewVariant','2');await p.click('#sceneAdd');await p.fill('#sceneX','15');await p.dispatchEvent('#sceneX','change');await p.fill('#sceneZ','12');await p.dispatchEvent('#sceneZ','change');await p.fill('#sceneScale','1.2');await p.dispatchEvent('#sceneScale','change');
 await p.click('#sceneSaveDesign');await p.click('#sceneReuse');await p.click('#sceneDelete');
 await p.click('#sceneApply');assert.equal(await p.evaluate(()=>clip().set),'customworld');assert.equal(await p.evaluate(()=>clip().scenery.items.length),14);
 const saved=await p.evaluate(()=>JSON.stringify(doc));await p.click('#add');assert.equal(await p.evaluate(()=>clip().scenery.items.length),14);await p.click('#undo');assert.equal(await p.evaluate(()=>JSON.stringify(doc)),saved);
 await p.reload();assert.equal(await p.evaluate(()=>JSON.stringify(doc)),saved);await p.click('#routeBtn');await p.locator('#routeMap').click({position:{x:100,y:130}});await p.click('#usePath');assert.equal(await p.evaluate(()=>clip().set),'customworld');
 await p.click('#sceneryBtn');await p.click('#sceneShot');await p.waitForTimeout(300);await p.screenshot({path:path.resolve(__dirname,'world-shot.png')});await p.click('#sceneClose');
 assert.equal(await p.evaluate(()=>{try{validate([{set:'customworld',scenery:{ground:'grass',items:[{type:'unknown'}]}}]);return false}catch{return true}}),true)
 assert.deepEqual(errors,[]);console.log('SCENERY_OK: draft cancel, preview, assets, scale, library, apply, clone, undo, reload, paths and validation');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})

