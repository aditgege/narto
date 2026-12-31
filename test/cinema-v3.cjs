const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('url')
const {actingSample}=require('../src/cinema-v3.js'),{cueGainAt,voiceWindows,checkAudioMix,defaultAudioMix}=require('../src/audio-mixer.js')
const root=path.resolve(__dirname,'..'),out=path.join(root,'naskah','cinema-v3-qc');fs.mkdirSync(out,{recursive:true})
const v={motionCue:'flinch',motionAt:.5,motionStrength:1};assert(actingSample(v,.9,2).drive<0);assert(actingSample(v,1.12,2).drive>.95);assert.equal(actingSample(v,1.9,2).drive,0)
const mix=defaultAudioMix(),fx={offset:0,duration:2,gain:1,bus:'ambience',fadeIn:.05,fadeOut:.15}
assert.equal(cueGainAt(fx,0,mix,[[.5,1.2]]),0);assert(cueGainAt(fx,.8,mix,[[.5,1.2]])<.6);assert(cueGainAt(fx,1.5,mix,[[.5,1.2]])>.99)
;(async()=>{
const b=await chromium.launch({executablePath:process.env.SCENE_BROWSER,args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1440,height:900},acceptDownloads:true});let errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('PAGE ERROR',e.message)})
 await p.goto(pathToFileURL(path.join(root,'index.html')).href);await p.waitForSelector('#moves img',{timeout:120000})
 const old=JSON.parse(fs.readFileSync(path.join(root,'naskah','Tukar Galon - Jojo Ending.json'),'utf8'))
 const result=await p.evaluate(async old=>{
  pause();
  // Real cached Narto and alien lines stay byte-identical. No generation.
  const base=[old.clips[1],old.clips[3]];
  const clips=[];
  for(let i=0;i<base.length;i++){
    const c=structuredClone(base[i]);c.captions=true;c.pov=i?'mediumShot':'mediumShot';c.povActor=i?'guest1':'guest0';c.pitch=16;c.angle=0;c.lift=0;c.zoom=.96;c.travel='still';
    c.extras[0].rig={...c.extras[0].rig,x:1.95,z:2.60,yaw:-43,turn:0};
    c.extras[1].rig={...c.extras[1].rig,x:-1.95,z:2.60,yaw:43,turn:0};
    c.duration=Math.ceil((c.voice.duration+.125+.2)*24)/24;c.voice.offset=.125;
    clips.push(c);
    const d=structuredClone(c);d.cinemaLook=i?'cosmic':'warm';d.cinemaStrength=.78;
    d.extras[i].rig={...d.extras[i].rig,motionCue:i?'present':'notice',motionAt:.43,motionStrength:.82,motionSide:i?'right':'left'};
    d.extras[1-i].rig={...d.extras[1-i].rig,motionCue:'doubleTake',motionAt:.62,motionStrength:.65,motionSide:'right'};
    clips.push(d);
  }
  const legacy=validate({name:'Legacy',aspect:'9:16',clips:[clips[0]]});doc=legacy;const mono=await renderVoiceTrack(legacy.clips[0].duration);if(mono.numberOfChannels!==1)throw Error('Legacy not mono');
  function wave(seconds,kind){
    const rate=22050,count=Math.round(seconds*rate),ab=new ArrayBuffer(44+count*2),v=new DataView(ab),put=(o,s)=>Array.from(s).forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));
    put(0,'RIFF');v.setUint32(4,36+count*2,true);put(8,'WAVE');put(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);put(36,'data');v.setUint32(40,count*2,true);
    let seed=123,low=0;for(let i=0;i<count;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const x=seed/2**32*2-1,t=i/rate;low=.95*low+.05*x;
      const y=kind==='bed'?.07*low:kind==='swish'?.21*low*Math.sin(Math.PI*t/seconds)**2:.20*x*Math.exp(-t*21);
      v.setInt16(44+2*i,Math.round(y*32767),true)}
    let bytes=new Uint8Array(ab),s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return 'data:audio/wav;base64,'+btoa(s)
  }
  const diagnostic=validate({name:'Pan diagnostic',aspect:'9:16',clips:[{duration:1}],audioFx:[{label:'diagnostic click left',data:wave(.25,'click'),duration:.25,offset:0,gain:.8,bus:'foley',pan:-1},{label:'diagnostic click right',data:wave(.25,'click'),duration:.25,offset:.5,gain:.8,bus:'foley',pan:1}],audioMix:defaultAudioMix()});
  doc=diagnostic;const db=await renderVoiceTrack(1),rms=(channel,a,b)=>{const q=db.getChannelData(channel);let s=0;for(let i=a;i<b;i++)s+=q[i]*q[i];return Math.sqrt(s/(b-a))};
  const panResult={left0:rms(0,0,10000),right0:rms(1,0,10000),left1:rms(0,25000,34000),right1:rms(1,25000,34000)};
  if(!(db.numberOfChannels===2&&panResult.left0>panResult.right0*10&&panResult.right1>panResult.left1*10))throw Error('Stereo pan failed '+JSON.stringify(panResult))
  const t1=clips[0].duration,t2=t1+clips[1].duration,t3=t2+clips[2].duration,dur=t3+clips[3].duration;
  const project=validate({name:'JOJO MART - Cinema V3 Test',aspect:'9:16',clips,audioMix:{buses:{ambience:.72,foley:.86,object:.82,tension:.8},dialogueGain:1,master:.92,duck:.42},audioFx:[
    {label:'Ambience malam lokal',data:wave(dur,'bed'),duration:dur,offset:0,gain:.42,bus:'ambience',pan:0,fadeIn:.05,fadeOut:.14},
    {label:'Foley tangan',data:wave(.3,'click'),duration:.3,offset:t1+.52,gain:.22,bus:'foley',pan:.35,fadeIn:.01,fadeOut:.06},
    {label:'Desir galon',data:wave(.7,'swish'),duration:.7,offset:t3+.8,gain:.38,bus:'object',pan:-.42,fadeIn:.07,fadeOut:.14},
    {label:'Reaksi lembut',data:wave(.5,'swish'),duration:.5,offset:t3+1.42,gain:.14,bus:'tension',pan:.15,fadeIn:.07,fadeOut:.10}
  ]});
  doc=project;index=0;time=.2;refresh();
  const report=await scanProduction(project);const sheet=await makeProductionSheet(report,0);let t0=0,results=[];
  for(const [i,c] of project.clips.entries()){
    const cv=imageCanvas(360,640);draw(cv,c,c.duration*.52);results.push(cv.toDataURL('image/jpeg',.91).split(',')[1]);t0+=c.duration
  }
  const b=await renderVoiceTrack(dur);let max=0;for(let ch=0;ch<b.numberOfChannels;ch++)for(const a of b.getChannelData(ch))max=Math.max(max,Math.abs(a));
  // Backward seeks on cue-enabled frame: same anchor & reach.
  const c=project.clips[1],cv=imageCanvas(240,426);draw(cv,c,.9);const qa=stage.qcSnapshot(c,.9);draw(cv,c,2);draw(cv,c,.9);const qb=stage.qcSnapshot(c,.9);
  if(JSON.stringify(qa.actors)!==JSON.stringify(qb.actors))throw Error('Cue seek instability');
  const {storyboard,...qc}=report;
  return {project,pans:panResult,channels:b.numberOfChannels,max,mono:mono.numberOfChannels,dur,qc,board:sheet.toDataURL('image/png').split(',')[1],images:results,manifest:JSON.stringify(manifest,null,2),guide:guideText}
 },old)
 assert(result.channels===2&&result.max<=.961&&result.mono===1)
 for(let i=0;i<4;i++)assert.equal(result.project.clips[i].voice.data,old.clips[i<2?1:3].voice.data)
 fs.writeFileSync(path.join(out,'Cinema V3 Test.json'),JSON.stringify(result.project,null,2))
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({pans:result.pans,channels:result.channels,mono:result.mono,max:result.max,duration:result.dur,qc:result.qc},null,2))
 fs.writeFileSync(path.join(out,'board.png'),Buffer.from(result.board,'base64'));result.images.forEach((x,i)=>fs.writeFileSync(path.join(out,'look-'+i+'.jpg'),Buffer.from(x,'base64')))
 fs.writeFileSync(path.join(root,'manifest.json'),result.manifest);fs.writeFileSync(path.join(root,'Panduan AI.txt'),result.guide)
 // User-facing inputs: mixer controls and lighting. Persistence remains data-only.
 await p.click('#fxOpen');await p.waitForSelector('#fxDialog[open]');
 await p.locator('input[aria-label="Master"]').evaluate(e=>{e.value='.85';e.dispatchEvent(new Event('change'))});assert.equal(await p.evaluate(()=>doc.audioMix.master),.85);
 await p.locator('input[aria-label="Master"]').evaluate(e=>{e.value='.92';e.dispatchEvent(new Event('change'))});assert.equal(await p.evaluate(()=>doc.audioMix.master),.92);
 await p.screenshot({path:path.join(out,'audio-mixer-ui.png')});assert((await p.locator('#cinemaMixBus').innerText()).includes('Stereo'))
 await p.locator('#fxDialog form button').click();const saved=await p.evaluate(()=>JSON.stringify(doc));await p.reload();await p.waitForSelector('#moves img',{timeout:120000});assert.equal(await p.evaluate(()=>JSON.stringify(doc)),saved)
 await p.evaluate(()=>{doc=validate(JSON.parse(localStorage.getItem(key)));index=1;time=start(1)+.6;refresh()})
 await p.screenshot({path:path.join(out,'studio-look.png')})
 await p.evaluate(()=>openGenerator(0));await p.getByRole('button',{name:'Gerak',exact:true}).last().click();await p.waitForSelector('#gen-motionCue');await p.screenshot({path:path.join(out,'acting-ui.png')});await p.keyboard.press('Escape');
 await p.evaluate(()=>{document.getElementById('cinemaLook').value='dramatic';document.getElementById('cinemaLook').dispatchEvent(new Event('input'))});assert.equal(await p.evaluate(()=>clip().cinemaLook),'dramatic');await p.evaluate(()=>{document.getElementById('cinemaLook').value='warm';document.getElementById('cinemaLook').dispatchEvent(new Event('input'))});
 // Render the actual native export path, including stereo mux metadata.
 await p.click('#export');await p.selectOption('#size','360');await p.selectOption('#fps','24');
 const download=p.waitForEvent('download',{timeout:180000});await p.click('#render');const dl=await download;await dl.saveAs(path.join(out,'JOJO MART - Cinema V3 Demo.mp4'))
 assert.deepEqual(errs,[]);console.log('CINEMA_V3_OK',JSON.stringify({duration:result.dur,pans:result.pans,mono:result.mono,channels:result.channels,peak:result.max,flags:result.qc.flags}))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
