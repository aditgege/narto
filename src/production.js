// JOJO MART Production Tools v1. Original code using the existing renderer,
// dialogue envelope and scene rig. No external packages or audio calls.
const productionStandard=Object.freeze({qcFps:4,storyboardSamples:[.10,.50,.90],maxPreviewSamples:60,thumbWidth:180,frameFps:24});
function checkCaptionCues(raw,duration){
 if(!Array.isArray(raw)||raw.length>40)throw Error('Caption cue harus array, maksimal 40.');
 let end=0;return raw.map(a=>{
   if(!a||typeof a!=='object'||Object.keys(a).some(k=>!['start','end','text'].includes(k))||typeof a.text!=='string'||!a.text.trim()||a.text.length>100||!Number.isFinite(a.start)||!Number.isFinite(a.end)||a.start<0||a.start<end-1e-5||a.end<=a.start||a.end>duration+.001)throw Error('Caption cue tidak valid atau bertumpuk.');
   end=a.end;return {start:a.start,end:a.end,text:a.text.trim()};
 });
}
function captionAt(c,t){
 if(!c.captions)return '';
 return c.captionCues?.length?(c.captionCues.find(x=>t>=x.start&&t<x.end)?.text||''):(t/c.duration>.025&&t/c.duration<.98?c.text.trim():'');
}
function wordWeights(text){
 const words=text.trim().split(/\s+/).filter(Boolean);
 return words.map(word=>{
   const clean=word.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
   const groups=(clean.match(/[aeiou]+/gi)||[]).length;
   const weight=Math.max(.72,groups||Math.ceil(clean.length/3))+.12*Math.max(0,clean.length-6);
   return {word,weight};
 });
}
// The existing speech envelope has a monotone energy-weighted clock. Map
// text weights onto that clock. Unlike forced alignment this is only an
// estimate; long vowels, pauses and inaccurate transcripts require review.
function alignWordEstimate(text,track,voice,clipDuration){
 const weights=wordWeights(text),cap=Math.min(voice.duration,clipDuration-voice.offset);
 if(!weights.length||cap<=0||!track?.level?.length)return {status:'unavailable',words:[],phrases:[],pauses:[]};
 const rate=track.rate,count=Math.min(track.level.length,Math.ceil(cap*rate));
 const threshold=.055,on=[];
 for(let i=0;i<count;i++)if(track.level[i]>=threshold)on.push(i);
 if(!on.length)return {status:'unavailable',words:[],phrases:[],pauses:[]};
 const first=on[0],last=on.at(-1),lead=first/rate,tail=Math.max(0,cap-(last+1)/rate);
 const pauses=[];
 for(let i=first+1;i<last;){if(track.level[i]>=threshold){i++;continue}let j=i+1;while(j<last&&track.level[j]<threshold)j++;
  if((j-i)/rate>=.12)pauses.push({start:voice.offset+i/rate,end:voice.offset+j/rate});i=j;}
 const cumulative=new Float64Array(count+1);
 for(let i=0;i<count;i++)cumulative[i+1]=cumulative[i]+(track.level[i]>=threshold?.62+.38*track.level[i]:0);
 const total=cumulative[count],sum=weights.reduce((n,w)=>n+w.weight,0),words=[];
 const locate=f=>{
   const wanted=f*total;
   let lo=first,hi=last;
   while(lo<hi){const mid=(lo+hi)>>1;if(cumulative[mid+1]<wanted)lo=mid+1;else hi=mid}
   return lo;
 };
 let wsum=0;
 for(let i=0;i<weights.length;i++){
   const {word,weight}=weights[i],a=i===0?first:locate(wsum/sum);
   wsum+=weight;const b=i===weights.length-1?last:locate(wsum/sum);
   let start=voice.offset+a/rate,end=voice.offset+(b+1)/rate;
   if(words.length)start=Math.max(start,words.at(-1).end);
   start=Math.min(voice.offset+cap,start);
   end=Math.min(voice.offset+cap,Math.max(start+.01,end));
   if(end>start)words.push({word,start:+start.toFixed(3),end:+end.toFixed(3),confidence:'estimated'});
 }
 // Snap plausible textual boundaries to long actual energy gaps; do not
 // label them exact, and never change the underlying audio.
 for(const gap of pauses){
   let best=-1,dist=Infinity;
   for(let j=0;j<words.length-1;j++){
     const a=words[j],b=words[j+1];
     const near=Math.min(Math.abs(a.end-gap.start),Math.abs(b.start-gap.end),Math.abs(a.end-(gap.start+gap.end)/2));
     if(a.start+.04<gap.start&&gap.end+.04<b.end&&near<dist){best=j;dist=near}
   }
   if(best>=0&&dist<.30){words[best].end=+gap.start.toFixed(3);words[best+1].start=+gap.end.toFixed(3)}
 }
 const groups=[];let group=[];
 const push=()=>{if(group.length){groups.push({start:group[0].start,end:group.at(-1).end,text:group.map(w=>w.word).join(' ')});group=[]}};
 for(const w of words){
   if(group.length&&(group.length>=4||group.map(x=>x.word).join(' ').length+w.word.length>31||w.start-group.at(-1).end>.15))push();
   group.push(w);if(/[.!?…,:;]["']?$/.test(w.word))push();
 }
 push();
 const phrases=groups.filter(g=>g.end>g.start).map((g,i)=>({...g,end:Math.min(voice.offset+cap,Math.max(g.end,Math.min(g.start+.36,groups[i+1]?.start??voice.offset+cap)))}));
 return {status:'estimated-from-audio',method:'energy-weighted estimate, not recognized words; manually verify key words',lead,tail,words,phrases,pauses};
}
async function productionWordTiming(c){
 if(!c.text?.trim()||!c.voice?.data)return {status:'needs-recording-and-transcript',words:[],phrases:[],pauses:[]};
 let track=await speechTracks.get(c.voice);
 if(!track?.level){
   const ctx=new OfflineAudioContext(1,1,48000);
   const bytes=await (await fetch(c.voice.data)).arrayBuffer();
   track=measureDialogue(c.voice,await ctx.decodeAudioData(bytes));
 }
 return alignWordEstimate(c.text,track,c.voice,c.duration);
}
function frameSamples(duration,dense=false,sampleFps=productionStandard.qcFps){
 if(dense&&sampleFps===24)return Array.from({length:Math.min(360,Math.max(1,Math.ceil(duration*24)))},(_,i)=>Math.min(duration-.001,i/24));
 const max=productionStandard.maxPreviewSamples;
 if(!dense)return productionStandard.storyboardSamples.map(p=>Math.min(duration-.001,p*duration));
 const count=Math.max(3,Math.min(max,Math.ceil(duration*productionStandard.qcFps)+1));
 return Array.from({length:count},(_,i)=>Math.max(0,Math.min(duration-.001,(duration*i)/(count-1))));
}
const qcYield=()=>new Promise(resolve=>setTimeout(resolve,0));
function reduceFlags(entries){
 const found=new Map();
 for(const f of entries){
   const key=[f.code,f.actor].join('|'),old=found.get(key);
   if(old){old.count++;old.last=f.time}else found.set(key,{...f,count:1,last:f.time});
 }
 return [...found.values()];
}
function imageMotion(a,b){
 if(!a||!b||a.length!==b.length)return 1;
 let d=0;for(let i=0;i<a.length;i+=4)d+=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);
 return d/(a.length/4*3*255);
}
// Native scene snapshots only. Three storyboard frames per shot. Dense scan
// uses 4fps (not every rendered frame); mark intentional exceptions manually.
async function scanProduction(project,{dense=false,sampleFps=productionStandard.qcFps,only=null,onShot=()=>{},cancel=()=>false}={}){
 const [aw,ah]=project.aspect.split(':').map(Number),w=productionStandard.thumbWidth,h=Math.round(w*ah/aw),cv=imageCanvas(w,h),sm=imageCanvas(48,48);
 const story=[],out=[];let at=0;
 for(let i=0;i<project.clips.length;i++){
   const c=project.clips[i],offset=at;at+=c.duration;
   if(only!==null&&i!==only)continue;
   if(cancel())break;
   if(c.voice)try{await productionWordTiming(c)}catch{}
   const positions=frameSamples(c.duration,dense,sampleFps),panels=[],flags=[],snapshots=[],shownIssue=new Set();
   const chosen=new Set([0,Math.floor(positions.length/2),positions.length-1]);
   let previous=null,changed=0,count=0;
   for(let j=0;j<positions.length;j++){
     if(cancel())break;
     const t=positions[j];draw(cv,c,t);
     const qc=stage.qcSnapshot(c,t);snapshots.push(qc);
     for(const f of qc.flags)flags.push({...f,time:offset+t,local:t});
     const issueKeys=qc.flags.map(f=>f.code+"|"+f.actor);const novel=issueKeys.some(k=>!shownIssue.has(k));issueKeys.forEach(k=>shownIssue.add(k));
     if(chosen.has(j)||!dense||sampleFps===4||novel){
       const image=cv.toDataURL('image/jpeg',.80);
       panels.push({time:offset+t,local:t,image,flags:qc.flags.length});
     }
     const sx=sm.getContext('2d',{willReadFrequently:true});sx.drawImage(cv,0,0,48,48);const pix=sx.getImageData(0,0,48,48).data;
     if(previous){changed+=imageMotion(previous,pix);count++}previous=pix;
     if(j%6===5)await qcYield();
   }
   if(count&&c.duration>2.2&&changed/count<.0024)flags.push({code:'near-static',actor:'scene',message:'Sampel gambar hampir tidak berubah. Periksa apakah diam ini disengaja.',severity:'review',time:offset,local:0});
   const shot={index:i+1,start:offset,duration:c.duration,pov:c.pov||'normal',speaker:c.speaker,text:c.text||'',sampleCount:snapshots.length,flags:reduceFlags(flags),snapshots};
   out.push(shot);story.push({...shot,panels});onShot(story.at(-1));await qcYield();
 }
 return {projectName:project.name,mode:dense?(sampleFps===24?'frame-by-frame 24fps clip-local':'sampled 4fps'):'three storyboard frames',aspect:project.aspect,shotCount:project.clips.length,reviewedShots:out.length,flags:out.reduce((sum,s)=>sum+s.flags.length,0),shots:out,storyboard:story,limited:true};
}
async function makeProductionSheet(report,page=0){
 const shots=report.storyboard.slice(page*4,page*4+4),canvas=imageCanvas(1030,1350),ctx=canvas.getContext('2d');
 ctx.fillStyle='#18292e';ctx.fillRect(0,0,1030,1350);
 ctx.fillStyle='#f7e7ca';ctx.font='bold 31px Arial';ctx.fillText(report.projectName.slice(0,46),22,42);
 ctx.font='17px Arial';ctx.fillStyle='#b7d1ce';ctx.fillText('NATIVE STORYBOARD / page '+(page+1)+' / '+report.mode,22,70);
 for(const [i,shot] of shots.entries()){
   const y=96+i*307;
   ctx.fillStyle='#243c41';ctx.fillRect(16,y,998,294);
   ctx.fillStyle='#f8e9d1';ctx.font='bold 20px Arial';ctx.fillText('SHOT '+shot.index+'  |  '+shot.start.toFixed(2)+'s  |  '+shot.duration.toFixed(2)+'s',27,y+28);
   const selected=shot.panels.length<=3?shot.panels:[shot.panels[0],shot.panels[Math.floor(shot.panels.length/2)],shot.panels.at(-1)];
   for(const [j,p] of selected.entries()){
     const im=new Image();im.src=p.image;await im.decode();
     ctx.drawImage(im,28+j*214,y+40,138,245);
     ctx.font='13px Arial';ctx.fillStyle='#e8f3e9';ctx.fillText('+'+p.local.toFixed(2)+'s',171+j*214,y+57);
     if(p.flags){ctx.fillStyle='#ffcf82';ctx.fillText(p.flags+' flag',171+j*214,y+76)}
   }
   ctx.fillStyle='#b7d1ce';ctx.font='17px Arial';let lines=[shot.pov+' / '+shot.speaker,shot.flags.length+' jenis flag'];
   const text=shot.text||'(tanpa dialog)';for(let i=0;i<text.length;i+=32)lines.push(text.slice(i,i+32));
   for(const [j,line] of lines.slice(0,9).entries())ctx.fillText(line,677,y+55+j*24,319);
 }
 return canvas;
}
function installProductionTools(){
 const open=document.getElementById('productionOpen');if(!open)return;
 const dlg=document.createElement('dialog');dlg.id='productionDialog';dlg.className='productionDialog';
 dlg.innerHTML='<div class="shopHead"><div><h2>Production QC</h2><small>Storyboard nyata • timing • visual review</small></div><button id="prodClose" aria-label="Tutup">×</button></div><div class="prodToolbar"><button id="prodScan" class="accent">Scan 3 frame/shot</button><button id="prodDetail">Detail klip (4 fps)</button><button id="prodFrames">Per frame (24 fps)</button><button id="prodWords">Timing kata klip</button><button id="prodCancel" hidden>Stop</button></div><p id="prodStatus" class="hint">Audit tidak mengubah klip. Klik gambar untuk menuju shot.</p><div id="prodBoard"></div><div id="prodTiming" hidden></div><div class="shopFoot"><button id="prodSaveReport" class="border" disabled>Laporan JSON</button><button id="prodSheetPrev" disabled>◀</button><button id="prodSheet" disabled>Storyboard PNG</button><button id="prodSheetNext" disabled>▶</button><button id="prodDone" class="accent">Selesai</button></div>';
 document.body.append(dlg);
 const get=id=>document.getElementById(id),board=get('prodBoard'),status=get('prodStatus'),timing=get('prodTiming');
 let report=null,stop=false,running=false,pg=0,wordReport=null,wordClip=null,wordIndex=0;
 function jump(i,t){pause();index=i;time=start(index)+t;dlg.close();refresh()}
 function showShot(shot){
  const row=document.createElement('section');row.className='prodShot';
  const header=document.createElement('div');header.className='prodShotHead';header.textContent='SHOT '+shot.index+' · '+shot.start.toFixed(2)+'s · '+shot.duration.toFixed(2)+'s · '+shot.pov;row.append(header);
  if(shot.text){const p=document.createElement('p');p.textContent=shot.text;row.append(p)}
  const thumbs=document.createElement('div');thumbs.className='prodThumbs';
  for(const panel of shot.panels){const btn=document.createElement('button');btn.className='prodFrame';btn.title='Buka klip '+shot.index+' pada '+panel.local.toFixed(2)+' detik';const img=new Image();img.src=panel.image;img.alt=btn.title;const label=document.createElement('small');label.textContent='+'+panel.local.toFixed(2)+'s'+(panel.flags?' · '+panel.flags+' flag':'');btn.append(img,label);btn.onclick=()=>jump(shot.index-1,panel.local);thumbs.append(btn)}
  row.append(thumbs);
  for(const f of shot.flags){const p=document.createElement('button');p.className='prodFlag';p.textContent=f.code+' / '+f.actor+' ('+f.count+' sampel): '+f.message;p.onclick=()=>jump(shot.index-1,f.local);row.append(p)}
  if(!shot.flags.length){const p=document.createElement('small');p.textContent='Tidak ada flag terukur; tetap review ketiga frame.';row.append(p)}
  board.append(row);
 }
 function buttons(){for(const id of ['prodScan','prodDetail','prodFrames','prodWords'])get(id).disabled=running;get('prodCancel').hidden=!running;get('prodSaveReport').disabled=!report;get('prodSheet').disabled=!report?.storyboard?.length;get('prodSheetPrev').disabled=pg<=0;get('prodSheetNext').disabled=!report||pg+1>=Math.ceil(report.storyboard.length/4);get('prodSheet').textContent='Storyboard PNG '+(pg+1)+'/'+Math.max(1,Math.ceil((report?.storyboard?.length||0)/4));}
 async function scan(mode){
  if(running)return;running=true;stop=false;report=null;pg=0;board.replaceChildren();timing.hidden=true;board.hidden=false;
  pause();buttons();status.textContent='Memindai frame native — temuan adalah saran review, bukan sertifikasi.';
  try{
   const active=doc,only=mode==='all'?null:index;
   report=await scanProduction(active,{dense:mode!=='all',sampleFps:mode==='frames'?24:4,only,cancel:()=>stop||!dlg.open||active!==doc,onShot:shot=>{showShot(shot);status.textContent='Shot '+shot.index+' / '+active.clips.length+' • memindai…'}});
   status.textContent=(stop?'Dihentikan. ':'')+report.reviewedShots+' shot, '+report.flags+' jenis flag. Mode '+report.mode+'. Tidak ada perubahan proyek.';
  }catch(e){status.textContent='QC terhenti: '+e.message}
  finally{running=false;buttons();if(!dlg.open)preview()}
 }
 function showWords(result){
   timing.replaceChildren();timing.hidden=false;board.hidden=true;
   const info=document.createElement('p');info.textContent=result.status==='estimated-from-audio'?'Perkiraan dari amplitudo rekaman asli, bukan transkripsi otomatis. Validasi kata penting dengan telinga.':'Butuh teks yang cocok dengan rekaman asli; tidak ada suara baru dibuat.';timing.append(info);
   if(!result.words.length)return;
   const summary=document.createElement('div');summary.className='prodWordSummary';summary.textContent='Awal suara '+result.lead.toFixed(2)+'s · ekor rekaman '+result.tail.toFixed(2)+'s · '+result.pauses.length+' jeda internal';timing.append(summary);
   const table=document.createElement('div');table.className='prodWords';
   for(const w of result.words){const b=document.createElement('button');b.textContent=w.word+'  '+w.start.toFixed(2)+'–'+w.end.toFixed(2)+'s';b.onclick=()=>jump(wordIndex,w.start);table.append(b)}
   timing.append(table);
   const phraseHead=document.createElement('h3');phraseHead.textContent='Caption frasa (preview perkiraan)';timing.append(phraseHead);
   for(const phrase of result.phrases){const p=document.createElement('p');p.textContent=phrase.start.toFixed(2)+'–'+phrase.end.toFixed(2)+'s  '+phrase.text;timing.append(p)}
   const apply=document.createElement('button');apply.className='accent';apply.textContent='Terapkan caption frasa ke klip ini';apply.id='prodApplyCaptions';
   apply.onclick=()=>{if(doc.clips[wordIndex]!==wordClip)return note('Klip berubah; hitung ulang.');pause();record();wordClip.captionCues=checkCaptionCues(result.phrases,wordClip.duration);wordClip.captions=true;dlg.close();refresh()};
   const copy=document.createElement('button');copy.className='border';copy.textContent='Unduh Word Timing JSON';copy.onclick=()=>download(new Blob([JSON.stringify(result,null,2)],{type:'application/json'}),'-shot-'+(wordIndex+1)+'-word-timing.json');
   timing.append(apply,copy);
 }
 get('prodWords').onclick=async()=>{if(running)return;running=true;buttons();wordIndex=index;wordClip=clip();status.textContent='Membaca envelope audio lokal…';
  try{wordReport=await productionWordTiming(wordClip);showWords(wordReport);status.textContent='Timing shot '+(wordIndex+1)+' · '+wordReport.status+' · tidak membuat audio baru.'}
  catch(e){status.textContent='Timing gagal: '+e.message}finally{running=false;buttons()}};
 open.onclick=()=>{pause();stop=false;board.replaceChildren();timing.hidden=true;board.hidden=false;report=null;pg=0;buttons();status.textContent='Pilih scan storyboard, detail klip, atau timing kata.';dlg.showModal()};
 get('prodScan').onclick=()=>scan('all');get('prodDetail').onclick=()=>scan('detail');get('prodFrames').onclick=()=>scan('frames');get('prodCancel').onclick=()=>{stop=true};
 get('prodDone').onclick=get('prodClose').onclick=()=>{stop=true;dlg.close()};dlg.onclose=()=>{stop=true;if(!running)preview()};
 get('prodSaveReport').onclick=()=>{if(!report)return;const {storyboard,...data}=report;download(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),'-production-qc.json')};
 get('prodSheetPrev').onclick=()=>{pg=Math.max(0,pg-1);buttons()};get('prodSheetNext').onclick=()=>{pg=Math.min(Math.ceil(report.storyboard.length/4)-1,pg+1);buttons()};
 get('prodSheet').onclick=async()=>{if(!report)return;const cv=await makeProductionSheet(report,pg);cv.toBlob(blob=>download(blob,'-storyboard-'+(pg+1)+'.png'))};
 buttons();
}
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',installProductionTools);
if(typeof module!=='undefined')module.exports={checkCaptionCues,captionAt,wordWeights,alignWordEstimate,frameSamples,reduceFlags,productionStandard};
