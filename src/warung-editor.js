function keeperChoices(picker,withDefault=false){
  if(!withDefault)picker.replaceChildren()
    const designs={}
    const seen=new Set()
    function add(list,name){
      const group=document.createElement('optgroup');group.label=name
      for(const raw of list){
        try{
          const d=checkExtras([raw])[0]
          const rig=Object.fromEntries(Object.entries(d.rig).filter(([k])=>actorKeys.includes(k)||k==='eyes'))
          const id='d'+Object.keys(designs).length
          const keep={...d,rig,action:'idle'},signature=JSON.stringify(keep)
          if(seen.has(signature))continue
          seen.add(signature);designs[id]=keep;group.append(new Option(d.name,id))
        }catch{}
      }
      if(group.childElementCount)picker.append(group)
    }
    add(Object.keys(shopStyles).map(stylePreset),'Penjaga Jojo Mart')
    add(doc.clips.flatMap(c=>c.extras),'Proyek ini')
    try{add(JSON.parse(localStorage.getItem('klenik404.designs.1')||'[]'),'Desain saya')}catch{}
    add(Object.keys(stylesPack).map(stylePreset),'Generator')
  return designs
}
// Keep the original project slot and both existing character libraries intact.
;(()=>{
  const dlg=document.createElement('dialog')
  dlg.id='shopDialog'
  dlg.innerHTML=`
    <div class="shopHead"><div><h2>Jojo <b>Mart</b></h2><small id="shopIntro"></small></div><button id="shopClose" aria-label="Tutup">✕</button></div>
    <div id="shopViews"></div>
    <div class="shopFields"><label>Suasana<select id="shopShift"></select></label><label>Penjaga<select id="shopKeeper"></select></label><label id="shopPortalField" hidden>Tujuan portal<select id="shopPortal"></select></label></div>
    <div class="shopHint" id="shopNote"></div>
    <div class="shopFoot"><button class="border" id="shopBlank">Studio kosong</button><button class="border" id="shopOld">Salin draf lama</button>
    <button class="border" id="shopSample">Contoh 4 klip</button><button class="accent" id="shopInsert"></button></div>`
  document.body.append(dlg)
  let shot,newDoc,designs,old
  for(const [value,name] of Object.entries(shiftNames))$('shopShift').add(new Option(name,value))
  for(const d of portalDestinations)$('shopPortal').add(new Option(d.label,d.id))
  $('shopPortal').value='orbit'
  const buttons=new Map()
  for(const [id,name] of Object.entries(shopShots)){
    const b=document.createElement('button')
    b.dataset.shot=id
    const cv=imageCanvas(198,352)
    b.append(cv,name)
    b.onclick=()=>{shot=id;sync()}
    $('shopViews').append(b);buttons.set(id,b)
  }
  function compose(id){
    const c={...defaultClip(),...warungClip(id,$('shopShift').value,$('shopPortal').value)}
    const keeper=designs[$('shopKeeper').value]
    if(keeper&&c.extras.length&&id!=='bakso'){
      const {x,z,yaw}=c.extras[0].rig
      c.extras[0]={...structuredClone(keeper),action:c.extras[0].action,rig:{...keeper.rig,x,z,yaw}}
    }
    return c
  }
  function sync(){
    for(const [id,b] of buttons)b.classList.toggle('active',id===shot)
    $('shopKeeper').disabled=shot==='gaib'||shot==='bakso'
    $('shopPortalField').hidden=shot!=='portal'
    $('shopNote').textContent=(shot==='gaib'?'Ubi di depan etalase. ':'Klik nama penjaga di panel kiri untuk mengedit desainnya. ')+
      (newDoc?'Proyek baru memakai format 9:16.':'Klip baru akan disisipkan sesudah klip '+(index+1)+'.')
  }
  function paint(){
    const aspect=newDoc?9/16:ratio()
    for(const [id,b] of buttons){
      const cv=b.firstChild
      cv.height=Math.round(198/aspect)
      draw(cv,compose(id),1.36)
    }
    sync()
  }
  function open(fresh){
    pause();newDoc=fresh;shot='depan'
    $('shopShift').value='warungMalam';$('shopPortal').value='orbit'
    $('shopIntro').textContent=fresh?'Proyek baru · Pilih tampilan awal':'Tambah klip · Pilih tampilan dan pemeran'
    $('shopInsert').textContent=fresh?'Mulai proyek':'Sisipkan klip'
    $('shopBlank').hidden=$('shopSample').hidden=!fresh
    old=null
    try{old=JSON.parse(localStorage.getItem('klenik404.3'))}catch{}
    $('shopOld').hidden=!fresh||!old
    $('shopOld').title=old?.name||''
    const picker=$('shopKeeper')
    picker.replaceChildren(new Option('Sesuai tampilan',''))
    designs=keeperChoices(picker,true)
    dlg.showModal();paint()
  }
  function replace(data){
    let next
    try{next=validate(data)}catch(e){$('shopNote').textContent=e.message;return}
    if(!confirm('Ganti proyek aktif? Simpan JSON lebih dulu jika kamu ingin menyimpan salinan.'))return
    record();doc=next;index=0;time=clip().duration*.45;dlg.close();refresh()
  }
  $('shopShift').onchange=paint
  $('shopKeeper').onchange=paint
  $('shopPortal').onchange=paint
  $('shopClose').onclick=()=>dlg.close()
  dlg.onclose=preview
  $('shopBlank').onclick=()=>replace({name:'Proyek baru',aspect:'9:16',clips:[defaultClip()]})
  $('shopSample').onclick=()=>replace(warungProject())
  $('shopOld').onclick=()=>replace(old)
  $('shopInsert').onclick=()=>{
    const c=validate([compose(shot)]).clips[0]
    if(newDoc)return replace({name:'Jojo Mart',aspect:'9:16',clips:[c]})
    if(doc.clips.length>=200){$('shopNote').textContent='Maksimal 200 klip.';return}
    record();doc.clips.splice(++index,0,c);time=start(index)+1.37;dlg.close();refresh()
  }
  $('shopOpen').onclick=()=>open(false)
  $('newProject').onclick=()=>open(true)
})()
// A checkout is a self-contained clip or five editable, continuous beats.
;(()=>{
  const dlg=document.createElement('dialog')
  dlg.id='saleDialog'
  dlg.innerHTML=`
  <div class="shopHead"><div><h2>Aktivitas kasir</h2><small>Jojo Mart · Pratinjau transaksi</small></div><button id="saleClose" aria-label="Tutup">✕</button></div>
  <div class="saleGrid">
    <section><div class="saleFrame"><canvas id="saleScreen"></canvas></div>
      <div class="saleBar"><button id="salePlay" aria-label="Putar atau jeda"></button><input type="range" id="saleScrub" aria-label="Waktu aktivitas" min="0" step=".01"><output id="saleTime"></output></div>
    </section>
    <section><div id="saleOptions"></div>
    <div class="shopFields"><label>Penjaga<select id="saleKeeper"></select></label><label>Pembeli<select id="saleBuyer"><option value="jaka">Jaka</option><option value="ubi">Ubi</option></select></label></div>
    <div class="shopFields"><label>Barang<select id="saleProduct"></select></label><label>Suasana<select id="saleShift"></select></label></div>
    <div class="saleReceipt"><label>Harga · Tunai<select id="saleAmount"></select></label><div>Kembali <b id="saleChange"></b></div></div>
    <label class="saleCheck"><input type="checkbox" id="saleSplit"> Pisahkan jadi 5 klip</label>
    <div class="shopHint" id="saleHint"></div></section>
  </div>
  <div class="shopFoot"><button class="border" id="saleReplace">Ganti aktivitas</button><button class="accent" id="saleAdd">Sisipkan aktivitas</button></div>`
  document.body.append(dlg)
  for(const [i,[price,paid]] of saleAmounts.entries())$('saleAmount').add(new Option('Rp'+formatCash(price)+' · Rp'+formatCash(paid),i))
  const cv=$('saleScreen'),bar=$('saleScrub'),split=$('saleSplit'),keeper=$('saleKeeper')
  let choices,phase,draft,pos,raf,last,playing=false
  for(const [id,[label,a,b]] of Object.entries(saleBeats)){
    const btn=document.createElement('button')
    btn.dataset.phase=id
    const seconds=document.createElement('small')
    seconds.textContent=(b-a).toLocaleString('id-ID')+' dtk'
    btn.append(label,seconds)
    btn.onclick=()=>{phase=id;build()}
    $('saleOptions').append(btn)
  }
  for(const [id,[label]] of Object.entries(saleGoods))$('saleProduct').add(new Option(label,id))
  for(const [id,label] of Object.entries(shiftNames))$('saleShift').add(new Option(label,id))
  function make(id){
    return {...defaultClip(),...saleClip(id,$('saleProduct').value,$('saleBuyer').value,choices[keeper.value],$('saleShift').value,...saleAmounts[$('saleAmount').selectedIndex])}
  }
  function describe(){
    split.disabled=phase!=='semua'
    if(split.disabled)split.checked=false
    $('saleReplace').hidden=!clip().sale||split.checked
    $('saleAdd').textContent=split.checked?'Sisipkan 5 klip':'Sisipkan aktivitas'
    $('saleHint').textContent='Menggunakan tata letak kasir siap pakai. '+(split.checked?'Durasi tiap langkah bisa diatur di linimasa.':'Klip baru disisipkan setelah klip '+(index+1)+'.')
  }
  function drawFrame(){
    draw(cv,draft,pos)
    bar.value=pos;bar.style.setProperty('--value',100*pos/draft.duration+'%')
    $('saleTime').textContent=pos.toFixed(1)+' / '+draft.duration+' dtk'
  }
  function tick(now){
    if(!playing||!dlg.open)return
    if(now-last>1000/30-2){
      pos=(pos+Math.min(.15,(now-last)/1000))%draft.duration
      last=now;drawFrame()
    }
    raf=requestAnimationFrame(tick)
  }
  function play(on){
    cancelAnimationFrame(raf)
    playing=on;$('salePlay').innerHTML=icon(playing?'pause':'play')
    if(on){last=performance.now();raf=requestAnimationFrame(tick)}
  }
  function build(){
    draft=make(phase)
    $('saleChange').textContent='Rp'+formatCash(draft.sale.paid-draft.sale.price)
    pos=0;bar.max=draft.duration
    for(const button of $('saleOptions').children)button.classList.toggle('active',button.dataset.phase===phase)
    describe();drawFrame();play(true)
  }
  $('saleOpen').onclick=()=>{
    pause()
    const c=clip()
    choices=keeperChoices(keeper)
    const preferred=c.extras[0]?.name
    const option=Array.from(keeper.options).find(o=>o.textContent===preferred)
    keeper.value=option?.value||Object.keys(choices)[0]
    phase=c.sale?.phase||'semua'
    $('saleAmount').selectedIndex=Math.max(0,saleAmounts.findIndex(([price])=>price===c.sale?.price))
    split.checked=false
    $('saleShift').value=Object.hasOwn(shiftNames,c.scenery.ground)?c.scenery.ground:'warungMalam'
    $('saleBuyer').value=c.sale?c.cam:'jaka'
    $('saleProduct').value=c.sale?.product||'kopi'
    cv.height=600;cv.width=Math.round(600*ratio())
    dlg.showModal();build()
  }
  bar.oninput=()=>{play(false);pos=+bar.value;drawFrame()}
  $('salePlay').onclick=()=>play(!playing)
  $('saleClose').onclick=()=>dlg.close()
  dlg.onclose=()=>{play(false);preview()}
  split.onchange=describe
  for(const id of ['saleKeeper','saleBuyer','saleProduct','saleShift','saleAmount'])$(id).onchange=build
  function commit(replace){
    const list=split.checked?Object.keys(saleBeats).slice(1).map(make):[draft]
    if(!replace&&doc.clips.length+list.length>200){$('saleHint').textContent='Maksimal 200 klip.';return}
    try{
      if(replace){
        const old=clip()
        if(old.voice||old.sale.phase===draft.sale.phase)draft.duration=old.duration
        for(const k of ['text','voice','captions','speed','power','angle','pitch','lift','zoom','travel'])draft[k]=old[k]
        draft.speaker=old.speaker===old.cam?draft.cam:old.speaker
      }
      const validated=validate(list).clips
      record()
      if(!replace)index++
      doc.clips.splice(index,replace?1:0,...validated)
      time=start(index)+.4*clip().duration
      dlg.close();refresh();note(validated.length+' klip · '+saleBeats[phase][0])
    }catch(e){$('saleHint').textContent=e.message}
  }
  $('saleAdd').onclick=()=>commit(false)
  $('saleReplace').onclick=()=>commit(true)
})()


