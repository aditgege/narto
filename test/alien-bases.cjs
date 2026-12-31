const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('url');
const root=path.resolve(__dirname,'..'),out=path.join(__dirname,'alien-base-qc');fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({executablePath:process.env.SCENE_BROWSER,args:['--enable-unsafe-swiftshader']});try{
 const p=await browser.newPage({viewport:{width:1440,height:900},acceptDownloads:true}); const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('ERR',e.message)});
 await p.goto(pathToFileURL(path.join(root,'index.html')).href);await p.waitForSelector('#moves img',{timeout:120000});
 const data=await p.evaluate(()=>{
  pause();const results={},ids=['human@1',...Object.keys(alienBaseDefaults)];let clips=[];
  function render(subject,cam,rotation,emotion='neutral',action='idle',time=.85){const c={...defaultClip('idle',3),cam:'custom',bg:'#c5dfd9',speaker:action==='talk'?'guest0':'none',text:action==='talk'?'Beli bensin, Bang!':'',extras:[{...subject,action,rig:{...subject.rig,x:0,z:0,yaw:rotation,emotion,prop:action==='wave'?'phone':'none'}}],modelPreview:cam,zoom:cam==='head'?.88:.89};
   const cv=imageCanvas(420,520);draw(cv,c,time);draw(cv,c,time);return cv.toDataURL().split(',')[1]}
  const baseline=render(humanDefault,'body',0);
  for(const id of ids){
    const subject=id==='human@1'?humanDefault:checkExtras([{...alienBaseDefaults[id],name:alienSpeciesNames[id]}])[0];
    for(const [name,view,rot,mood,action] of [['front','body',0,'neutral','idle'],['turn','body',48,'joy','wave'],['face','head',0,'shock','talk'],['back','body',155,'neutral','idle']]){
       results[id.split('@')[1]+'-'+name]=render(subject,view,rot,mood,action);
    }
    if(id!=='human@1'){
      for(const action of ['idle','talk','wave','walk','run','jump','crouch']){
       let c=validate([{duration:3,cam:'custom',speaker:action==='talk'?'guest0':'none',text:action==='talk'?'Beli pulsa, Kang.':'',extras:[{...subject,action,rig:{...subject.rig,x:-1.5,z:1,endX:1.5,endZ:1,look:'front',prop:'phone'}}]}]).clips[0];
       const cv=imageCanvas(270,480);for(let t of [0,.6,1.3,2.4])draw(cv,c,t);
      }
      clips.push({duration:3,cam:'custom',speaker:'guest0',text:'Beli satu, Bang!',extras:[{...subject,action:'talk',rig:{...subject.rig,look:'front',emotion:'joy'}}]})
    }
  }
  const after=render(humanDefault,'body',0);if(baseline!==after)throw Error('Human pool regression');
  let scene={...defaultClip(),...warungClip('depan','warungMalam'),cam:'custom',extras:[{...stylePreset('mat'),rig:{...stylePreset('mat').rig,x:0,z:-1.6}}],zoom:.66,lift:1.2,angle:0};
  const cv=imageCanvas(1080,720);draw(cv,scene,.9);results['jojo-sign']=cv.toDataURL().split(',')[1];
  return {results,manifest:JSON.stringify(manifest,null,2),guide:guideText,project:validate({name:'Alien Base Species Test',aspect:'9:16',clips})};
 });
 for(const [name,bytes] of Object.entries(data.results))fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(bytes,'base64'));
 fs.writeFileSync(path.join(root,'manifest.json'),data.manifest);fs.writeFileSync(path.join(root,'Panduan AI.txt'),data.guide);fs.writeFileSync(path.join(root,'Alien Base Species Test.json'),JSON.stringify(data.project,null,2));
 await p.click('#generator');await p.click('#genPlay');
 await p.click('[data-part=base][data-choice="alien@bumkin"]');
 await p.fill('#genName','Bumkin QA');await p.click('#genSave');
 await p.selectOption('#genTarget','new');await p.click('#genApply');
 assert.equal(await p.evaluate(()=>clip().extras[0].base),'alien@bumkin');
 const saved=await p.evaluate(()=>JSON.stringify(doc));await p.reload();await p.waitForSelector('#moves img');
 assert.equal(await p.evaluate(()=>JSON.stringify(doc)),saved);
 await p.click('#generator');await p.click('#genPlay');await p.click('[data-part=base][data-choice="alien@bumkin"]');await p.screenshot({path:path.join(out,'generator.png')});
 assert.deepEqual(errs,[]);console.log('ALIEN_BASES_VALIDATION_ALL_ACTIONS_HUMAN_POOL_SAVE_RELOAD_OK');
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
