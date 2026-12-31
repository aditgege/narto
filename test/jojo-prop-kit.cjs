const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('url')
const root=path.resolve(__dirname,'..'),out=path.join(root,'naskah','jojo-prop-kit-qc');fs.mkdirSync(out,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.SCENE_BROWSER,args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message)})
 await page.goto(pathToFileURL(path.join(root,'index.html')).href);await page.waitForSelector('#moves img',{timeout:120000})
 const r=await page.evaluate(()=>{
   pause();const pics={},checks=[],clips=[],T=THREE;
   const cv=imageCanvas(480,640);
   const portrait=stylePreset('alien_chronid');
   const snap=(key,c,t)=>{draw(cv,c,t);draw(cv,c,t);pics[key]=cv.toDataURL('image/png').split(',')[1]};
   const begin=performance.now();
   for(const prop of Object.keys(jojoPropKit)){
     for(const base of ['narto','alien_chronid'])for(const propSize of [70,100,135]){
       const c=validate([{cam:'custom',extras:[{preset:base,action:'idle',rig:{prop,propSize}}],pov:'detail',povActor:'guest0',bg:'#cbe1d8'}]).clips[0]
       stage.pose(c,.66,.75);let count=0;
       stage.world.traverseVisible(node=>{if(node.name==='Genggaman otomatis')count++});
       if(count!==1)throw Error('grip missing '+base+' '+prop+' '+count)
       if(base==='alien_chronid'&&propSize===100)snap('prop-'+prop,c,.66)
       checks.push([base,prop,propSize])
     }
   }
   const modes={inspect:'timeDriver',tossCatch:'rupiah500',drop:'rupiah500',float:'runeTalisman',sip:'coffeeCup',bite:'waferBite',resize:'chronalCell'};
   const actions=[]
   for(const [mode,prop] of Object.entries(modes)){
      for(const base of ['narto','alien_chronid']){
       const c=validate([{jojo:'benda',mode,prop,from:'guest0',extras:[{preset:base}],suasana:'warungMalam',speaker:'none',captions:false}]).clips[0]
       if(c.transfer.mode!==mode)throw Error('wrong mode '+mode)
       const frames=[];let maxArm=0;
       for(let k=0;k<=24;k++){
         const p=k/24,t=p*c.duration;stage.pose(c,t,.75);stage.world.updateMatrixWorld(true);
         const transfer=stage.world.getObjectByName('Aksi benda'),o=transfer.getObjectByName('Barang bergerak');
         if(!transfer.visible||!o.visible||!o.position.toArray().every(Number.isFinite))throw Error('pose invalid '+mode);
         frames.push(o.position.y)
         if(base==='alien_chronid'&&[3,12,21].includes(k))snap('action-'+mode+'-'+k,c,t)
       }
       const transfer=stage.world.getObjectByName('Aksi benda'),o=transfer.getObjectByName('Barang bergerak')
       stage.pose(c,c.duration*.5,.75);const mid=o.position.clone();stage.pose(c,0,.75);stage.pose(c,c.duration*.5,.75);if(mid.distanceTo(o.position)>1e-5)throw Error('scrub mismatch '+mode)
       if(mode==='tossCatch'&&Math.max(...frames)-Math.min(...frames)<1)throw Error('No toss arc')
       if(mode==='drop'&&frames[12]<frames[24])throw Error('Object did not fall')
       actions.push({mode,base,min:Math.min(...frames),max:Math.max(...frames)})
       if(base==='alien_chronid')clips.push(c)
      }
   }
   for(const mode of ['give','deliver','take','pass','place','move']){
      const pair=['give','deliver','pass'].includes(mode)
      const c=validate([{...transferClip({mode,prop:'shoppingBag',from:'guest0',to:pair?'guest1':'guest0',walk:false},[{preset:'narto'},{preset:'alien_chronid'}].slice(0,pair?2:1)),speaker:'none'}]).clips[0]
      for(const p of [0,.23,.5,.75,.99])stage.pose(c,c.duration*p,.75)
      if(mode==='give')snap('legacy-give',c,c.duration*.5)
   }
   for(const fx of ['timeRewind','timeFreeze','portalPulse','gravityFlip','sizePulse']){
     const c=validate([{cam:'custom',extras:[{preset:'alien_chronid',rig:{fx,tone:'violet',prop:'timeDriver'}}],duration:3,bg:'#253043'}]).clips[0]
     for(const t of [.3,1.5,2.6])draw(cv,c,t);
     snap('fx-'+fx,c,1.5);clips.push(c)
   }
   const c=validate([{cam:'custom',extras:[{preset:'narto'}]}]).clips[0];stage.pose(c,0,.75);
   if(stage.world.getObjectByName('Aksi benda').visible)throw Error('transfer leaked')
   return {pics,checks:checks.length,actions,manifest:JSON.stringify(manifest,null,2),guide:guideText,project:validate({name:'JOJO MART - Interactive Prop Kit',aspect:'9:16',clips}),ms:performance.now()-begin}
 })
 for(const [name,data] of Object.entries(r.pics))fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(data,'base64'))
 fs.writeFileSync(path.join(root,'manifest.json'),r.manifest)
 fs.writeFileSync(path.join(root,'Panduan AI.txt'),r.guide)
 fs.writeFileSync(path.join(root,'naskah','JOJO MART - Interactive Prop Kit.json'),JSON.stringify(r.project,null,2))
 fs.writeFileSync(path.join(out,'audit.json'),JSON.stringify({checks:r.checks,actions:r.actions,ms:r.ms},null,2))
 await page.click('#propActionsOpen');await page.waitForSelector('#propActionsDialog[open]');await page.waitForTimeout(200)
 assert.equal(await page.$eval('#propActionsInsert',x=>x.disabled),false)
 await page.click('[data-prop-mode="sip"]');assert.equal(await page.$eval('#propActionsObject',x=>x.value),'coffeeCup')
 await page.click('[data-prop-mode="bite"]');assert.equal(await page.$eval('#propActionsObject',x=>x.value),'waferBite')
 await page.screenshot({path:path.join(out,'editor.png')})
 await page.click('#propActionsInsert');assert.equal(await page.evaluate(()=>clip().transfer.mode),'bite');
 const saved=await page.evaluate(()=>JSON.stringify(doc));await page.reload();await page.waitForSelector('#moves img',{timeout:120000});assert.equal(await page.evaluate(()=>JSON.stringify(doc)),saved)
 assert.deepEqual(errors,[]);console.log('JOJO_PROP_KIT_OK',JSON.stringify({props:r.checks,actions:r.actions.length,ms:r.ms}))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
