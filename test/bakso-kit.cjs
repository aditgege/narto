
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('url');
const root=path.resolve(__dirname,'..'),out=path.join(root,'naskah','bakso-kit-qc');fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:process.env.SCENE_BROWSER,args:['--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:1280,height:900}}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 await p.goto(pathToFileURL(path.join(root,'index.html')).href);await p.waitForSelector('#moves img',{timeout:120000});
 const data=await p.evaluate(()=>{
 pause();
 const night=baksoNightClip();
 const cart={...defaultClip(),set:'customworld',scenery:{ground:'warungMalam',items:[{...sceneAsset('baksoCart',0),x:0,z:0}]},cam:'custom',extras:[{preset:'ujangBakso',rig:{x:3.9,z:-.15,yaw:-18}}],speaker:'none',pov:'establishing',duration:4,angle:-6,pitch:9,zoom:.60,captions:false};
 const char={...defaultClip(),set:'studio',cam:'custom',extras:[{preset:'ujangBakso',rig:{x:0,z:0,yaw:5,emotion:'joy',emotionStrength:.3}}],speaker:'none',pov:'fullShot',duration:3,pitch:10,zoom:1,captions:false};
 const nap={...night,duration:4,pov:'twoShot',povActor:'auto',speaker:'guest1',extras:night.extras.map((x,i)=>({...x,action:i?'talk':'idle'}))};
 const walk={...cart,duration:3,extras:[{preset:'ujangBakso',action:'walk',rig:{x:-5.5,z:1.2,endX:-3.65,endZ:1.2,yaw:90,gait:'walk'}}],pov:'establishing'};
 const closed={...cart,scenery:{ground:'warungMalam',items:[{...sceneAsset('baksoCart',1),x:0,z:0}]},extras:[{preset:'ujangBakso',rig:{x:3.9,z:-.15,yaw:-18}}]};
 const project=validate({name:'JOJO MART - Mang Ujang Bakso Kit',aspect:'9:16',clips:[cart,char,night,nap,walk,closed]});
 const pics={};for(let i=0;i<project.clips.length;i++){const c=project.clips[i];const cv=imageCanvas(720,i===2||i===3?900:960);draw(cv,c,1.4);draw(cv,c,1.4);pics[['cart','char','night','talk','walk','closed'][i]]=cv.toDataURL().split(',')[1];}
  const T=THREE,original=stage.renderer.render.bind(stage.renderer);
 function art(name,c,target,dist,az,pitch,fov,w,h){
  const cv=imageCanvas(w,h),cam=new T.PerspectiveCamera(fov,w/h,.08,200),a=az*Math.PI/180,e=pitch*Math.PI/180;
  const t=new T.Vector3(...target);cam.position.copy(t).addScaledVector(new T.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)),dist);cam.lookAt(t);
  stage.renderer.render=(scene,_camera)=>original(scene,cam);
  draw(cv,c,1.8);draw(cv,c,1.8);stage.renderer.render=original;pics[name]=cv.toDataURL().split(',')[1];
 }
 art('wide',project.clips[2],[-4.25,3.7,1.6],22,3,7,43,1200,800);
 art('cartHero',project.clips[0],[.77,2.70,.10],14.6,9,8,37,1100,800);
 art('sitDetail',project.clips[2],[-4.37,2.65,3.6],12.7,0,9,42,1100,800);
 const all=Object.keys(manifest.scenery.types);if(!all.includes('baksoCart')||!manifest.generator.presets.ujangBakso||!manifest.poses.bodyPose.includes('sitStool')||!manifest.jojo.shots.bakso)throw Error('Asset not registered');
 if(project.clips[2].extras.some(e=>e.rig.bodyPose!=='sitStool'))throw Error('lost seated pose');
 // Test the existing editor's actual scene and generator tags as well.
 const named=validate({name:'Template',aspect:'9:16',clips:[{...defaultClip(),...warungClip('bakso','warungMalam')}]});
 if(named.clips[0].scenery.items.filter(a=>a.type==='baksoStool').length!==2)throw Error('Missing stools');
 return {project,pics,manifest:JSON.stringify(manifest,null,2),guide:guideText};
 });
 assert.deepEqual(errors,[]);
 fs.writeFileSync(path.join(root,'Mang Ujang - Bakso Kit.json'),JSON.stringify(data.project,null,2));
 fs.writeFileSync(path.join(root,'manifest.json'),data.manifest);fs.writeFileSync(path.join(root,'Panduan AI.txt'),data.guide);
 for(let [name,b64] of Object.entries(data.pics))fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(b64,'base64'));
 console.log('BAKSO_KIT_OK',Object.keys(data.pics).join(','),data.project.clips.length);
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})


