const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
(async()=>{const root=path.resolve(__dirname,'..'),b=await chromium.launch({executablePath:process.env.SCENE_BROWSER,args:['--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:1440,height:900},acceptDownloads:true});let errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')console.error(m.text())});
 await p.goto(pathToFileURL(path.join(root,'index.html')).href);await p.waitForSelector('#moves img');
 const data=await p.evaluate(()=>({manifest,guideText,project:validate({name:'Set kampung V6',aspect:'16:9',clips:[
  {cam:'friends',set:'customworld',scenery:sceneExample(),duration:3,move:'wave',jaka:'nod',angle:12,pitch:17,zoom:.63},
  {cam:'jaka',set:'customworld',scenery:sceneExample(),duration:4,jaka:'wave',follow:'jaka',travel:'chase',pitch:22,zoom:.85,rig:{jaka:{x:0,z:7,endZ:-5,delay:.35}}},
 ]})}));fs.writeFileSync(path.join(root,'manifest.json'),JSON.stringify(data.manifest,null,2));fs.writeFileSync(path.join(root,'Panduan AI.txt'),data.guideText);fs.writeFileSync(path.join(root,'Set kampung V6.json'),JSON.stringify(data.project,null,2));
 await p.setInputFiles('#import',path.join(root,'Set kampung V6.json'));await p.waitForFunction(()=>doc.name==='Set kampung V6');
 await p.click('#sceneryBtn');await p.click('#sceneOrbit');await p.waitForTimeout(600);await p.screenshot({path:path.join(root,'Dunia Generator.png')});
 await p.click('#sceneMap');await p.waitForTimeout(300);await p.screenshot({path:path.join(root,'Denah Generator.png')});await p.click('#sceneShot');await p.waitForTimeout(300);await p.screenshot({path:path.join(root,'test','world-shot-v6.png')});await p.click('#sceneClose');
 // Render the actual clip without editor chrome as proof.
 const png=await p.evaluate(()=>{const el=imageCanvas(1280,720);draw(el,doc.clips[0],1.5);return el.toDataURL().split(',')[1]});fs.writeFileSync(path.join(root,'Set kampung V6.png'),Buffer.from(png,'base64'));
 const info=await p.evaluate(()=>({support:!!window.VideoEncoder,range:[...$('size').options].map(o=>o.value),fps:[...$('fps').options].map(o=>o.value)}));console.log(info)
 await p.click('#export');await p.selectOption('#size',info.range[0]);await p.selectOption('#fps',info.fps[0]);const capture=p.waitForEvent('download',{timeout:90000});await p.click('#render');const dl=await capture;await dl.saveAs(path.join(root,'Set kampung V6.mp4'));console.log('EXPORT_OK',errors)
 if(errors.length)throw new Error(errors.join(';'));
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
