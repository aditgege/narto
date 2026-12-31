// Encode at exact frame timestamps, independent of the editor's playback speed.
const dimensions=()=>{
  const short=Number($('size').value),r=ratio()
  return r>1?[2*Math.round(short*r/2),short]:[short,2*Math.round(short/r/2)]
}
function imageCanvas(w,h){
  const el=document.createElement('canvas');el.width=w;el.height=h;return el
}
$('snap').onclick=()=>{
  pause()
  const r=ratio(),el=imageCanvas(Math.round(1080*Math.max(1,r)),Math.round(1080*Math.max(1,1/r)))
  draw(el,clip(),time-start(index))
  el.toBlob(blob=>{if(blob)download(blob,'-'+Math.round(time*1000)+'.png')})
  preview()
}
function summary(){
  $('summary').textContent='MP4  ·  '+dimensions().join(' × ')+'  ·  '+total().toFixed(1)+' detik  ·  '+(hasVoices()?'Dengan audio':'Tanpa suara')
}
$('export').onclick=()=>{pause();summary();$('out').showModal()}
$('size').onchange=summary
let abort=false
$('cancel').onclick=()=>{abort=true}
$('out').oncancel=e=>{if(busy){abort=true;e.preventDefault()}}
const sleepFrame=()=>new Promise(r=>setTimeout(r,4))
$('render').onclick=async()=>{
  if(busy)return
  busy=true;abort=false
  $('setup').hidden=true;$('progress').hidden=false
  $('out').querySelector('form button').disabled=true
  $('progress').querySelector('progress').value=0
  $('status').textContent='Menyiapkan video…'
  let encoder,error,message=''
  try{
    const [w,h]=dimensions(),fps=Number($('fps').value),count=Math.round(total()*fps)
    const config={codec:'avc1.420028',width:w,height:h,framerate:fps,bitrate:Math.max(1200000,Math.round(w*h*5)),latencyMode:'realtime'}
    if(!window.VideoEncoder||!(await VideoEncoder.isConfigSupported(config)).supported)
      throw Error('Encoder H.264 tidak tersedia. Gunakan Chrome atau Edge desktop.')
    const target=new Mp4Muxer.ArrayBufferTarget()
    const sound=hasVoices();const mux=new Mp4Muxer.Muxer({target,video:{codec:'avc',width:w,height:h,frameRate:fps},...(sound?{audio:{codec:'aac',sampleRate:48000,numberOfChannels:audioChannelCount(doc)}}:{}),fastStart:'in-memory'});if(sound){$('status').textContent='Menyiapkan audio.';await encodeVoiceTrack(mux,count/fps)}
    encoder=new VideoEncoder({
      output:(chunk,meta)=>{try{mux.addVideoChunk(chunk,meta)}catch(e){error=e}},
      error:e=>{error=e}
    })
    encoder.configure(config)
    const el=imageCanvas(w,h)
    await document.fonts.ready
    for(let f=0;f<count&&!abort;f++){
      if(error)throw error
      const [i,t]=locate(f/fps)
      draw(el,doc.clips[i],t)
      const stamp=Math.round(f*1e6/fps)
      const sample=new VideoFrame(el,{timestamp:stamp,duration:Math.round((f+1)*1e6/fps)-stamp})
      try{encoder.encode(sample,{keyFrame:f%(fps*2)===0||t===0})}finally{sample.close()}
      if(f%3===0||encoder.encodeQueueSize>5){
        $('progress').querySelector('progress').value=(f+1)/count
        $('status').textContent='Merender frame '+(f+1)+' / '+count
        do{await sleepFrame()}while(encoder.encodeQueueSize>5&&!abort&&!error)
      }
    }
    if(!abort){
      await encoder.flush()
      if(error)throw error
      if(!abort){
        mux.finalize()
        download(new Blob([target.buffer],{type:'video/mp4'}),'.mp4')
        message='MP4 siap diunduh'
      }
    }
  }catch(e){
    console.error(e);message='Ekspor gagal. '+e.message
  }finally{
    if(encoder&&encoder.state!=='closed')encoder.close()
    busy=false;$('setup').hidden=false;$('progress').hidden=true
    $('out').querySelector('form button').disabled=false
    $('out').close();preview()
    note(abort?'Ekspor dibatalkan':message)
  }
}
