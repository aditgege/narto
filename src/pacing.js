// JOJO MART production pacing v2. Read-only audit; existing projects are never
// trimmed or speed-changed automatically. Bounds are editorial review prompts.
const pacingStandard=Object.freeze({
 fps:24,hookSeconds:1.5,voiceLead:[.08,.17],voiceTail:[.13,.33],
 responseGap:[.15,.40],reaction:[.30,.70],intentionalHold:[.60,1.15],
 visualInsert:[.65,1.60],dialogueShot:[1.3,2.5],longShotReview:3.2,
 visualOnlyReview:2.4,walkUnits:3.75,runUnits:6.2,
 walkRange:[2.8,4.8],runRange:[4.7,7.8],roomUnitsPerMetre:3.3
});
function paceMedian(data){if(!data.length)return null;const a=[...data].sort((x,y)=>x-y),i=Math.floor(a.length/2);return a.length%2?a[i]:(a[i-1]+a[i])/2}
function paceRows(c){return [...Object.entries(c.rig||{}).map(([id,r])=>({id,r,action:id==='ubi'?c.move:c[id]})),...(c.extras||[]).map((a,i)=>({id:'guest'+i,r:a.rig||{},action:a.action}))]}
function paceDistance(r){
 if(typeof routeFor==='function')return routeFor(r).length;
 const a=[[r.x??0,r.z??0],...(r.via||[]),[r.endX??r.x??0,r.endZ??r.z??0]];
 return a.slice(1).reduce((sum,b,i)=>sum+Math.hypot(b[0]-a[i][0],b[1]-a[i][1]),0);
}
function paceClock(t){return Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0')}
function naturalRouteTiming(c,r,length,gait,{preserveTimeline=false}={}){
 const velocity=gait==='run'?pacingStandard.runUnits:pacingStandard.walkUnits;
 const lead=Math.max(0,(r.start??0)*c.duration),active=length/velocity;
 const protectedEnd=c.voice?c.voice.offset+c.voice.duration+.17:0;
 const request=Math.max(1,lead+active+.17,protectedEnd);
 // Match the actual clip time base, not a random half-second tail.
 const required=Math.ceil(request*24)/24;
 const duration=preserveTimeline?c.duration:Math.min(15,required);
 const usable=Math.max(0,duration-lead);
 const blocked=active>usable+1e-6||(!preserveTimeline&&required>15);
 const safeDuration=Math.max(.01,duration);
 const start=Math.max(0,Math.min(.99,lead/safeDuration)),end=Math.max(start+.01,Math.min(1,(lead+active)/safeDuration));
 return {duration,start,end,active,velocity,blocked,preserveTimeline,required,speed:active>0?length/Math.max(.001,Math.min(active,usable)):0};
}
function auditPacing(doc){
 let cursor=0,voiced=0,voiceTime=0,visualTime=0,tailTotal=0,bigTailCount=0,previousVoiceEnd=null;
 const clips=doc.clips||[],durations=[],tails=[],findings=[],perShot=[];
 const fx=doc.audioFx||[];
 const voiceFx=fx.filter(a=>/^(narrator|narasi|voice|monolog|kata hati)(\s|$)/i.test(a.label||'')&&!/foley|mix|score|sound design/i.test(a.label||''));
 const add=(shot,kind,message,severity='review')=>{const report={shot:shot.index+1,at:shot.at,kind,message,severity};findings.push(report);shot.issues.push(report)};
 for(let i=0;i<clips.length;i++){
  const c=clips[i],d=c.duration,voice=c.voice&&Number.isFinite(c.voice.duration)?c.voice:null;
  const at=cursor;cursor+=d;durations.push(d);
  const overlapsExternal=voiceFx.some(a=>(a.offset??0)<cursor&&(a.offset??0)+a.duration>at);
  const shot={index:i,at,duration:d,voice:!!voice,externalVoice:overlapsExternal,issues:[]};perShot.push(shot);
  if(voice){
   voiced++;voiceTime+=voice.duration;
   const lead=voice.offset||0,tail=d-lead-voice.duration;tails.push(tail);tailTotal+=Math.max(0,tail);
   shot.lead=lead;shot.tail=tail;shot.voiceDuration=voice.duration;
   if(tail>.60){bigTailCount++;add(shot,'voice-tail','Setelah dialog selesai masih '+tail.toFixed(2)+' dtk. Jika tanpa reveal/aksi, target .13–.33 dtk.','timing')}
   if(lead>.28)add(shot,'voice-lead','Dialog baru mulai setelah '+lead.toFixed(2)+' dtk. Pertimbangkan cut pada aksi atau mulai lebih dini.','timing')
   if(tail<-.04)add(shot,'voice-cut','Voice melewati akhir klip '+(-tail).toFixed(2)+' dtk; lindungi rekaman penuh.','timing');
   if(previousVoiceEnd!==null&&i>0&&clips[i-1].voice){
     const gap=at+lead-previousVoiceEnd;shot.replyGap=gap;
     if(gap>.55)add(shot,'reply-gap','Jeda antar giliran dialog '+gap.toFixed(2)+' dtk. Cek respons atau reaksi aktif.','timing');
   }
   previousVoiceEnd=at+lead+voice.duration;
  }else{
   visualTime+=d;previousVoiceEnd=null;
   if(d>pacingStandard.visualOnlyReview&&!overlapsExternal)add(shot,'visual-hold','Klip '+d.toFixed(2)+' dtk tanpa voice tertanam. Pastikan ada perubahan visual/SFX atau hold yang disengaja.');
  }
  if(d>pacingStandard.longShotReview&&(c.travel==='push'||c.travel==='back'||c.travel==='orbit'))add(shot,'camera-travel','Gerakan kamera '+d.toFixed(2)+' dtk. Pertimbangkan satu cut/insert saat informasi berubah.');
  for(const {id,r,action} of paceRows(c)){
   const length=paceDistance(r);if(length<.76)continue;
   const active=d*((r.end??1)-(r.start??0));if(active<=0)continue;
   const gait=action==='run'||r.gait==='run'?'run':'walk',speed=length/active,range=gait==='run'?pacingStandard.runRange:pacingStandard.walkRange;
   if(speed<range[0]||speed>range[1])add(shot,'route-speed',id+' '+gait+': '+speed.toFixed(2)+' unit/dtk; target '+range.join('–')+' tanpa mempercepat suara.','timing');
  }
 }
 return {duration:cursor,shotCount:clips.length,median:paceMedian(durations),shots3Plus:durations.filter(d=>d>=3).length,voiced,voiceTime,voiceTailMedian:paceMedian(tails),tailTotal,bigTailCount,visualTime,voiceFx:voiceFx.length,findings,perShot};
}
function installPacingUI(){
 const open=document.getElementById('pacingOpen');if(!open)return;
 const dlg=document.createElement('dialog');dlg.id='pacingDialog';dlg.style.width='min(850px,95vw)';
 dlg.innerHTML='<div class="shopHead"><div><h2>Pacing QC</h2><small>Standar JOJO MART v2 • audit saja, tidak mengubah proyek</small></div><button id="pacingClose" aria-label="Tutup">×</button></div><div id="pacingSummary"></div><div id="pacingFindings" style="max-height:55vh;overflow:auto"></div><p class="hint">Tidak ada voice tertanam ≠ diam. Foley, narasi mix, aksi, dan intentional hold perlu dinilai dari preview. Klik temuan untuk membuka klip.</p><div class="shopFoot"><button class="border" id="pacingCopy">Salin laporan</button><button class="accent" id="pacingDone">Selesai</button></div>';
 document.body.append(dlg);
 let report;
 function render(){
  report=auditPacing(doc);const s=document.getElementById('pacingSummary'),list=document.getElementById('pacingFindings');
  s.replaceChildren();
  const items=[['Durasi',report.duration.toFixed(1)+' dtk'],['Median shot',(report.median??0).toFixed(2)+' dtk'],['Shot ≥3 dtk',report.shots3Plus+'/'+report.shotCount],['Tail dialog >.60',report.bigTailCount+'/'+report.voiced],['Jeda setelah voice',report.tailTotal.toFixed(1)+' dtk']];
  const cards=document.createElement('div');cards.className='pacingSummaryCards';
  for(const [title,value] of items){const card=document.createElement('div'),small=document.createElement('span'),strong=document.createElement('strong');small.textContent=title;strong.textContent=value;card.append(small,strong);cards.append(card)}
  s.append(cards);
  list.replaceChildren();if(!report.findings.length){const p=document.createElement('p');p.textContent='Tidak ada flag numerik. Tetap tonton animatic sekali tanpa suara.';list.append(p)}
  for(const x of report.findings){
   const btn=document.createElement('button');btn.className='pacingFinding';btn.dataset.pacingShot=String(x.shot);const badge=document.createElement('b'),msg=document.createElement('span');badge.textContent='Shot '+x.shot+' • '+paceClock(x.at);msg.textContent=x.message;btn.append(badge,msg);
   btn.onclick=()=>{pause();index=x.shot-1;time=start(index)+.04;dlg.close();refresh()};list.append(btn)
  }
 }
 open.onclick=()=>{pause();render();dlg.showModal()};
 document.getElementById('pacingClose').onclick=document.getElementById('pacingDone').onclick=()=>dlg.close();
 document.getElementById('pacingCopy').onclick=async()=>{try{await navigator.clipboard.writeText(JSON.stringify(report,null,2));note('Laporan pacing disalin')}catch{note('Clipboard tidak tersedia')}};
 dlg.onclose=preview;
}
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',installPacingUI);
if(typeof module!=='undefined')module.exports={pacingStandard,auditPacing,naturalRouteTiming};
