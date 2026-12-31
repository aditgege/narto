const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{pathToFileURL}=require('url');
const root=path.resolve(__dirname,'..'),out=path.join(root,'naskah','farm-qc');fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:process.env.SCENE_BROWSER,args:['--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:1280,height:900},acceptDownloads:true});let errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('ERROR',e.message)});
await p.goto(pathToFileURL(path.join(root,'index.html')).href);await p.waitForSelector('#moves img',{timeout:120000});
const r=await p.evaluate(()=>{pause();const N=stylePreset('narto'),F={...stylePreset('marsJaka'),name:'Petani Baru',outfit:'bib',hair:'part',detail:'none',height:105,build:92,rig:{...stylePreset('marsJaka').rig,hat:'cap',shirt:'#bb8245',accent:'#4c7869',skin:'#d99b68',prop:'none'}};
const person=(pr,x,z,yaw,action='idle',more={})=>({...pr,action,rig:{...pr.rig,x,z,yaw,fx:'none',manpu:'none',prop:'none',...more}});
const sc=phase=>farmSet(phase);
const clips=['overgrown','cleared','sprouts','grown','harvested'].map((phase,i)=>({...defaultClip('idle',3),cam:'custom',set:'customworld',scenery:sc(phase),pov:'establishing',povActor:'guest0',speaker:'none',captions:false,extras:[person(N,5.7,3.0,48,'idle',{bodyPose:'sitStool',emotion:'skeptical'}),person(F,18.5,-.6,0,'idle',{emotion:'joy'})],zoom:.65,pitch:20,angle:-17}));
doc=validate({name:'JOJO MART - Kebun Belakang',aspect:'16:9',clips});index=0;time=0;const checks=clips.map(c=>c.scenery.items.length);return {project:doc,manifest,guideText,checks,types:Object.keys(farmTypes)}});
fs.writeFileSync(path.join(root,'Jojo Mart - Kebun Belakang.json'),JSON.stringify(r.project,null,2));fs.writeFileSync(path.join(root,'manifest.json'),JSON.stringify(r.manifest,null,2));fs.writeFileSync(path.join(root,'Panduan AI.txt'),r.guideText);
assert.equal(r.types.length,10);console.log('SET',r.checks,r.types);
const pics=await p.evaluate(()=>{let cv=imageCanvas(1100,660),ctx=cv.getContext('2d'),T=THREE;
function capture(i,pos,target,fov=42){const clip=doc.clips[i];draw(cv,clip,1);const cam=new T.PerspectiveCamera(fov,cv.width/cv.height,.1,180);cam.position.set(...pos);cam.lookAt(...target);cam.updateProjectionMatrix();let prev=stage.world.fog;stage.world.fog=null;stage.renderer.render(stage.world,cam);stage.world.fog=prev;ctx.fillStyle='#c9e5ef';ctx.fillRect(0,0,cv.width,cv.height);ctx.drawImage(off,0,0);return cv.toDataURL('image/jpeg',.93).split(',')[1]}
return {overview:capture(3,[22,42,54],[10,0,-5],43),side:capture(3,[2,11,12],[17,2,-6],61),ground:capture(3,[10,7,1],[20,1,-6],60),overgrown:capture(0,[26,29,29],[17,0,-6],46),cleared:capture(1,[26,29,29],[17,0,-6],46),sprouts:capture(2,[26,29,29],[17,0,-6],46),grown:capture(3,[26,29,29],[17,0,-6],46),harvested:capture(4,[26,29,29],[17,0,-6],46)};});
for(const [k,d] of Object.entries(pics))fs.writeFileSync(path.join(out,k+'.jpg'),Buffer.from(d,'base64'));
await p.setInputFiles('#import',path.join(root,'Jojo Mart - Kebun Belakang.json'));await p.waitForFunction(()=>doc.name==='JOJO MART - Kebun Belakang');await p.click('#sceneryBtn');await p.click('[data-owner=farm]');assert(await p.locator('#sceneKit').isVisible());await p.click('#sceneOrbit');await p.waitForTimeout(500);await p.screenshot({path:path.join(out,'editor.png')});await p.click('#sceneClose');assert.deepEqual(errs,[]);console.log('FARM_QC_OK');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});

