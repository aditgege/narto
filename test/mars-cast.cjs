const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
;(async()=>{const root=path.resolve(__dirname,'..'),out=path.join(root,'test','mars-cast-qc');fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.SCENE_BROWSER,args:['--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:1440,height:900},acceptDownloads:true});const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});await p.goto(pathToFileURL(path.join(root,'index.html')).href);await p.waitForSelector('#moves img',{timeout:90000});
 const data=await p.evaluate(()=>{
 const j=stylePreset('marsJaka'),f=stylePreset('marsFather');
 const base=(person,rig,cam='body',angle=0)=>({...defaultClip('idle',4),cam:'custom',speaker:'guest0',extras:[{...person,rig:{...person.rig,...rig,x:0,z:0,yaw:0}}],modelPreview:cam,bg:'#dbcbb7',angle,pitch:8,zoom:cam==='head'?1.18:1.03,captions:false});
 const poses=[['jaka-weary',j,{emotion:'sad',bodyPose:'weary',look:'down'}],['jaka-hope',j,{emotion:'relieved',bodyPose:'hope',look:'front'}],['jaka-shock',j,{emotion:'shock',bodyPose:'stunned',look:'front'}],['jaka-crushed',j,{emotion:'devastated',bodyPose:'crushed',look:'down'}],['jaka-plead',j,{emotion:'fear',bodyPose:'plead',look:'front'}],['ayah-serious',f,{emotion:'serious',bodyPose:'reveal',look:'front'}],['ayah-soft',f,{emotion:'relieved',bodyPose:'hope',look:'front'}]];
 const shots={};const save=(id,c,t,w=420,h=540)=>{const cv=imageCanvas(w,h);draw(cv,c,t);shots[id]=cv.toDataURL().split(',')[1]};
 for(const [id,person]of [['jaka',j],['ayah',f]]){for(const [name,angle]of [['front',0],['3quarter',40],['back',180]])save(id+'-'+name,base(person,{emotion:'neutral',look:'front'},'body',angle),1.15);save(id+'-face',base(person,{emotion:'neutral',look:'front'},'head'),1.15,440,400)}
 for(const [id,person,rig]of poses){save(id,base(person,rig,'body',12),1.15);save(id+'-face',base(person,rig,'head',10),1.15,440,400)}
 const clips=[
   {...defaultClip('idle',3.5),cam:'custom',speaker:'guest0',bg:'#d6c6b2',pitch:10,zoom:1.1,captions:false,extras:[{...j,rig:{...j.rig,x:-1.9,z:0,yaw:18,emotion:'relieved',emotionFrom:'sad',emotionStart:.20,emotionEnd:.70,bodyPoseFrom:'weary',bodyPose:'hope',bodyPoseStart:.20,bodyPoseEnd:.70}},{...f,rig:{...f.rig,x:1.9,z:0,yaw:-18,emotion:'serious',bodyPose:'reveal',look:'left'}}]},
   {...defaultClip('idle',3.5),cam:'custom',speaker:'guest0',bg:'#d6c6b2',pitch:10,zoom:1.1,captions:false,extras:[{...j,rig:{...j.rig,x:-1.9,z:0,yaw:12,emotion:'devastated',emotionFrom:'shock',emotionStart:.22,emotionEnd:.83,bodyPoseFrom:'stunned',bodyPose:'crushed',bodyPoseStart:.2,bodyPoseEnd:.82}},{...f,rig:{...f.rig,x:1.9,z:0,yaw:-18,emotion:'neutral',bodyPose:'listen',look:'left'}}]},
   {...defaultClip('idle',3),cam:'custom',speaker:'guest0',bg:'#d6c6b2',pitch:7,zoom:1.05,captions:false,extras:[{...j,rig:{...j.rig,emotion:'fear',emotionFrom:'devastated',emotionStart:0,emotionEnd:.65,bodyPose:'plead',bodyPoseFrom:'crushed',bodyPoseStart:0,bodyPoseEnd:.70,look:'front',x:0,z:0,yaw:0}}]}
 ];
 const project=validate({name:'Misi Mars — Cast & Rig Test',aspect:'9:16',clips});
 let reject=false;try{checkRig({bodyPose:'wrong'},'jaka')}catch{reject=true}
 let rejectTiming=false;try{checkRig({bodyPoseStart:.9,bodyPoseEnd:.1},'jaka')}catch{rejectTiming=true}
 return {shots,project,manifest,guideText,reject,rejectTiming}
 });
 assert.ok(data.reject&&data.rejectTiming);assert.equal(data.project.clips[0].extras[0].rig.bodyPose,'hope');
 for(const [id,img]of Object.entries(data.shots))fs.writeFileSync(path.join(out,id+'.png'),Buffer.from(img,'base64'));
 fs.writeFileSync(path.join(root,'Mars Cast - Rig Test.json'),JSON.stringify(data.project,null,2));fs.writeFileSync(path.join(root,'manifest.json'),JSON.stringify(data.manifest,null,2));fs.writeFileSync(path.join(root,'Panduan AI.txt'),data.guideText);
 console.log('Base renders and project saved. Testing generator UI.');await p.click('#generator');await p.click('#genPlay');await p.locator('#genTabs').getByText('Gaya',{exact:true}).click();await p.waitForSelector('[data-style=marsJaka]',{timeout:90000});await p.click('[data-style=marsJaka]');await p.locator('#genTabs').getByText('Wajah',{exact:true}).click();await p.selectOption('#gen-emotion','devastated');await p.locator('#genTabs').getByText('Gerak',{exact:true}).click();await p.selectOption('#gen-bodyPose','crushed');await p.selectOption('#genTarget','new');await p.click('#genApply');
 const v=await p.evaluate(()=>clip().extras[0]);assert.equal(v.name,'Jaka — Misi Mars');assert.equal(v.rig.bodyPose,'crushed');assert.equal(v.rig.emotion,'devastated');
 await p.reload();assert.equal(await p.evaluate(()=>doc.clips.flatMap(c=>c.extras).find(v=>v.name==='Jaka — Misi Mars').rig.bodyPose),'crushed');assert.deepEqual(errors,[]);
 console.log('MARS_CAST_OK — 2 presets, multi-angle base, 7 acting poses, UI and reload, whitelist');
 if(process.env.RENDER==='1'){
  const dir=path.join(out,'frames');fs.mkdirSync(dir,{recursive:true});
  const render=await p.evaluate(async({project})=>{const a=[];let i=0;for(const c of project.clips){for(let f=0;f<Math.round(c.duration*20);f++){const cv=imageCanvas(432,768);draw(cv,c,f/20);a.push(cv.toDataURL('image/jpeg',.88).split(',')[1]);i++}}return a},{project:data.project});
  render.forEach((im,i)=>fs.writeFileSync(path.join(dir,('00000'+i).slice(-5)+'.jpg'),Buffer.from(im,'base64')));
  console.log('RENDERED '+render.length+' frames');
 }
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
