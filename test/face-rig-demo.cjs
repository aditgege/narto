const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..'),out=path.join(root,'test','face-qc')
const clip=(cam,duration,from,emotion,text,action='talk',extra={})=>({cam,duration,speaker:cam,text,zoom:1.32,lift:cam==='ubi'?.72:cam==='mbah'?1.08:1.3,bg:'#e7dcc4',[cam]:action,rig:{[cam]:{emotionFrom:from,emotion,emotionStart:.16,emotionEnd:.34,look:'front',...extra}}})
const project={name:'Facial Rig - Acting Test',aspect:'9:16',clips:[
 clip('ubi',3,'neutral','fear','Jangan... bunyinya tiga kali.','talk'),
 clip('ubi',2.5,'fear','serious','Aku cek dulu.','talk'),
 clip('mbah',3,'serious','smug','Tenang. Mbah ngerti.','talk',{stance:'stand'}),
 clip('mbah',2.5,'smug','shock','BI! TURUNIN!','fail',{stance:'stand'}),
 clip('jaka',3,'neutral','skeptical','Itu remote kipas, Mbah.','talk'),
 {cam:'ubi',duration:3,ubi:'idle',speaker:'none',text:'IDLE • planted feet',zoom:.9,angle:0,rig:{ubi:{emotion:'neutral'}}},
 {cam:'ubi',duration:3,ubi:'walk',speaker:'none',text:'WALK • foot contact',zoom:.85,angle:-12,rig:{ubi:{emotion:'neutral',x:-1,endX:1.2,look:'front'}}}
]}
fs.writeFileSync(path.join(out,'Facial Rig - Acting Test.json'),JSON.stringify(project,null,2))
;(async()=>{const b=await chromium.launch({executablePath:process.env.SCENE_BROWSER,args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1280,height:850},acceptDownloads:true}),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())})
 await p.goto(pathToFileURL(path.join(root,'index.html')).href);await p.waitForSelector('#moves img',{timeout:90000})
 await p.setInputFiles('#import',path.join(root,'Yang Ngikutin Ubi - Sound Design.json'));await p.waitForFunction(()=>doc.name==='Yang Ngikutin Ubi' || doc.name.includes('Sound Design'));assert.ok(await p.evaluate(()=>doc.clips.length>0))
 await p.setInputFiles('#import',path.join(out,'Facial Rig - Acting Test.json'));await p.waitForFunction(()=>doc.name==='Facial Rig - Acting Test')
 await p.click('#poseButton');assert.equal(await p.locator('#pose-emotion').inputValue(),'fear');await p.selectOption('#pose-emotion','sad');assert.equal(await p.evaluate(()=>doc.clips[0].rig.ubi.emotion),'sad');await p.selectOption('#pose-emotion','fear');await p.click('#donePose');await p.reload();await p.waitForSelector('#moves img');assert.equal(await p.evaluate(()=>doc.clips[0].rig.ubi.emotion),'fear')
 const result=await p.evaluate(()=>{const r=doc.clips[0].rig.ubi;return [sampleFace(r,0),sampleFace(r,.25),sampleFace(r,1)]});assert.ok(result[0].smile===0&&result[1].smile<0&&result[2].smile<result[1].smile)
 await p.click('#export');await p.selectOption('#size','360');await p.selectOption('#fps','24');const dl=p.waitForEvent('download',{timeout:240000});await p.click('#render');await (await dl).saveAs(path.join(out,'Facial Rig - Acting Test.mp4'));console.log('IMPORT_UI_PERSIST_TRANSITION_RENDER_OK',errs);assert.deepEqual(errs,[])
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
