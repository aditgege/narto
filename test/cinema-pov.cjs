const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),out=path.join(__dirname,'cinema-pov-qc');fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:process.env.SCENE_BROWSER,args:['--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage({viewport:{width:1440,height:900}}),errs=[];p.on('pageerror',e=>{errs.push(e.message);console.error(e.message)});
 await p.goto(pathToFileURL(path.join(root,'index.html')).href);
 await p.waitForSelector('#moves img',{timeout:120000});
 const data=await p.evaluate(()=>{
  pause();
  const ids=Object.keys(cinemaShots),imgs={},shots=[],numbers={};
  const human={...stylePreset('mat'),name:'Narto',action:'talk',rig:{...stylePreset('mat').rig,x:1.95,z:0,yaw:-22,emotion:'joy'}};
  const alien={...stylePreset('alien_bumkin'),name:'Bumkin',action:'talk',rig:{...stylePreset('alien_bumkin').rig,x:-1.95,z:0,yaw:22,emotion:'shock',prop:'bottle'}};
  const scene={...defaultClip(),cam:'custom',set:'studio',captions:false,bg:'#bfd4d6',extras:[alien,human],speaker:'guest0',duration:3};
  const set=warungClip('kasir','warungMalam').scenery;
  const shot=(id,s='studio',actor='auto')=>{
   let extra=scene.extras;
   if(s==='customworld')extra=[{...alien,rig:{...alien.rig,x:-1.95,z:3.3,yaw:142}},{...human,rig:{...human.rig,x:1.05,z:-1.45,yaw:-38}}];
   else if(['otsLeft','otsRight','twoShot','first'].includes(id))extra=[{...alien,rig:{...alien.rig,yaw:90}},{...human,rig:{...human.rig,yaw:-90}}];
   return validate({name:'Cinema test',aspect:'9:16',clips:[{...scene,extras:extra,set:s,scenery:s==='studio'?emptyScenery():set,pov:id,povActor:actor}]}).clips[0];
  };
  for(const id of ids){
   const c=shot(id,'studio');
   const cv=imageCanvas(270,480);
   draw(cv,c,1.35);draw(cv,c,1.35);imgs[id]=cv.toDataURL().split(',')[1];
   const before=stage.renderer.domElement.toDataURL();
   if(stage.lens.position.toArray().some(x=>!Number.isFinite(x)))throw Error('invalid lens '+id);
   if(id!=='normal'){numbers[id]={position:stage.lens.position.toArray(),fov:stage.lens.fov,near:stage.lens.near};}
   const wide=imageCanvas(480,270);draw(wide,c,1.35);
   if(stage.lens.position.toArray().some(x=>!Number.isFinite(x)))throw Error('invalid 16:9 lens '+id);
   shots.push({...c,text:'',set:'studio',scenery:emptyScenery()});
  }
  // Representative shot coverage in the actual Jojo Mart backdrop.
  for(const id of ['establishing','twoShot','mediumShot','closeUp','reaction','rear','overhead','wormEye','dutch','otsLeft','otsRight','first','detail']){
   let c=shot(id,'customworld');
   const cv=imageCanvas(270,480);draw(cv,c,1.35);draw(cv,c,1.35);imgs['jojo-'+id]=cv.toDataURL().split(',')[1];
  }
  // Exact direction check with actor facing fixed world +Z; same subject and frame.
  const dirs={};
  for(const id of ['front','rear','profileLeft','profileRight','threeQuarterL','threeQuarterR','highAngle','overhead','wormEye']){
   const c=validate({name:'Direction test',clips:[{...scene,extras:[{...alien,rig:{...alien.rig,x:0,z:0,yaw:0}}],pov:id,povActor:'guest0'}]}).clips[0];
   const cv=imageCanvas(240,320);draw(cv,c,1.35);dirs[id]=stage.lens.position.toArray();
  }
  const compare=cv=>cv.toDataURL().split(',')[1],cv=imageCanvas(270,480);
  const auto=shot('reaction','studio','auto');
  draw(cv,auto,1.35);const autoPos=stage.lens.position.clone();
  const explicit=shot('reaction','studio','guest1');
  draw(cv,explicit,1.35);if(stage.lens.position.distanceTo(autoPos)>1e-5)throw Error('reaction auto listener mismatch');
  const old=validate([{cam:'duo',pov:'left',povActor:'ubi'}]).clips[0];draw(cv,old,1.2);
  const noNew=validate([{cam:'duo'}]).clips[0];if(noNew.pov!=='normal')throw Error('legacy default camera changed');
  return {ids,imgs,numbers,dirs,project:validate({name:'Camera coverage test',aspect:'9:16',clips:shots}),shotCount:Object.keys(manifest.cameraPresets).length};
 });
 assert.equal(data.ids.length,27);assert.equal(data.shotCount,27);
 const d=data.dirs;assert.ok(d.front[2]>0&&d.rear[2]<0&&d.profileLeft[0]<0&&d.profileRight[0]>0&&d.threeQuarterL[0]<0&&d.threeQuarterR[0]>0);
 assert.ok(d.highAngle[1]>d.front[1]&&d.overhead[1]>d.highAngle[1]&&d.wormEye[1]<1);
 for(const [id,b64] of Object.entries(data.imgs))fs.writeFileSync(path.join(out,id+'.png'),Buffer.from(b64,'base64'));
 fs.writeFileSync(path.join(out,'camera-metrics.json'),JSON.stringify({directions:data.dirs,positions:data.numbers},null,2));
 fs.writeFileSync(path.join(root,'Camera Coverage Test.json'),JSON.stringify(data.project,null,2));
 // Native control selection, keyboard/screen reader state, actor selection and persistence.
 await p.click('[data-tab=view]');await p.click('[data-cinema=closeUp]');
 assert.equal(await p.evaluate(()=>clip().pov),'closeUp');
 assert.equal(await p.getAttribute('[data-cinema=closeUp]','aria-pressed'),'true');
 await p.selectOption('#pov','rear');assert.equal(await p.evaluate(()=>clip().pov),'rear');
 const actor=await p.evaluate(()=>[...$('povActor').options].find(x=>x.value!=='auto'&&!x.disabled)?.value);
 if(actor)await p.selectOption('#povActor',actor);
 await p.reload();await p.waitForSelector('#moves img',{timeout:120000});await p.click('[data-tab=view]');
 assert.equal(await p.evaluate(()=>clip().pov),'rear');
 await p.selectOption('#pov','establishing');await p.screenshot({path:path.join(out,'camera-ui.png')});
 await p.click('#reset');assert.equal(await p.evaluate(()=>clip().pov),'normal');assert.deepEqual(errs,[]);
 console.log('CINEMA_CAMERA_PASS',data.ids.length,'presets, portrait+landscape, 13 Jojo shots, relative directions, auto listener, UI/reload/reset');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
