const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('url')
const {alignWordEstimate,checkCaptionCues,captionAt,frameSamples}=require('../src/production.js')
const root=path.resolve(__dirname,'..'),out=path.join(root,'naskah','production-qc-v1');fs.mkdirSync(out,{recursive:true})
const level=Float32Array.from({length:150},(_,i)=>(i>=8&&i<65)||(i>=90&&i<141)?.8:0)
const x=alignWordEstimate('Satu dua tiga empat.',{level,rate:100},{duration:1.5,offset:.1},2)
assert.equal(x.words.length,4);assert.equal(x.pauses.length,1);assert(x.words.every((v,i)=>!i||v.start>=x.words[i-1].end));assert(x.lead>.05);assert(x.tail>.05);checkCaptionCues(x.phrases,2)
assert.equal(frameSamples(3).length,3);assert.equal(frameSamples(3,true).length,13);assert.equal(frameSamples(1,true,24).length,24)
assert.equal(captionAt({text:'x',duration:2,captions:true,captionCues:[{start:.3,end:1,text:'foo'}]},1.2),'')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.SCENE_BROWSER,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1440,height:900}}),err=[];p.on('pageerror',e=>{err.push(e.message);console.log('PAGE ERROR',e.message)})
 await p.goto(pathToFileURL(path.join(root,'index.html')).href);await p.waitForSelector('#moves img',{timeout:120000})
 const voiceDoc=JSON.parse(fs.readFileSync(path.join(root,'naskah','Tukar Galon - Jojo Ending.json'),'utf8')),prop=JSON.parse(fs.readFileSync(path.join(root,'naskah','JOJO MART - Interactive Prop Kit.json'),'utf8'))
 const r=await p.evaluate(async({voiceDoc,prop})=>{
   pause();const original=voiceDoc.clips[1],c=validate([original]).clips[0];const tim=await productionWordTiming(c);
   if(tim.status!=='estimated-from-audio')throw Error('Audio timing unavailable: '+tim.status);
   const cue=checkCaptionCues(tim.phrases,c.duration);c.captionCues=cue;
   const images=[],project=validate({name:'JOJO MART - Production QC Demo',aspect:'9:16',clips:[c,...prop.clips.slice(0,3)]});
   const r=await scanProduction(project);
   const sheet=await makeProductionSheet(r,0);
   // A real overlap fixture must be found on the actual posed geometry.
   const overlap=validate([{cam:'custom',extras:[{preset:'narto',rig:{x:0,z:0}},{preset:'alien_chronid',rig:{x:.1,z:0}}],speaker:'guest0',text:'Halo',duration:2}]).clips[0];
   const ov=await scanProduction({name:'Overlap fixture',aspect:'9:16',clips:[overlap]});
   if(!ov.shots[0].flags.some(f=>f.code==='actor-overlap'))throw Error('Overlap was missed');
   const duplicate=validate([{...defaultClip(),cam:'custom',set:'customworld',speaker:'none',extras:[{preset:'narto',rig:{x:2,z:2}}],scenery:{ground:'warungMalam',items:[{...sceneAsset('stoples',0),x:0,z:-1},{...sceneAsset('stoples',0),x:0,z:-1}]}}]).clips[0];
   const pr=await scanProduction({name:'Prop overlap fixture',aspect:'9:16',clips:[duplicate]});
   if(!pr.shots[0].flags.some(f=>f.code==='scene-prop-overlap'))throw Error('Scene prop overlap missed');
   const dense=await scanProduction({name:'Prop detail',aspect:'9:16',clips:[prop.clips[1]]},{dense:true});
   const full=await scanProduction({name:'Frame fixture',aspect:'9:16',clips:[{...prop.clips[1],duration:1}]},{dense:true,sampleFps:24});if(full.shots[0].sampleCount!==24)throw Error('24fps scan incomplete');
   doc=project;index=0;time=.3;refresh();
   const {storyboard,...report}=r;return {tim,report,overlap:ov.shots[0].flags,propOverlap:pr.shots[0].flags,denseCount:dense.shots[0].sampleCount,fullCount:full.shots[0].sampleCount,sheet:sheet.toDataURL('image/png').split(',')[1],manifest:JSON.stringify(manifest,null,2),guide:guideText,project};
 },{voiceDoc,prop})
 assert(r.tim.words.length>=3);assert(r.tim.phrases.length>0);assert(r.denseCount>3);
 fs.writeFileSync(path.join(out,'native-storyboard.png'),Buffer.from(r.sheet,'base64'))
 fs.writeFileSync(path.join(out,'word-timing.json'),JSON.stringify(r.tim,null,2))
 fs.writeFileSync(path.join(out,'visual-audit.json'),JSON.stringify(r.report,null,2))
 fs.writeFileSync(path.join(out,'fixture-audit.json'),JSON.stringify({overlap:r.overlap,propOverlap:r.propOverlap,denseCount:r.denseCount,fullCount:r.fullCount},null,2))
 fs.writeFileSync(path.join(root,'manifest.json'),r.manifest);fs.writeFileSync(path.join(root,'Panduan AI.txt'),r.guide)
 // Native editor, read-only scan, clickable panels and apply/invalidate timed captions.
 await p.click('#productionOpen');await p.waitForSelector('#productionDialog[open]')
 await p.click('#prodScan');await p.waitForFunction(()=>document.getElementById('prodStatus').textContent.includes('Tidak ada perubahan proyek.'),{timeout:120000})
 await p.screenshot({path:path.join(out,'production-ui.png')});assert(await p.locator('.prodShot').count()===4)
 await p.click('#prodWords');await p.waitForSelector('#prodApplyCaptions',{timeout:30000})
 await p.screenshot({path:path.join(out,'word-timing-ui.png')})
 await p.click('#prodApplyCaptions');assert(await p.evaluate(()=>clip().captionCues.length>0))
 let saved=await p.evaluate(()=>JSON.stringify(doc));await p.reload();await p.waitForSelector('#moves img',{timeout:120000});assert.equal(await p.evaluate(()=>JSON.stringify(doc)),saved)
 await p.evaluate(()=>applyEdit('text','Teks baru'));assert.equal(await p.evaluate(()=>clip().captionCues),undefined)
 assert.deepEqual(err,[]);console.log('PRODUCTION_QC_OK',JSON.stringify({shots:r.report.reviewedShots,flags:r.report.flags,overlap:r.overlap.length,words:r.tim.words.length,denseCount:r.denseCount,fullCount:r.fullCount}))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
