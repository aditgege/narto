const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
;(async()=>{const root=path.resolve(__dirname,'..'),b=await chromium.launch({executablePath:process.env.SCENE_BROWSER,args:['--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:1100,height:850},acceptDownloads:true});const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});await p.goto(pathToFileURL(path.join(root,'index.html')).href);await p.waitForSelector('#moves img',{timeout:90000})
const base=process.env.BEFORE==='1';const shots=await p.evaluate(base=>{
 const out={}; const save=(name,c,t,w=420,h=420)=>{const cv=imageCanvas(w,h);draw(cv,c,t);out[name]=cv.toDataURL().split(',')[1]}
 for(const id of ['ubi','mbah','jaka']){
  const moods=base?['auto']:['neutral','fear','shock','serious','smug','skeptical','joy','sad','angry','confused']
  for(const e of moods){const c=defaultClip('idle',4);c.cam=id;c.zoom=1.7;c.lift=id==='ubi'?.75:id==='mbah'?1.15:1.31;c.angle=0;c.rig[id]=base?{}:{emotion:e};save(id+'-'+e,c,1.1)}
 }
 for(const [i,t] of [0,.5,1,1.5,2].entries()){const c=defaultClip('idle',4);c.cam='ubi';c.zoom=1.12;c.angle=0;save('ubi-feet-'+i,c,t)}
 if(!base){
  const c=defaultClip('idle',4,'Mbah... ada apa?','ubi');c.cam='ubi';c.rig.ubi={emotionFrom:'neutral',emotion:'fear',emotionStart:.18,emotionEnd:.5};c.zoom=1.7;c.lift=.75;for(const [i,t] of [0,.8,1.4,2.1,3.5].entries())save('ubi-transition-'+i,c,t)
 }
 return out
},base)
const out=path.join(root,'test','face-qc',base?'before':'after');fs.mkdirSync(out,{recursive:true});for(const [k,v] of Object.entries(shots))fs.writeFileSync(path.join(out,k+'.png'),Buffer.from(v,'base64'))
if(!base){
  const result=await p.evaluate(()=>{const v=validate({name:'Expressions',clips:[{cam:'trio',duration:4,rig:{ubi:{emotion:'fear',emotionFrom:'neutral',emotionStart:.2,emotionEnd:.5,emotionStrength:1},mbah:{emotion:'smug'},jaka:{emotion:'skeptical'}}}]});let rejected=false;try{validate({clips:[{cam:'ubi',rig:{ubi:{emotion:'bad'}}}]})}catch{rejected=true};return {v,rejected,manifest,guideText}})
  assert.equal(result.v.clips[0].rig.ubi.emotion,'fear');assert.equal(result.rejected,true)
  fs.writeFileSync(path.join(root,'manifest.json'),JSON.stringify(result.manifest,null,2));fs.writeFileSync(path.join(root,'Panduan AI.txt'),result.guideText)
}
assert.deepEqual(errors,[]);console.log(base?'BASELINE_OK':'EXPRESSION_QC_OK')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
