const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('url'),{spawn}=require('child_process'),{once}=require('events')
const root=path.resolve(__dirname,'..'),qc=path.join(root,'naskah','jojo-prop-kit-qc'),out=path.join(qc,'JOJO MART - Prop Action Preview.mp4')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.SCENE_BROWSER,args:['--enable-unsafe-swiftshader']});
 const ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','-','-an','-c:v','libx264','-preset','fast','-crf','22','-pix_fmt','yuv420p','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']})
 const ffExit=once(ff,'exit')
 try{
   const p=await browser.newPage({viewport:{width:1280,height:900}})
   let errors=[];p.on('pageerror',e=>errors.push(e.message))
   await p.goto(pathToFileURL(path.join(root,'index.html')).href);await p.waitForSelector('#moves img',{timeout:120000})
   const project=JSON.parse(fs.readFileSync(path.join(root,'naskah','JOJO MART - Interactive Prop Kit.json')))
   const plan=await p.evaluate(project=>{
     pause();window._propClips=project.clips;window._propCv=imageCanvas(540,960);
     return project.clips.map((c,i)=>({i,n:Math.round((c.transfer?c.duration:1.5)*24),label:c.transfer?({'inspect':'PERIKSA','tossCatch':'LEMPAR & TANGKAP','drop':'JATUHKAN','float':'LEVITASI','sip':'MINUM','bite':'MAKAN','resize':'UBAH UKURAN'})[c.transfer.mode]:({'timeRewind':'REWIND','timeFreeze':'FREEZE','portalPulse':'PORTAL PULSE','gravityFlip':'GRAVITY FLIP','sizePulse':'SIZE PULSE'})[c.extras[0].rig.fx],d:c.duration,prop:c.transfer&&lookLibrary.prop[c.transfer.prop]}))
   },project)
   let count=0;
   for(const seg of plan){
     for(let first=0;first<seg.n;first+=12){
       const frames=await p.evaluate(({seg,first})=>{
          const result=[],c=_propClips[seg.i],cv=_propCv;
          for(let k=first;k<Math.min(seg.n,first+12);k++){
            const t=c.transfer?k/24:(k/seg.n)*c.duration*.9+.05*c.duration;
            draw(cv,c,t);const ctx=cv.getContext('2d');
            ctx.save();ctx.fillStyle='#152125e5';ctx.fillRect(0,0,540,76);ctx.font='bold 22px Arial';ctx.fillStyle='#f6e7bf';ctx.fillText(seg.label,22,33);ctx.font='16px Arial';ctx.fillStyle='#accfc9';ctx.fillText(seg.prop||'JOJO MART / VFX KIT',22,57);ctx.restore();
            result.push(cv.toDataURL('image/jpeg',.91).split(',')[1])
          }return result
       },{seg,first})
       for(const data of frames)if(!ff.stdin.write(Buffer.from(data,'base64')))await once(ff.stdin,'drain')
       count+=frames.length
     }
     console.log(seg.label,count)
   }
   assert.deepEqual(errors,[]);ff.stdin.end();const [code]=await ffExit;assert.equal(code,0);console.log('RENDER_OK',count)
 }finally{await browser.close();if(!ff.stdin.destroyed)ff.stdin.end()}
})().catch(e=>{console.error(e);process.exitCode=1})
