// Imported dialogue audio is embedded in the project, never an external URL.
const voicePlayer=new Audio();voicePlayer.preload='auto'
let playingVoice='',lastVoiceClip=-1
function checkVoice(v){
 if(v===null)return null
 if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).some(k=>!['data','duration','offset'].includes(k))||typeof v.data!=='string'||v.data.length>2800000||!/^data:audio\/(?:mpeg|mp3|wav|x-wav|ogg|mp4|webm);base64,[A-Za-z0-9+/=]+$/.test(v.data)||!Number.isFinite(v.duration)||v.duration<=0||v.duration>15||!Number.isFinite(v.offset)||v.offset<0||v.offset>14)throw Error('Audio klip harus data audio lokal, maksimal 15 detik.')
 return {data:v.data,duration:v.duration,offset:v.offset}
}
function voiceBeat(c,t){return c.voice?t>=c.voice.offset&&t<c.voice.offset+c.voice.duration:t/c.duration>.05&&t/c.duration<.93}
function voiceSync(){
 fxSync();
 if(!playing){voicePlayer.pause();return}
 const v=clip().voice,t=time-start(index);voicePlayer.volume=advancedMix(doc)?(doc.audioMix||defaultAudioMix()).dialogueGain*(doc.audioMix||defaultAudioMix()).master:1
 if(!v||t<v.offset||t>=v.offset+v.duration){voicePlayer.pause();return}
 const pos=t-v.offset
 if(playingVoice!==v.data||lastVoiceClip!==index){voicePlayer.src=v.data;playingVoice=v.data;lastVoiceClip=index;voicePlayer.currentTime=pos}
 else if(Math.abs(voicePlayer.currentTime-pos)>.20)voicePlayer.currentTime=pos
 if(voicePlayer.paused)voicePlayer.play().catch(()=>{})
}
function voiceControls(){
 const v=clip().voice
 $('voiceStatus').textContent=v?'Dialog audio '+v.duration.toFixed(2)+' dtk · mulai '+v.offset.toFixed(2)+' dtk':'Belum ada audio dialog.'
 $('voiceRemove').disabled=!v
 $('voiceOffset').disabled=!v;$('voiceOffset').value=v?.offset??0
}
function initVoice(){
 initFx();
 $('voicePick').onclick=()=>$('voiceInput').click()
 $('voiceInput').onchange=async e=>{
  const f=e.target.files[0];e.target.value=''
  if(!f)return
  if(f.size>2000000)return note('Audio klip maksimal 2 MB.')
  const idx=index,orig=clip()
  try{
   const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(f)})
   const ctx=new AudioContext();let duration,buffer
   try{buffer=await ctx.decodeAudioData(await f.arrayBuffer());duration=buffer.duration}finally{await ctx.close()}
   if(index!==idx||clip()!==orig)return note('Klip berubah saat membaca audio.')
   const v=checkVoice({data,duration,offset:.15})
   if(v.duration+v.offset>15)throw Error('Pisahkan audio menjadi klip di bawah 15 detik.')
   measureDialogue(v,buffer);pause();record();orig.voice=v;delete orig.captionCues;orig.duration=Math.max(orig.duration,Math.ceil((v.duration+v.offset+.15)*2)/2);refresh()
  }catch(err){note(err.message||'Audio tidak dapat dibaca.')}
 }
 $('voiceRemove').onclick=()=>{pause();record();clip().voice=null;delete clip().captionCues;refresh()}
 $('voiceOffset').onchange=e=>{if(!clip().voice)return;const v=Number(e.target.value);if(!Number.isFinite(v)||v<0||v+clip().voice.duration>15)return voiceControls();pause();record();clip().voice.offset=v;delete clip().captionCues;clip().duration=Math.max(clip().duration,Math.ceil((v+clip().voice.duration)*2)/2);refresh()}
}
// Independent, absolute-time sound effect / ambience cues. No lip sync.
const fxPlayers=new Map()
let fxAudioContext=null
function checkFx(items){
 if(!Array.isArray(items)||items.length>32)throw Error('Maksimal 32 efek audio.')
 return items.map(v=>{
  if(!v||Object.keys(v).some(k=>!['label','data','duration','offset','gain','bus','pan','fadeIn','fadeOut'].includes(k))||typeof v.label!=='string'||typeof v.data!=='string'||v.data.length>2800000||!/^data:audio\/(?:mpeg|mp3|wav|x-wav|ogg|mp4|webm);base64,[A-Za-z0-9+/=]+$/.test(v.data)||!Number.isFinite(v.duration)||v.duration<=0||v.duration>30||!Number.isFinite(v.offset)||v.offset<0||v.offset>3000||!Number.isFinite(v.gain)||v.gain<0||v.gain>1)throw Error('Efek audio tidak valid.')
  const out={label:v.label.slice(0,60),data:v.data,duration:v.duration,offset:v.offset,gain:v.gain}
  if(v.bus!==undefined){if(!Object.hasOwn(audioMixerStandard.buses,v.bus))throw Error('Bus audio tidak dikenal.');out.bus=v.bus}
  if(v.pan!==undefined){if(!Number.isFinite(v.pan)||v.pan < -1||v.pan>1)throw Error('Pan harus -1 sampai 1.');out.pan=v.pan}
  for(const k of ['fadeIn','fadeOut'])if(v[k]!==undefined){if(!Number.isFinite(v[k])||v[k]<0||v[k]>Math.min(v.duration,5))throw Error(k+' tidak valid');out[k]=v[k]}
  return out
 })
}
function disposeFxPlayer(p){p.pause();if(p._mix){for(const n of [p._mix.src,p._mix.pan,p._mix.gain])try{n.disconnect()}catch{};p._mix=null}}
function pauseFx(){for(const p of fxPlayers.values())p.pause()}
function fxSync(){
 const items=doc.audioFx||[],active=new Set(),advanced=advancedMix(doc),mix=doc.audioMix||defaultAudioMix(),windows=advanced?voiceWindows(doc):[];
 if(playing)items.forEach((v,i)=>{
  const pos=time-v.offset;if(pos<0||pos>=v.duration)return
  active.add(i);let player=fxPlayers.get(i)
  if(!player){player=new Audio();player.preload='auto';fxPlayers.set(i,player)}
  if(player.getAttribute('src')!==v.data){player.src=v.data;player.currentTime=pos}
  else if(Math.abs(player.currentTime-pos)>.2)player.currentTime=pos
  const g=advanced?cueGainAt(v,time,mix,windows):v.gain;
  if(advanced&&!player._mix)try{
    fxAudioContext??=new AudioContext();const src=fxAudioContext.createMediaElementSource(player),pan=fxAudioContext.createStereoPanner(),gain=fxAudioContext.createGain();
    src.connect(pan);pan.connect(gain);gain.connect(fxAudioContext.destination);player._mix={src,pan,gain};fxAudioContext.resume().catch(()=>{});
  }catch{}
  if(player._mix){player.volume=1;const q=fxAudioContext.currentTime;player._mix.pan.pan.setTargetAtTime(v.pan||0,q,.012);player._mix.gain.gain.setTargetAtTime(g,q,.012)}
  else player.volume=amClamp(g);
  if(player.paused)player.play().catch(()=>{})
 });
 for(const [i,player] of fxPlayers)if(!active.has(i)){disposeFxPlayer(player);fxPlayers.delete(i)}
}
function fxList(){
 const el=$('fxList');el.replaceChildren();const items=doc.audioFx||[];
 const buses=$('cinemaMixBus');if(buses){buses.replaceChildren();const info=document.createElement('p');info.className='hint';info.textContent=advancedMix(doc)?'Stereo 48 kHz • Bus terpisah • Ducking dialog • Fades':'Mode asli mono. Mengubah bus / pan / mixer mengaktifkan stereo tanpa mengubah audio mentah.';buses.append(info);
  const row=document.createElement('div');row.className='mix-buses';
  const settings=doc.audioMix||defaultAudioMix();
  for(const [label,key,group] of [['Dialog','dialogueGain',false],['Master','master',false],['Ducking','duck',false],...Object.entries(audioMixerStandard.buses).map(([id,label])=>[label,id,true])]){
   const l=document.createElement('label');l.className='mix-channel';const title=document.createElement('span');title.textContent=label;const meter=document.createElement('output');const field=document.createElement('input');field.type='range';field.min=0;field.max=1;field.step=.01;field.value=group?settings.buses[key]:settings[key];field.setAttribute('aria-label',label);
   const show=()=>{meter.textContent=Math.round(Number(field.value)*100)+'%';field.style.setProperty('--value',Number(field.value)*100+'%')};show();field.oninput=show;l.append(title,meter);
   field.onchange=()=>{const x=Number(field.value);if(!Number.isFinite(x)||x<0||x>1)return fxList();pause();record();doc.audioMix??=defaultAudioMix();if(group)doc.audioMix.buses[key]=x;else doc.audioMix[key]=x;refresh();fxList()};l.append(field);row.append(l);
  }buses.append(row);
 }
 if(!items.length){el.textContent='Belum ada efek audio. Tambahkan file lokal pada posisi playhead.';return}
 items.forEach((v,i)=>{const row=document.createElement('div');row.className='fx-row';const title=document.createElement('strong');title.textContent=v.label+' ('+v.duration.toFixed(2)+' dtk)';row.append(title);
  const l=document.createElement('label');l.textContent='Bus';const bus=document.createElement('select');for(const [id,name] of Object.entries(audioMixerStandard.buses))bus.add(new Option(name,id));bus.value=v.bus||'foley';bus.onchange=()=>{pause();record();v.bus=bus.value;refresh();fxList()};l.append(bus);row.append(l);
  for(const [k,lab,min,max,step] of [['offset','Mulai (detik)',0,3000,.01],['gain','Volume',0,1,.01],['pan','Pan L/R',-1,1,.05],['fadeIn','Fade masuk',0,Math.min(v.duration,5),.01],['fadeOut','Fade keluar',0,Math.min(v.duration,5),.01]]){const l=document.createElement('label');l.textContent=lab;const field=document.createElement('input');field.type='number';field.min=min;field.max=max;field.step=step;field.value=v[k]??0;field.onchange=()=>{const x=Number(field.value);if(!Number.isFinite(x)||x<min||x>max)return fxList();pause();record();v[k]=x;refresh();fxList()};l.append(field);row.append(l)}
  const b=document.createElement('button');b.type='button';b.textContent='Hapus';b.onclick=()=>{pause();record();doc.audioFx.splice(i,1);refresh();fxList()};row.append(b);el.append(row)
 })
}
function initFx(){
 $('fxOpen').onclick=()=>{pause();fxList();$('fxDialog').showModal()};$('fxImport').onclick=()=>$('fxInput').click();
 $('fxInput').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>2000000)return note('Efek maksimal 2 MB.');if((doc.audioFx||[]).length>=32)return note('Maksimal 32 efek.');const original=doc,offset=time;
  try{const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(f)});const ctx=new AudioContext();let duration;try{duration=(await ctx.decodeAudioData(await f.arrayBuffer())).duration}finally{await ctx.close()};if(doc!==original)return note('Proyek berubah saat membaca audio.');const v=checkFx([{label:f.name,data,duration,offset,gain:.5,bus:'foley',pan:0,fadeIn:Math.min(.02,duration),fadeOut:Math.min(.02,duration)}])[0];pause();record();(doc.audioFx??=[]).push(v);refresh();fxList()}catch(err){note(err.message||'Efek audio tidak dapat dibaca.')}
 }
}
function hasVoices(){return doc.clips.some(c=>!!c.voice)||(doc.audioFx||[]).length>0}
async function renderVoiceTrack(seconds){
 const sampleRate=48000,length=Math.ceil(seconds*sampleRate),channels=audioChannelCount(doc),advanced=channels===2,mix=doc.audioMix||defaultAudioMix(),windows=advanced?voiceWindows(doc):[],ctx=new OfflineAudioContext(channels,length,sampleRate)
 let offset=0
 for(const c of doc.clips){
  const v=c.voice
  if(v&&v.offset<c.duration){
   const buffer=await ctx.decodeAudioData(await (await fetch(v.data)).arrayBuffer())
   if(c.speaker!=='none')measureDialogue(v,buffer)
   const src=ctx.createBufferSource();src.buffer=buffer;
   if(advanced){const gain=ctx.createGain();gain.gain.value=mix.dialogueGain*mix.master;src.connect(gain);gain.connect(ctx.destination)}else src.connect(ctx.destination)
   src.start(offset+v.offset,0,Math.min(buffer.duration,c.duration-v.offset))
  }
  offset+=c.duration
 }
 for(const v of doc.audioFx||[]){
  if(v.offset>=seconds||v.gain===0)continue;
  const buffer=await ctx.decodeAudioData(await (await fetch(v.data)).arrayBuffer()),d=Math.min(buffer.duration,v.duration,seconds-v.offset);if(d<=0)continue;
  const src=ctx.createBufferSource(),gain=ctx.createGain();src.buffer=buffer;
  if(advanced){const pan=ctx.createStereoPanner();pan.pan.value=v.pan||0;gain.gain.setValueCurveAtTime(cueVolumeCurve(v,v.offset,d,mix,windows),v.offset,d);src.connect(pan);pan.connect(gain)}
  else {gain.gain.value=v.gain;src.connect(gain)}
  gain.connect(ctx.destination);src.start(v.offset,0,d);
 }
 const mixed=await ctx.startRendering();if(advanced||(doc.audioFx||[]).length){const pcm=Array.from({length:channels},(_,i)=>mixed.getChannelData(i));let peak=0;for(const ch of pcm)for(const x of ch)peak=Math.max(peak,Math.abs(x));if(peak>.96)for(const ch of pcm)for(let i=0;i<ch.length;i++)ch[i]*=.96/peak}return mixed
}
async function encodeVoiceTrack(mux,seconds){
 const channels=audioChannelCount(doc),cfg={codec:'mp4a.40.2',sampleRate:48000,numberOfChannels:channels,bitrate:channels===2?128000:96000}
 if(!window.AudioEncoder||!(await AudioEncoder.isConfigSupported(cfg)).supported)throw Error('Encoder AAC tidak tersedia di browser ini. Coba Chrome/Edge desktop.')
 let err,encoder=new AudioEncoder({output:(chunk,meta)=>{try{mux.addAudioChunk(chunk,meta)}catch(e){err=e}},error:e=>{err=e}})
 try{
   const b=await renderVoiceTrack(seconds),pcm=Array.from({length:channels},(_,i)=>b.getChannelData(i))
   encoder.configure(cfg)
   for(let i=0;i<b.length&&!abort;i+=1024){
    if(err)throw err
    const frames=Math.min(1024,b.length-i),packed=new Float32Array(frames*channels);for(let k=0;k<channels;k++)packed.set(pcm[k].subarray(i,i+frames),k*frames)
    const data=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:frames,numberOfChannels:channels,timestamp:Math.round(i/48000*1e6),data:packed})
    try{encoder.encode(data)}finally{data.close()}
    if(encoder.encodeQueueSize>16)await new Promise(r=>setTimeout(r,4))
   }
   await encoder.flush();if(err)throw err
 }finally{if(encoder.state!=='closed')encoder.close()}
}
