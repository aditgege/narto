const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
(async()=>{const b=await chromium.launch({executablePath:process.env.SCENE_BROWSER,args:['--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:1600,height:1000},deviceScaleFactor:1}),err=[];p.on('pageerror',e=>{err.push(e.message);console.error(e.message)});p.on('dialog',d=>d.accept());const root=path.resolve(__dirname,'..');
 await p.goto(pathToFileURL(path.join(root,'index.html')).href);await p.waitForSelector('#sceneryBtn');
 const before=await p.evaluate(()=>JSON.stringify(doc));
 await p.click('#sceneryBtn');await p.click('[data-owner=mars]');await p.click('#sceneKit');await p.waitForTimeout(500);await p.screenshot({path:path.join(root,'Mars Terrain Studio.png')});
 const result=await p.evaluate(()=>{const t=stage.world.getObjectByName('Mars terrain');if(!t)throw Error('Missing terrain');const h=t.userData.surfaceHeight;const flat=Array.from({length:73},(_,i)=>i-36).every(x=>Array.from({length:73},(_,i)=>i-36).every(z=>Math.abs(h(x,z)+.018)<1e-8));return {flat,visible:t.visible,vertices:t.children[0].geometry.getAttribute('position').count,rocks:t.children.at(-1).count,relief:h(-44,-44),min:h(-52,11),meshes:t.children.length}});
 assert.ok(result.flat&&result.visible&&result.relief>2&&result.min<0&&result.rocks===2650);console.log(result);
 // Actual Studio renderer, distinct empty and occupied views. No project changes.
 async function render(name,objects,position,target,span){
  const png=await p.evaluate(({objects,position,target,span})=>{
   const dat=objects?marsSet():{ground:'mars',items:[]};const c={...clip(),set:'customworld',scenery:dat};
   sizeRender(1400,900);stage.pose(c,0,1400/900);
   // Use real actor roots for scale in the starter colony. Hide on empty terrain.
   if(!objects)for(const root of Object.values(stage.roots))root.visible=false;
   else {stage.roots.ubi.position.set(-3,0,4);stage.roots.ubi.visible=true}
   const T=THREE,cam=new T.OrthographicCamera(-span,span,span*900/1400,-span*900/1400,.1,300);
   cam.position.set(...position);cam.lookAt(...target);const old=stage.world.fog;stage.world.fog=new T.Fog(0xe5b09b,145,275);stage.renderer.render(stage.world,cam);stage.world.fog=old;
   const cv=document.createElement('canvas');cv.width=1400;cv.height=900;const cx=cv.getContext('2d');const gr=cx.createLinearGradient(0,0,0,900);gr.addColorStop(0,'#aa6b56');gr.addColorStop(.58,'#e5b09b');gr.addColorStop(1,'#c38b70');cx.fillStyle=gr;cx.fillRect(0,0,1400,900);cx.drawImage(stage.renderer.domElement,0,0);
   return cv.toDataURL('image/png').split(',')[1]
  },{objects,position,target,span});fs.writeFileSync(path.join(root,name),Buffer.from(png,'base64'))
 }
 await render('Mars Terrain - Empty.png',false,[58,54,78],[0,0,-8],48);
 await render('Mars Terrain - Colony.png',true,[51,43,65],[0,0,-5],37);
 await render('Mars Terrain - Panorama.png',true,[72,52,100],[0,0,-9],65);
 // Change surface back to grass, no new background leaks to other worlds.
 await p.selectOption('#sceneGround','grass');await p.waitForTimeout(200);
 assert.equal(await p.evaluate(()=>stage.world.getObjectByName('Mars terrain').visible),false);
 await p.click('#sceneClose');assert.equal(await p.evaluate(()=>JSON.stringify(doc)),before);assert.deepEqual(err,[]);
 console.log('MARS_TERRAIN_OK â€” 5329 exact flat contact samples, craters and ridges, preview renders, old grounds unaffected');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
