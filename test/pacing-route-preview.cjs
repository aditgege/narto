const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('url'),{spawn}=require('child_process'),{once}=require('events')
const root=path.resolve(__dirname,'..'),qc=path.join(root,'naskah','pacing-v2-qc'),out=path.join(qc,'Pacing V2 - Walk Comparison.mp4')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.SCENE_BROWSER,args:['--enable-unsafe-swiftshader']})
 const ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','-','-an','-c:v','libx264','-crf','22','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']})
 const exited=once(ff,'exit')
 try{
  const page=await browser.newPage({viewport:{width:1280,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.goto(pathToFileURL(path.join(root,'index.html')).href);await page.waitForSelector('#moves img',{timeout:120000})
  const result=await page.evaluate(()=>{
   pause();const r={x:-2,z:0,endX:2,endZ:0,gait:'walk',yaw:90};
   const source={...defaultClip(),set:'studio',cam:'jaka',jaka:'walk',speaker:'none',text:'',captions:false,duration:4,pov:'normal',angle:0,zoom:.90,lift:-.15,bg:'#c7e0d7',travel:'still',extras:[],rig:{jaka:r}};
   const old=validate([source]).clips[0],fit=naturalRouteTiming(old,r,4,'walk'),fast=validate([{...source,duration:fit.duration,rig:{jaka:{...r,start:fit.start,end:fit.end}}}]).clips[0];
   window._paceOld=old;window._paceNew=fast;window._oldC=imageCanvas(540,422);window._newC=imageCanvas(540,422);window._cmp=imageCanvas(540,960);
   return {duration:fit.duration,active:fit.active};
  })
  for(let first=0;first<108;first+=12){
   const frames=await page.evaluate(({first,result})=>{
    const arr=[];
    for(let k=first;k<Math.min(108,first+12);k++){
      const t=k/24;draw(_oldC,_paceOld,Math.min(t,3.999));draw(_newC,_paceNew,Math.min(t,result.duration-.001));
      const ctx=_cmp.getContext('2d');ctx.fillStyle='#172326';ctx.fillRect(0,0,540,960);
      ctx.drawImage(_oldC,0,48);ctx.drawImage(_newC,0,529);
      ctx.fillStyle='#f5e8d0';ctx.font='bold 20px Arial';ctx.fillText('LAMA  /  4.0s jalur yang sama',20,30);ctx.fillText('V2  /  1.07s jalan aktif',20,507);
      ctx.font='16px Arial';ctx.fillStyle='#cfdfd4';ctx.fillText(t>=result.duration?'Selesai — tidak berjalan lambat selama dialog':('waktu '+t.toFixed(2)+'s'),20,946);
      ctx.fillStyle='#d5ba77';ctx.fillRect(0,466,540*Math.min(1,t/4),5);
      ctx.fillRect(0,951,540*Math.min(1,t/result.active),5);
      arr.push(_cmp.toDataURL('image/jpeg',.91).split(',')[1]);
    }return arr
   },{first,result})
   for(const f of frames)if(!ff.stdin.write(Buffer.from(f,'base64')))await once(ff.stdin,'drain')
  }
  assert.deepEqual(errors,[]);ff.stdin.end();assert.equal((await exited)[0],0);console.log('WALK_COMPARISON_OK',result)
 }finally{await browser.close();if(!ff.stdin.destroyed)ff.stdin.end()}
})().catch(e=>{console.error(e);process.exitCode=1})
