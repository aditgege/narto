const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('url'),{spawn}=require('child_process'),{once}=require('events')
const root=path.resolve(__dirname,'..'),out=path.join(root,'naskah','posture-v2-qc');fs.mkdirSync(out,{recursive:true})
const mode=process.env.POSTURE_TEST||'after'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.SCENE_BROWSER,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1280,height:900}});let err=[];p.on('pageerror',e=>err.push(e.message))
 await p.goto(pathToFileURL(path.join(root,'index.html')).href);await p.waitForSelector('#moves img',{timeout:120000})
 const r=await p.evaluate(async mode=>{
 pause();
 function clip(id,pose,pov,prop='none',from=null,action='idle',d=2.4){const person=stylePreset(id);const s=warungSet('warungMalam');s.items=s.items.filter(o=>!['penunggu','ufo','papan404'].includes(o.type));
 const sit=pose==='sitStool'||from==='sitStool';if(sit)s.items.push({...sceneAsset('jojoPlasticChair',0),x:0,z:3.4,yaw:0});const rig={...person.rig,x:0,z:3.4,yaw:0,bodyPose:pose,prop,hat:'none',fx:'none',look:pose==='kneel'?'down':'front',emotion:pose==='kneel'?'serious':'neutral',...(from?{bodyPoseFrom:from,bodyPoseStart:.10,bodyPoseEnd:.70}:{})};
 return {...defaultClip('idle',d),cam:'custom',set:'customworld',scenery:s,pov,povActor:'guest0',speaker:action==='talk'?'guest0':'none',text:'',captions:false,extras:[{...person,action,rig}],zoom:pov==='profileLeft'?.97:1.02,pitch:16,angle:pov==='profileLeft'?12:0,lift:pose==='kneel'?-.15:0,travel:'still'}}
 const clips=[clip('narto','sitStool','fullShot'),clip('narto','sitStool','profileLeft','phone'),clip('ujangBakso','sitStool','fullShot','coffeeCup',null,'talk'),clip('alien_chronid','kneel','fullShot'),clip('alien_cephalid','kneel','profileLeft'),clip('narto','sitStool','profileLeft','none','auto'),clip('alien_chronid','kneel','profileLeft','none','auto'),clip('alien_chronid','auto','profileLeft','none','kneel')]
 const doc=validate({name:'JOJO MART - Posture v2 test',aspect:'9:16',clips});
 const report=[],panels=[],cv=imageCanvas(270,480)
 for(const [i,c] of doc.clips.entries()){
   for(let j=0;j<24;j++){const t=c.duration*j/24;draw(cv,c,t);const q=stage.qcSnapshot(c,t);report.push({i:i+1,t,actors:q.actors,flags:q.flags});}
   draw(cv,c,c.duration*.82);panels.push(cv.toDataURL('image/png').split(',')[1]);
 }
 // All six alien models, four builds of human/alien, backward scrubs and prop grip.
 const wide=[];if(mode==='after'){
 const ids=['narto','ujangBakso','alien_bumkin','alien_cephalid','alien_cyclops','alien_insectoid','alien_gelatin','alien_chronid'];
 for(const id of ids)for(const pose of ['sitStool','kneel'])for(const prop of ['none','phone']){
   const c=validate([clip(id,pose,'fullShot',prop)]).clips[0];for(const t of [1.8,.1,1.25,.1]){
     draw(cv,c,t);const q=stage.qcSnapshot(c,t);wide.push({id,pose,prop,t,a:q.actors[0],flags:q.flags});
   }
 }
 }
 window.poseProj=doc;window.poseCV=imageCanvas(540,960);
 return {doc,report,wide,panels,manifest:JSON.stringify(manifest,null,2),guide:guideText}
 },mode)
 fs.writeFileSync(path.join(out,mode+'-audit.json'),JSON.stringify({rows:r.report,wide:r.wide},null,2));r.panels.forEach((v,i)=>fs.writeFileSync(path.join(out,mode+'-'+(i+1)+'.png'),Buffer.from(v,'base64')))
 fs.writeFileSync(path.join(out,'Posture Test.json'),JSON.stringify(r.doc,null,2));if(mode==='after'){fs.writeFileSync(path.join(root,'manifest.json'),r.manifest);fs.writeFileSync(path.join(root,'Panduan AI.txt'),r.guide);}
 assert.deepEqual(err,[]);
 if(mode==='after'){
  assert.equal(r.wide.length,128)
  for(let i=0;i<r.wide.length;i+=4){
    const samples=r.wide.slice(i,i+4)
    assert.deepEqual(samples[1].a.posture,samples[3].a.posture,'reverse scrub changed contact')
    for(const {a,flags} of samples){const pose=a.posture;assert(pose);assert.equal(flags.length,0);
      assert(pose.hands.every(h=>h.reach<=1.42&&(!h.held?h.restError<.15:true)))
      assert(pose.legs.every(l=>l.soleY>=-.005&&l.soleY<.035))
      if(pose.sit>.99)assert(Math.abs(pose.hipBottom-1.10)<.04)
      if(pose.kneel>.99)assert(pose.legs.every(l=>Math.abs(l.kneeY-.275)<.015))
    }
  }
 }
 console.log('POSE_TEST',mode,r.report.length,r.wide.length,'flags',r.report.flatMap(x=>x.flags.map(f=>f.code)).reduce((o,v)=>(o[v]=(o[v]||0)+1,o),{}));
 if(mode!=='after'||process.env.RENDER!=='1')return;
 const ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','-','-an','-c:v','libx264','-preset','fast','-crf','22','-pix_fmt','yuv420p','-movflags','+faststart',path.join(out,'Posture v2 - Demo.mp4')],{stdio:['pipe','inherit','inherit']});const done=once(ff,'exit');
 for(let i=0;i<r.doc.clips.length;i++){let n=Math.round(r.doc.clips[i].duration*24);for(let first=0;first<n;first+=12){const frames=await p.evaluate(({i,first,n})=>{const res=[];for(let j=first;j<Math.min(n,first+12);j++){draw(poseCV,poseProj.clips[i],j/24);const ctx=poseCV.getContext('2d');ctx.fillStyle='#182b38dd';ctx.fillRect(0,0,540,54);ctx.fillStyle='#fff1ce';ctx.font='bold 24px Arial';ctx.fillText(['DUDUK - tangan di paha','DUDUK - pegang ponsel','DUDUK - kopi dan bicara','BERSIMPUH - telapak di paha','BERSIMPUH - samping','TRANSISI - duduk','TRANSISI - bersimpuh','TRANSISI - berdiri'][i],15,36);res.push(poseCV.toDataURL('image/jpeg',.9).split(',')[1])}return res},{i,first,n});for(const f of frames)if(!ff.stdin.write(Buffer.from(f,'base64')))await once(ff.stdin,'drain')}}
 ff.stdin.end();assert.equal((await done)[0],0);console.log('RENDER_OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