// Reusable physical comedy beats. Preview is a sandbox until Insert.
;(()=>{
 if(!$('propActionsOpen'))return;
 const dlg=document.createElement('dialog');dlg.id='propActionsDialog';dlg.className='propActionsDialog';
 dlg.innerHTML=`
 <div class="shopHead"><div><h2>Aksi prop</h2><small>JOJO MART / Genggaman dan interaksi objek</small></div><button id="propActionsClose" aria-label="Tutup">×</button></div>
 <div class="saleGrid"><section><div class="saleFrame"><canvas id="propActionsScreen"></canvas></div>
 <div class="saleBar"><button id="propActionsPlay" aria-label="Putar">▶</button><input type="range" min="0" step=".01" id="propActionsScrub"><output id="propActionsTime"></output></div></section>
 <section><div class="propModeGrid" id="propActionsModes"></div>
 <div class="shopFields"><label>Benda<select id="propActionsObject"></select></label><label>Suasana<select id="propActionsShift"></select></label></div>
 <div class="shopFields"><label>Pemeran<select id="propActionsActor"></select></label><label id="propActionsToField">Penerima<select id="propActionsTo"></select></label></div>
 <div class="shopFields">
   <label id="propSourceField">Ambil dari<select id="propSource"><option value="kulkas">Kulkas</option><option value="rakWarung">Rak</option><option value="etalase">Etalase</option></select></label>
   <label id="propTargetField">Taruh di<select id="propTarget"><option value="etalase">Etalase</option><option value="kulkas">Kulkas</option><option value="rakWarung">Rak</option></select></label>
 </div>
 <label id="propWalkField"><input type="checkbox" id="propWalk" checked> Penerima berjalan membawa barang</label>
 <label>Tempo<select id="propActionsPace"><option value="v2">Pacing v2 (responsif)</option><option value="legacy">Lama / dramatis</option></select></label><label>Skala <input id="propActionsSize" type="range" min="70" max="135" value="100"><output id="propActionsSizeOut">100%</output></label>
 <div class="shopHint" id="propActionsHint"></div></section></div>
 <div class="shopFoot"><button class="accent" id="propActionsInsert">Sisipkan klip</button></div>`;
 document.body.append(dlg);
 let choices={},mode='tossCatch',draft,pos=0,playing=false,raf=0,last=0;
 const cv=$('propActionsScreen'),bar=$('propActionsScrub'),obj=$('propActionsObject'),a=$('propActionsActor'),b=$('propActionsTo');
 const allowed=id=>mode==='sip'?['coffeeCup','glass','bottle','elixir'].includes(id):mode==='bite'?id==='waferBite':mode==='tossCatch'?['rupiah500','wrappedCandy','coin','clover','chronalCell'].includes(id):true;
 const pair=()=>['give','deliver','pass'].includes(mode);
 for(const [id,label] of Object.entries(lookLibrary.prop))if(id!=='none')obj.add(new Option(label,id));
 for(const [id,label] of Object.entries(shiftNames))$('propActionsShift').add(new Option(label,id));
 for(const [id,[label]] of Object.entries(transferModes)){
   const btn=document.createElement('button');btn.dataset.propMode=id;
   btn.textContent=({give:'Ambil & serahkan',deliver:'Ambil / serahkan / taruh',take:'Ambil',pass:'Serahkan',place:'Taruh',move:'Pindah',inspect:'Periksa',tossCatch:'Lempar-tangkap',drop:'Jatuhkan',float:'Levitasi',sip:'Minum',bite:'Makan',resize:'Ubah ukuran'})[id]||label;
   btn.onclick=()=>{mode=id;rebuild()};$('propActionsModes').append(btn);
 }
 function actorsFor(select){
   const old=select.value;select.replaceChildren(new Option('Jaka','jaka'),new Option('Ubi','ubi'),new Option('Mbah','mbah'));
   for(const [id,name] of Object.entries(choices))select.add(new Option(name.name,id));
   if([...select.options].some(o=>o.value===old))select.value=old;
 }
 function drawFrame(){if(!draft)return;draw(cv,draft,pos);bar.value=pos;$('propActionsTime').textContent=pos.toFixed(1)+' / '+draft.duration+' dtk'}
 function play(on){
   cancelAnimationFrame(raf);playing=on;$('propActionsPlay').innerHTML=icon(on?'pause':'play');
   if(on){last=performance.now();const tick=now=>{if(!playing||!dlg.open)return;if(now-last>1000/24-2){pos=(pos+Math.min(.15,(now-last)/1000))%draft.duration;last=now;drawFrame()}raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick)}
 }
 function rebuild(){
   play(false);for(const btn of $('propActionsModes').children)btn.classList.toggle('active',btn.dataset.propMode===mode);
   for(const o of obj.options)o.disabled=!allowed(o.value);
   if(!allowed(obj.value)){const rec={tossCatch:'rupiah500',sip:'coffeeCup',bite:'waferBite'}[mode];obj.value=rec||'rupiah500'}
   $('propActionsToField').hidden=!pair();
   $('propWalkField').hidden=!['give','pass'].includes(mode)
   $('propSourceField').hidden=!needsSource(mode)
   $('propTargetField').hidden=transferModes[mode][2]!==10
   if(pair()&&a.value===b.value)b.value=a.value==='jaka'?'ubi':'jaka';
   try{
     const extras=[],idFor=value=>{if(['jaka','ubi','mbah'].includes(value))return value;extras.push({...structuredClone(choices[value]),action:'idle'});return 'guest'+(extras.length-1)};
     const from=idFor(a.value),to=pair()?idFor(b.value):from;
     const size=+$('propActionsSize').value;$('propActionsSizeOut').textContent=size+'%';
     draft=validate([{...transferClip({mode,prop:obj.value,from,to,size,source:$('propSource').value,target:$('propTarget').value,walk:!$('propWalkField').hidden&&$('propWalk').checked,pace:$('propActionsPace').value,ground:$('propActionsShift').value},extras),speaker:'none',captions:false}]).clips[0];
     bar.max=draft.duration;pos=0;drawFrame();$('propActionsInsert').disabled=false;
     $('propActionsHint').textContent='Objek satu mesh dunia; waktu absolut, bisa scrub atau render. Klip baru disisipkan setelah klip aktif.';
   }catch(e){draft=null;$('propActionsHint').textContent=e.message;$('propActionsInsert').disabled=true}
 }
 $('propActionsOpen').onclick=()=>{
   pause();const temp=document.createElement('select');choices=keeperChoices(temp);
   actorsFor(a);actorsFor(b);mode='tossCatch';obj.value='rupiah500';b.value='ubi';
   const chronid=Object.keys(choices).find(k=>choices[k].base==='alien@chronid');
   a.value=chronid||'jaka';$('propActionsShift').value='warungMalam';
   cv.height=600;cv.width=Math.round(600*ratio());dlg.showModal();rebuild()
 };
 for(const el of [obj,a,b,$('propWalk'),$('propSource'),$('propTarget'),$('propActionsShift'),$('propActionsSize'),$('propActionsPace')])el.onchange=rebuild;
 bar.oninput=()=>{if(draft){play(false);pos=+bar.value;drawFrame()}};
 $('propActionsPlay').onclick=()=>{if(draft)play(!playing)};
 $('propActionsClose').onclick=()=>dlg.close();
 dlg.onclose=()=>{play(false);preview()};
 $('propActionsInsert').onclick=()=>{
   if(!draft||doc.clips.length>=200)return;
   record();doc.clips.splice(++index,0,structuredClone(draft));time=start(index)+.4*clip().duration;dlg.close();refresh();
 };
})()