const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
(async()=>{const b=await chromium.launch({executablePath:process.env.SCENE_BROWSER,args:['--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:1600,height:1000},deviceScaleFactor:1}),err=[];p.on('pageerror',e=>{err.push(e.message);console.error(e.message)});p.on('dialog',d=>d.accept());const root=path.resolve(__dirname,'..');
 await p.goto(pathToFileURL(path.join(root,'Mars Prop Catalog.html')).href);await p.waitForSelector('body[data-ready=true]');
 for(let v=0;v<3;v++){await p.click('[data-v="'+v+'"]');await p.waitForTimeout(150);assert.equal(await p.locator('.card').count(),10);await p.screenshot({path:path.join(root,'Mars Props '+(v+1)+'.png'),fullPage:true})}
 await p.goto(pathToFileURL(path.join(root,'index.html')).href);await p.waitForSelector('#sceneryBtn');const before=await p.evaluate(()=>JSON.stringify(doc));
 await p.click('#sceneryBtn');await p.click('[data-owner=mars]');assert.equal(await p.locator('#sceneTypes button:visible').count(),10);await p.click('#sceneKit');await p.waitForTimeout(500);assert.equal(await p.evaluate(()=>sceneDraft.items.length),10);await p.screenshot({path:path.join(root,'Mars Studio Preview.png')});
 const bounds=await p.evaluate(()=>Object.keys(marsTypes).flatMap(type=>[0,1,2].map(v=>({type,v,size:stage.sceneBounds(sceneAsset(type,v)).size}))));
 assert.equal(bounds.length,30);assert.ok(bounds.every(x=>x.size.every(n=>Number.isFinite(n)&&n>0)));console.log(JSON.stringify(bounds));
 await p.click('#sceneClose');assert.equal(await p.evaluate(()=>JSON.stringify(doc)),before);await p.click('#sceneryBtn');await p.click('[data-owner=mars]');await p.click('#sceneKit');await p.click('#sceneApply');assert.equal(await p.evaluate(()=>clip().scenery.ground),'mars');
 fs.writeFileSync(path.join(root,'Mars Starter Colony.json'),await p.evaluate(()=>JSON.stringify(doc,null,2)));
 await p.reload();assert.equal(await p.evaluate(()=>clip().scenery.ground),'mars');assert.equal(await p.evaluate(()=>clip().scenery.items.length),10);assert.deepEqual(err,[]);
 const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.json'),'utf8').replace(/^\uFEFF/,''));const added=await p.evaluate(()=>({types:marsTypes,ground:sceneGrounds.mars}));for(const[id,d]of Object.entries(added.types))manifest.scenery.types[id]={...d,family:'mars'};manifest.scenery.grounds.mars=added.ground;fs.writeFileSync(path.join(root,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 console.log('MARS_PROPS_OK 30 variants, 10 models, generator UI + apply/reload, example manifest');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
