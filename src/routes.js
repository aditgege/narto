// Plan on the rendered overhead view. Points are stored relative to cast marks.
const routeMap=$('routeMap'),pen=routeMap.getContext('2d')
const baseMap=imageCanvas(800,800)
let points=[],origin=[0,0],picked=-1
function routeData(){
  const [x,z]=points[0],[endX,endZ]=points.at(-1)
  return {x,z,endX,endZ,via:points.slice(1,-1)}
}
function screen(x,z){return [400+(x+origin[0])*16,400+(z+origin[1])*16]}
function routeDuration(c,r,length,gait){
  const needed=length/((gait==='run'?4.8:2.35)*((r.end??1)-(r.start??0)))
  return clamp(Math.max(c.voice?c.voice.offset+c.voice.duration:0,gait==='run'?1:c.duration,Math.ceil(needed*2)/2),1,15)
}
$('routeGait').onchange=paintRoute
if(document.getElementById('routeNatural'))document.getElementById('routeNatural').onchange=paintRoute
function paintRoute(){
  const path=routeFor(routeData())
  pen.drawImage(baseMap,0,0)
  pen.fillStyle='#161d2959';pen.fillRect(0,0,800,800)
  pen.strokeStyle='#ffffff33';pen.lineWidth=1
  for(let i=0;i<800;i+=80){pen.beginPath();pen.moveTo(i,0);pen.lineTo(i,800);pen.moveTo(0,i);pen.lineTo(800,i);pen.stroke()}
  pen.lineJoin='round'
  pen.beginPath()
  for(let i=0;i<=200;i++){
    const v=path.at(path.length*i/200);pen.lineTo(...screen(v.x,v.z))
  }
  pen.lineWidth=13;pen.strokeStyle='#153a26';pen.stroke()
  pen.lineWidth=7;pen.strokeStyle='#c0fc65';pen.stroke()
  pen.font='bold 21px Arial';pen.textAlign='center';pen.textBaseline='middle'
  points.forEach(([x,z],i)=>{
    const [a,b]=screen(x,z)
    pen.fillStyle=i===0?'#fff':i===points.length-1?'#c0fc65':'#ffcc71'
    pen.strokeStyle='#142b2c';pen.lineWidth=5
    pen.beginPath();pen.arc(a,b,19,0,2*Math.PI);pen.fill();pen.stroke()
    pen.fillStyle='#142b2c';pen.fillText(String(i+1),a,b+1)
  })
  const r=clip().rig[actor]||{},gait=$('routeGait').value
  const natural=$('routeNatural')?.checked&&typeof naturalRouteTiming==='function'
  const fit=natural?naturalRouteTiming(clip(),r,path.length,gait,{preserveTimeline:!!doc.audioFx?.length}):null
  const duration=fit?.duration??routeDuration(clip(),r,path.length,gait)
  const speed=fit?.speed??path.length/(duration*((r.end??1)-(r.start??0)))
  $('routeStats').textContent=points.length+' titik | '+path.length.toFixed(1)+' unit | '+speed.toFixed(2)+' unit/dtk | '+duration.toFixed(2)+' dtk'+(fit?' | Langkah aktif '+fit.active.toFixed(2)+' dtk'+(fit.preserveTimeline?' (timeline audio dikunci)':'')+(fit.blocked?' | Jalur terlalu panjang: pecah klip atau sesuaikan durasi terlebih dahulu.':''):(speed>(gait==='run'?6:3.3)?' | Coba durasi lebih panjang':''))
  $('usePath').disabled=points.length<2||path.length<.075||!!fit?.blocked
  $('revertPoint').disabled=points.length<=1
}
$('routeBtn').onclick=()=>{
  pause()
  const c=clip(),r=c.rig[actor]||{}
  $('routeGait').value=c[channel(actor)]==='run'||r.gait==='run'?'run':'walk'
  const layout=cast[c.cam].includes(actor)?c.cam:actor
  stage.pose({...c,cam:layout,set:c.set==='customworld'?'customworld':'village',rig:{}},0,ratio())
  const base=stage.roots[actor].position
  origin=[base.x,base.z]
  points=[[r.x||0,r.z||0],...(r.via||[]).map(pt=>[...pt])]
  if(r.endX!==undefined||r.endZ!==undefined)points.push([r.endX??r.x??0,r.endZ??r.z??0])
  sizeRender(800,800);stage.overhead(25,c.set==='customworld')
  baseMap.getContext('2d').drawImage(off,0,0)
  $('routeTitle').textContent='Jalur 3D · '+actors[actor];paintRoute();$('routeDlg').showModal()
}
function coords(e){
  const box=routeMap.getBoundingClientRect()
  return [(e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height].map((n,i)=>clamp(Math.round((50*n-25-origin[i])*10)/10,-20,20))
}
routeMap.onpointerdown=e=>{
  const pt=coords(e)
  picked=points.findIndex(([x,z])=>Math.hypot(x-pt[0],z-pt[1])<1.31)
  if(picked===-1){
    if(points.length>=14)return
    picked=points.length;points.push(pt)
  }
  routeMap.setPointerCapture(e.pointerId);paintRoute()
}
routeMap.onpointermove=e=>{
  if(picked<0||!routeMap.hasPointerCapture(e.pointerId))return
  points[picked]=coords(e);paintRoute()
}
routeMap.onlostpointercapture=()=>{picked=-1}
$('revertPoint').onclick=()=>{if(points.length>1)points.pop();paintRoute()}
$('clearPath').onclick=()=>{points=[points[0]];paintRoute()}
$('usePath').onclick=()=>{
  record()
  const c=clip(),r=c.rig[actor]={...c.rig[actor],...routeData()}
  delete r.yaw
  const gait=$('routeGait').value
  if(['idle','stand','walk','run','sit','sitDown','rise'].includes(c[channel(actor)]))c[channel(actor)]=gait
  r.gait=gait
  if(actor==='mbah')r.stance='stand'
  if(!cast[c.cam].includes(actor))c.cam=actor
  c.follow=actor;if(c.set!=='customworld')c.set='village'
  if($('routeNatural')?.checked&&typeof naturalRouteTiming==='function'){
    const fit=naturalRouteTiming(c,r,routeFor(r).length,gait,{preserveTimeline:!!doc.audioFx?.length})
    if(!fit.blocked){c.duration=fit.duration;r.start=fit.start;r.end=fit.end}
  }else c.duration=routeDuration(c,r,routeFor(r).length,gait)
  if(c.captionCues?.some(x=>x.end>c.duration))delete c.captionCues
  time=start(index)+c.duration*.35
  $('routeDlg').close()
  refresh();tab('view')
}
$('routeDlg').onclose=preview

