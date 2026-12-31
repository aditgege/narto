// Sandbox preview. Only Apply commits to the project and creates an undo entry.
;(()=>{
const dlg=$('studioKit'),screen=$('kitPreview'),presetKey='klenik404.variants.1'
const art={
  none:'M4 20 20 4 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
  round:'M10 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0m12 0a4 4 0 1 1-8 0 4 4 0 0 1 8 0m-12 0h4',
  sun:'M2 10h8v4q-4 7-8 0zm12 0h8v4q-4 7-8 0zm-4 1h4M2 10l3-4m17 4-3-4',
  star:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z',
  pack:'M5 21V9a7 6 0 0 1 14 0v12zm3-2v-6h8v6M10 8h4',
  scarf:'M5 4q7 3 14 0v6q-7 4-14 0zm6 8-2 8 5 1 1-10m-5 6 4 1',
  phones:'M3 16v-6a9 8 0 0 1 18 0v7M3 13h5v8H3zm13 0h5v8h-5z',
  fan:'M19 9a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-9 7v6h4v-6M12 9l-1-4m1 4 4 1m-4-1-2 3',
  jimat:'M6 5h12v16H6z M9 5V3h6v2 M12 9l3 4-3 4-3-4z',
  phone:'M6 2h12v20H6zm5 17h2M10 5h4',
  box:'M2 7l10-5 10 5v11l-10 5-10-5Zm0 0 10 5 10-5m-10 5v10m-5-18 10 5',
  wand:'M3 21 15 9M20 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0M4 6h6M7 3v6m9 8h6m-3-3v6',
  bottle:'M9 2h6v5l2 3v12H7V10l2-3zm0 4h6m-8 6h10M7 18h10'
}
let id,look,drafts,angle,now,play,anim,last,drag,pane='appearance'
let presets=[]
try{presets=JSON.parse(localStorage.getItem(presetKey)||'[]').filter(p=>Object.hasOwn(actors,p.id)&&typeof p.name==='string'&&checkRig(p.rig,p.id))}catch{presets=[]}
function render(){
  const c=defaultClip('idle',clip().duration)
  if(id==='mbah'&&['stand','rise','walk','run','jump','crouch'].includes(clip().mbah))c.mbah='stand'
  c.cam=id;c.bg=look.fx==='none'?'#ffe6bd':'#aab0d7';c.zoom=.827;c.angle=angle;c.rig[id]=look
  if(pane==='props'&&look.prop!=='none'&&$('kitDetail')?.checked){c.pov='detail';c.zoom=1}
  draw(screen,c,now)
  if(!play)return
  cancelAnimationFrame(anim)
  anim=requestAnimationFrame(next)
}
function next(stamp){
  if(!dlg.open||!play)return
  if(stamp-last<1000/24-2){anim=requestAnimationFrame(next);return}
  now=(now+Math.min(.18,(stamp-last)/1000))%clip().duration;last=stamp
  render()
}
function setPlay(state){
  play=state;last=performance.now();$('kitPlay').innerHTML=icon(play?'pause':'play')
  cancelAnimationFrame(anim);render()
}
function midpoint(){now=clip().duration*(look.enter+look.exit)/2}
const kitThumbs=new Map()
function changeTab(name){
  pane=name
  if(name==='props'){
    for(const button of $('propOptions').children){
      const key=button.dataset.value
      button.style.order=key==='none'?-2:Object.hasOwn(handKits[id],key)?-1:0
    }
    $('propHeading').textContent='Prop di tangan · pilihan '+actors[id]+' di baris pertama'
  }
  for(const b of $(name).querySelectorAll('[data-thumb]')){
    const key=id+':'+b.dataset.thumb+':'+b.dataset.value
    if(b.dataset.rendered===key)continue
    if(!kitThumbs.has(key)){
      const c=defaultClip(),pic=imageCanvas(140,106)
      c.cam=id;c.bg='#cce9df';c.zoom=.88;c.rig[id]={[b.dataset.thumb]:b.dataset.value}
      if(b.dataset.thumb==='hat'||b.dataset.thumb==='glasses'){c.lift=id==='mbah'?1.12:id==='ubi'?.62:1.23;c.zoom=1.32}
      draw(pic,c,1)
      kitThumbs.set(key,pic.toDataURL())
    }
    const img=new Image();img.src=kitThumbs.get(key);img.alt=''
    b.replaceChildren(img,lookLibrary[b.dataset.thumb][b.dataset.value]);b.dataset.rendered=key
  }
  $('effectCue').hidden=!['powers','symbols'].includes(name)
  document.querySelector('.kitRight').scrollTop=0
  for(const el of $('kitTabs').children){
    el.classList.toggle('active',el.dataset.pane===name)
    $(el.dataset.pane).hidden=el.dataset.pane!==name
  }
}
function library(){
  const list=$('libraryList');list.replaceChildren(new Option('Varian tersimpan…',''))
  presets.forEach((p,i)=>{if(p.id===id)list.add(new Option(p.name,String(i)))})
  list.disabled=list.length===1
}
function sync(){
  for(const b of $('bases').children)b.classList.toggle('active',b.dataset.base===id)
  for(const b of dlg.querySelectorAll('[data-field]'))b.classList.toggle('active',look[b.dataset.field]===b.dataset.value)
  for(const b of $('kitViews').children)b.classList.toggle('active',+b.dataset.deg===angle)
  if($('kitPropSize')){
    $('kitPropSize').value=look.propSize
    $('kitSizeReadout').textContent=look.propSize+'%'
    $('kitPropSize').style.setProperty('--value',100*(look.propSize-70)/65+'%')
  }
  $('kitModel').textContent=actors[id]
  $('inTime').textContent=(look.enter*clip().duration).toFixed(2)+' dtk'
  $('outTime').textContent=(look.exit*clip().duration).toFixed(2)+' dtk'
  $('cueIn').value=look.enter*100;$('cueOut').value=look.exit*100
  for(const k of ['shirt','skin','accent'])$('color-'+k).value=look[k]
  $('kitWhere').textContent='Klip '+(index+1)+' · '+clip().duration+' dtk'
  $('applyLook').textContent=cast[clip().cam].includes(id)?'Terapkan':'Tambah '+actors[id]
}
function choose(base){
  id=base;look=drafts[id];angle=0
  const bands={ubi:'Sandal',jaka:'Celana',mbah:'Ikat kepala'}
  $('tints').replaceChildren()
  for(const [key,label] of [['shirt','Baju'],['skin','Kulit'],['accent',bands[id]]]){
    const row=document.createElement('div');row.className='swatches'
    const colors=key==='skin'?['#fbc393','#cc7740','#955432','#6e3822','#80ddad','#9e84de']:['#fb6a32','#269780','#3776cf','#963ab2','#d73756','#222736']
    row.innerHTML='<span>'+label+'</span>'
    for(const color of new Set([baseColors[id][key],...colors])){
      const b=document.createElement('button');b.dataset.field=key;b.dataset.value=color;b.style.background=color;b.title=label+' '+color
      b.onclick=()=>{look[key]=color;sync();render()}
      row.append(b)
    }
    const input=document.createElement('input');input.type='color';input.id='color-'+key;input.title='Warna lain · '+label
    input.oninput=()=>{look[key]=input.value;sync();render()}
    row.append(input);$('tints').append(row)
  }
  $('saveRow').hidden=true;$('kitMsg').textContent='Varian menyimpan model dan atribut. Prop, manpu dan efek hanya untuk klip aktif.'
  library();midpoint();sync();changeTab(pane);render()
}
for(const [k,opts] of Object.entries(lookLibrary)){
  for(const [v,title] of Object.entries(opts)){
    const b=document.createElement('button');b.dataset.field=k;b.dataset.value=v
    if(k==='manpu'&&v!=='none'){
      const tile=imageCanvas(80,80),ctx=tile.getContext('2d');ctx.translate(40,40);ctx.scale(1.54,1.54);symbol(ctx,v)
      b.append(tile)
    }else if(k==='fx'&&v!=='none'){
      b.append(effectIcon(v))
    }else if(k==='tone'){
      const dot=document.createElement('i');dot.className='fxColor';dot.style.background=effectColors[v][0];b.append(dot)
    }else if(k==='aim'){
      b.innerHTML=icon(v==='auto'?'reset':v==='up'?'export':v)
    }else if(!art[v]||k==='hat'&&v!=='none'){
      b.classList.add('modelIcon')
      b.dataset.thumb=k
    }else b.innerHTML='<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+art[v]+'"/></svg>'
    b.append(title);$(k+'Options').append(b)
    b.onclick=()=>{look[k]=v;midpoint();sync();render()}
  }
}
if($('kitPropSize'))$('kitPropSize').oninput=e=>{look.propSize=+e.target.value;sync();render()}
if($('kitDetail'))$('kitDetail').onchange=render
for(const b of $('kitTabs').children)b.onclick=()=>{changeTab(b.dataset.pane);render()}
for(const b of $('kitViews').children)b.onclick=()=>{angle=+b.dataset.deg;sync();render()}
screen.onpointerdown=e=>{drag=[e.clientX,angle];screen.setPointerCapture(e.pointerId)}
screen.onpointermove=e=>{
  if(!screen.hasPointerCapture(e.pointerId))return
  angle=(drag[1]-(e.clientX-drag[0])*.55+540)%360-180;sync();render()
}
$('character').onclick=()=>{
  pause()
  drafts=Object.fromEntries(Object.keys(actors).map(k=>[k,lookValues(k,clip().rig[k])]))
  $('allClips').checked=false
  if(!$('bases').children.length)for(const k of Object.keys(actors)){
    const c=defaultClip();c.cam=k;c.bg=k==='ubi'?'#d9edc1':k==='mbah'?'#e2d5fc':'#ffdfbc';c.zoom=.9
    const pic=imageCanvas(200,144);draw(pic,c,.49)
    const b=document.createElement('button');b.dataset.base=k
    b.innerHTML='<img alt="" src="'+pic.toDataURL()+'">'+actors[k]
    b.onclick=()=>choose(k);$('bases').append(b)
  }
  dlg.showModal();play=false;choose(actor);changeTab('appearance');setPlay(true)
}
$('kitPlay').onclick=()=>setPlay(!play)
$('kitClose').onclick=()=>dlg.close()
dlg.onclose=()=>{cancelAnimationFrame(anim);play=false;preview()}
$('kitReset').onclick=()=>{drafts[id]=lookValues(id);choose(id)}
$('cueIn').oninput=()=>{look.enter=Math.min(+$('cueIn').value/100,look.exit-.01);midpoint();sync();render()}
$('cueOut').oninput=()=>{look.exit=Math.max(+$('cueOut').value/100,look.enter+.01);midpoint();sync();render()}
$('saveLook').onclick=()=>{$('saveRow').hidden=false;$('lookName').value=actors[id]+' '+(presets.length+1);$('lookName').select()}
$('writeLook').onclick=()=>{
  const name=$('lookName').value.trim()
  if(!name)return
  if(presets.some(p=>p.name===name&&p.id===id)){$('kitMsg').textContent='Nama sudah dipakai. Pilih nama lain.';return}
  const p={id,name,rig:Object.fromEntries(actorKeys.map(k=>[k,look[k]]))}
  try{
    localStorage.setItem(presetKey,JSON.stringify([...presets,p]));presets.push(p);library()
    $('libraryList').value=String(presets.length-1);$('saveRow').hidden=true;$('kitMsg').textContent='Varian tersimpan di browser ini.'
  }catch{$('kitMsg').textContent='Penyimpanan browser tidak tersedia. Simpan proyek ke JSON.'}
}
$('libraryList').onchange=e=>{if(e.target.value!==''){Object.assign(look,presets[+e.target.value].rig);sync();render()}}
$('applyLook').onclick=()=>{
  record()
  const current=clip()
  for(const c of $('allClips').checked?doc.clips:[current]){
    const r=c.rig[id]??={}
    for(const k of c===current?lookKeys:actorKeys)r[k]=look[k]
  }
  if(!cast[current.cam].includes(id)){
    const ids=[...cast[current.cam],id]
    current.cam=Object.keys(cast).find(k=>cast[k].length===ids.length&&ids.every(a=>cast[k].includes(a)))
    current.follow='none'
    if(current.travel==='chase')current.travel='still'
    current.angle=0;current.zoom=1
  }
  if(current.travel==='chase'&&!cast[current.cam].includes(current.follow))current.travel='still'
  if(look.manpu!=='none'||look.fx!=='none')time=start(index)+current.duration*(look.enter+look.exit)/2
  dlg.close();showActor(id);refresh()
}
})()
