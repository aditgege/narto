// The dialog owns a draft. Only Apply changes the project.
const openGenerator=(()=>{
  const modal=$('maker'),canvas=$('genCanvas'),form=$('genForm'),library=$('genLibrary')
  const target=$('genTarget'),msg=$('genMsg'),cache=new Map(),storage='klenik404.designs.1'
  const profiles=[
    ['Mungil',79,85,112],['Sedang',98,96,103],['Jangkung',118,76,87],['Gempal',92,144,99]
  ]
  const palettes={
    skin:['#ffe1bc','#ffc191','#e39a62','#ca7848','#ae5739','#813f29','#5c3227','#402324','#8bd4b6','#bfa2e4','#76a9dc','#e8bd72','#f591a8','#69b7b2'],
    hairColor:['#201c27','#442340','#683c28','#ae5341','#eeae54','#ece0ce','#347d82','#6f67bb'],
    shirt:['#ff674d','#fac841','#8fca56','#198e7a','#416ac7','#8953bb','#ea78a1','#eee3cd','#292733'],
    accent:['#254477','#443556','#292733','#675a4f','#346754','#b75e3a','#c19360','#ede4cc']
  }
  const examples=checkExtras([{},{
    name:'Pak Darto',height:92,build:144,head:99,hair:'bald',detail:'stache',nose:'big',brows:'mad',shape:'square',outfit:'polo',rig:{shirt:'#198e7a',skin:'#ca7848',glasses:'round'}
  },{
    name:'Rio',height:118,build:76,head:87,hair:'curl',hairColor:'#201c27',shape:'long',detail:'spots',outfit:'jacket',brows:'sad',rig:{shirt:'#fac841',skin:'#ae5739',gear:'pack'}
  },{
    name:'Tika',height:79,build:85,head:112,hair:'bob',hairColor:'#6f67bb',shape:'oval',detail:'none',outfit:'stripes',rig:{shirt:'#8953bb',skin:'#ffc191',eyes:'round'}
  }])
  let v,editing,tabId,mode,yaw,paused,raf,last,t,drag,initial,libraryItems,outfitCategory="all"
  const el=(tag,cls,text)=>{
    const node=document.createElement(tag)
    if(cls)node.className=cls
    if(text!==undefined)node.textContent=text
    return node
  }
  const pick=list=>list[Math.floor(Math.random()*list.length)]
  const model=k=>Object.hasOwn(humanDefault,k)?v:v.rig
  const value=k=>model(k)[k]
  const set=(k,x)=>model(k)[k]=x
  let messageTimeout
  function say(s){
    clearTimeout(messageTimeout);msg.textContent=s
    if(s)messageTimeout=setTimeout(()=>msg.textContent='',3300)
  }
  function readLibrary(){
    libraryItems=[]
    try{
      const data=JSON.parse(localStorage.getItem(storage)||'[]')
      if(Array.isArray(data))for(const raw of data){
        try{libraryItems.push(checkExtras([raw])[0])}catch{}
      }
    }catch{}
    library.replaceChildren(new Option('Pustaka · '+libraryItems.length+' tersimpan',''))
    for(const [label,items,prefix] of [['Desain saya',libraryItems,'s'],['Contoh',examples,'p']]){
      if(!items.length)continue
      const g=el('optgroup');g.label=label
      items.forEach((item,i)=>g.append(new Option(item.name,prefix+i)))
      library.append(g)
    }
  }
  const getDraft=()=>checkExtras([{...v,name:$('genName').value.trim()}])[0]
  $('genSave').onclick=()=>{
    try{
      const design=getDraft()
      design.action='idle'
      design.rig=Object.fromEntries(Object.entries(design.rig).filter(([k])=>actorKeys.includes(k)||k==='eyes'))
      const items=[...libraryItems]
      const same=items.findIndex(item=>item.name.toLowerCase()===design.name.toLowerCase())
      if(same>=0){
        if(JSON.stringify(items[same])!==JSON.stringify(design)&&!confirm('Perbarui desain '+items[same].name+' di pustaka lokal?'))return
        items.splice(same,1)
      }
      localStorage.setItem(storage,JSON.stringify([design,...items]))
      readLibrary();library.value='s0';say('Desain tersimpan di browser ini.')
    }catch(e){say(e.message)}
  }
  library.onchange=()=>{
    if(!library.value)return
    const design=(library.value[0]==='s'?libraryItems:examples)[Number(library.value.slice(1))]
    const r={...v.rig}
    for(const k of [...actorKeys,'eyes'])delete r[k]
    v=structuredClone({...design,rig:{...r,...design.rig},action:v.action})
    rebuild()
  }
  // Local Indonesian keywords map to the same values as the visual controls.
  function useStyle(id){
    const design=stylePreset(id),rig={...v.rig}
    for(const k of [...lookKeys,'eyes'])delete rig[k]
    v={...design,name:editing<0?design.name:v.name,action:v.action,rig:{...rig,...design.rig}}
    library.value=''
    t=seconds()*.55
  }
  function seconds(){return target.value==='new'?defaultClip().duration:clip().duration}
  function gallery(){
    title('Gaya siap pakai')
    const grid=el('div','genTiles presets')
    grid.style.setProperty('--cols',3)
    let i=0
    for(const id of [...new Set([...Object.keys(hasShop?shopStyles:{}),...Object.keys(stylesPack)])]){
      const design=stylePreset(id),key='style-'+id,b=el('button'),img=el('img')
      if(!cache.has(key)){
        const cv=imageCanvas(240,170),sample=previewPerson(design,'body',9)
        sample.bg=['#f5ceb2','#d7edc0','#c2dcfd','#f8da8b','#d6c0fb','#ffc6cf'][i%6]
        sample.zoom=.89
        draw(cv,sample,sample.duration*.56)
        cache.set(key,cv.toDataURL())
      }
      i++
      img.alt='';img.src=cache.get(key);b.dataset.style=id;b.append(img,design.name)
      b.classList.toggle('active',v.base===design.base&&v.hair===design.hair&&v.outfit===design.outfit&&v.rig.shirt===design.rig.shirt)
      b.onclick=()=>{useStyle(id);rebuild(true)}
      grid.append(b)
    }
    form.append(grid)
  }
  function effects(){
    fields([['manpu','Simbol emosi'],['tone','Warna energi'],['aim','Arah sinar']])
    const ranges=el('div','genFields')
    for(const [k,name] of [['enter','Masuk'],['exit','Keluar']]){
      const label=el('label'),input=el('input'),out=el('output')
      input.type='range';input.id='gen-'+k;input.value=100*(value(k)??(k==='enter'?0:1))
      function sync(){
        out.textContent=name+' · '+(seconds()*input.value/100).toFixed(2)+' dtk'
        input.style.setProperty('--value',input.value+'%')
      }
      input.oninput=()=>{
        input.value=k==='enter'?Math.min(+input.value,Math.round((v.rig.exit??1)*100)-1):Math.max(+input.value,Math.round((v.rig.enter??0)*100)+1)
        set(k,+input.value/100);sync();cuePreview();render()
      }
      sync();label.append(out,input);ranges.append(label)
    }
    form.append(ranges)
    title('Efek aksi')
    const grid=el('div','genTiles powers');grid.style.setProperty('--cols',4)
    for(const [id,name] of Object.entries(lookLibrary.fx)){
      const b=el('button');b.dataset.fx=id
      b.classList.toggle('active',(v.rig.fx||'none')===id)
      if(id==='none')b.append(el('span','','∅'))
      else b.append(effectIcon(id))
      b.append(name)
      b.onclick=()=>{v.rig.fx=id;cuePreview();rebuild(true)}
      grid.append(b)
    }
    form.append(grid)
  }
  function cuePreview(){t=seconds()*((v.rig.enter??0)+(v.rig.exit??1))/2}
  function fromTags(){
    const tokens=$('genTags').value.trim().toLowerCase().split(/[ ,;+]+/).filter(Boolean)
    if(!tokens.length){say('Contoh tag · gempal, keriting, kumis, kemeja merah');return}
    const tags=new Map()
    for(const [key,opts] of Object.entries({...humanOptions,gear:lookLibrary.gear})){
      for(const [id,label] of Object.entries(opts))tags.set(label.toLowerCase().replaceAll(' ','-'),{[key]:id})
    }
    for(const [label,height,build,head] of profiles)tags.set(label.toLowerCase(),{height,build,head})
    for(const [key,shirt] of Object.entries({merah:'#ed443c',oranye:'#ff8548',kuning:'#fac841',hijau:'#198e7a',biru:'#416ac7',ungu:'#8953bb',pink:'#ea78a1',putih:'#fff8e7',hitam:'#292733'}))tags.set(key,{shirt})
    for(const [key,val] of Object.entries({tinggi:{height:117},pendek:{height:80},kurus:{build:75},gemuk:{build:143},kacamata:{glasses:'round'},sipit:{eyes:'narrow'},'mata-bulat':{eyes:'round'},berkumis:{detail:'stache'},'rambut-putih':{hairColor:'#eee1ce'},'rambut-hitam':{hairColor:'#201c27'}}))tags.set(key,val)
    for(const key of ['hat','glasses','prop','manpu','fx']){
      for(const [id,label] of Object.entries(lookLibrary[key])){
        const tag=label.toLowerCase().replaceAll(' ','-')
        if(!tags.has(tag))tags.set(tag,{[key]:id})
        tags.set(key+'-'+id,{[key]:id})
      }
    }
    for(const id of Object.keys(stylesPack))tags.set(id,{preset:id})
    const unknown=tokens.filter(token=>!tags.has(token))
    if(unknown.length){say('Tag belum dikenal · '+unknown.join(', '));return}
    for(const token of tokens)for(const [key,x] of Object.entries(tags.get(token)))key==='preset'?useStyle(x):set(key,x)
    library.value='';say('');rebuild()
  }
  $('genUseTags').onclick=fromTags
  $('genTags').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();fromTags()}}
  function randomize(){
    for(const [k,opts] of Object.entries(humanOptions))if(k!=='base')set(k,pick(Object.keys(opts)))
    for(const [k,[lo,hi]] of Object.entries(humanBounds))set(k,Math.round(lo+Math.random()*(hi-lo)))
    for(const [k,colors] of Object.entries(palettes))set(k,pick(colors))
    for(const k of ['glasses','gear','hat'])v.rig[k]=Math.random()<.45?'none':pick(Object.keys(lookLibrary[k]))
    v.rig.eyes=pick(['auto','round','narrow'])
    library.value=''
    rebuild()
  }
  function previewPerson(person,view,rotation){
    const r={...person.rig,x:0,z:0,yaw:rotation,endX:0,endZ:0,via:[]}
    return {...defaultClip(),duration:seconds(),cam:'custom',bg:'#bfebd9',extras:[{...person,rig:r}],modelPreview:view}
  }
  function tileImage(k,id,props){
    const key=k+id
    if(!cache.has(key)){
      const head=k==='hair'||k==='shape'
      const fit=k==='outfit'&&typeof costumePack!=='undefined'?costumePack[id]:null
      const subject={...humanDefault,...props,rig:{...humanDefault.rig,eyes:'round',...props.rig,...(fit?{shirt:fit.shirt,accent:fit.accent}:{})}}
      if(k==='shape')subject.hair='part'
      const cv=document.createElement('canvas')
      cv.width=k==='outfit'?320:228;cv.height=170
      const sample=previewPerson(subject,head?'head':'body',13)
      sample.bg=({shape:'#ffe1bf',hair:'#dfd5fa',outfit:'#c2dcfd',profile:'#bfebd9',base:'#c5e1e0'})[k]||'#bfebd9'
      if(k==='outfit'){sample.zoom=2.35;sample.lift=-.56}
      else if(!head)sample.zoom=.94
      draw(cv,sample,1.12)
      cache.set(key,cv.toDataURL())
    }
    return cache.get(key)
  }
  function title(label){
    const h=el('div','fieldHead',label);form.append(h);return h
  }
  function tiles(k,label,cols,only=null){
    title(label)
    const grid=el('div','genTiles')
    grid.style.setProperty('--cols',cols)
    const profile=k==='profile'
    const options=k==='base'?Object.entries(typeof alienBaseDefaults!=='undefined'?humanOptions.base:{'human@1':'Human'}).map(([id,label])=>[id,label,id==='human@1'?{base:id}:typeof alienBaseDefaults!=='undefined'?alienBaseDefaults[id]:{base:id}]):profile?profiles.map(([name,height,build,head],i)=>[String(i),name,{height,build,head}]):Object.entries(humanOptions[k]).map(([id,label])=>[id,label,{[k]:id}])
    for(const [id,name,props] of options){
      if(only&&!only.includes(id))continue;
      const b=el('button')
      b.dataset.part=k;b.dataset.choice=id
      b.classList.toggle('active',k==='base'?v.base===id:Object.entries(props).every(([key,x])=>v[key]===x))
      const image=el('img');image.alt='';image.src=tileImage(k,id,props)
      b.append(image,name)
      b.onclick=()=>{if(k==='base'){const {rig,...shape}=props;Object.assign(v,shape);if(rig)v.rig={...v.rig,...rig}}else {Object.assign(v,props);if(k==='outfit'&&typeof costumePack!=='undefined'&&costumePack[id]){v.rig.shirt=costumePack[id].shirt;v.rig.accent=costumePack[id].accent;}}rebuild(true)}
      grid.append(b)
    }
    form.append(grid)
  }
  function colors(k,label){
    const h=title(label),out=el('output','',value(k).toUpperCase())
    h.append(out)
    const row=el('div','genRow genColors')
    const input=el('input');input.type='color';input.value=value(k);input.title='Warna lain'
    function update(x){
      set(k,x);input.value=x;out.textContent=x.toUpperCase()
      for(const b of row.querySelectorAll('button'))b.classList.toggle('active',b.title===x.toLowerCase())
      render()
    }
    for(const color of palettes[k]){
      const b=el('button');b.style.background=color;b.title=color;b.ariaLabel=label+' '+color
      b.classList.toggle('active',color===value(k).toLowerCase())
      b.onclick=()=>update(color);row.append(b)
    }
    input.oninput=()=>update(input.value);row.append(input);form.append(row)
  }
  function fields(specs){
    const grid=el('div','genFields')
    for(const [k,name] of specs){
      const line=el('label'),opts=humanOptions[k]||lookLibrary[k]||({action:tracks.jaka})[k]
      const bound=poseFields[k],range=humanBounds[k]
      const tag=opts||Array.isArray(bound?.[1])?'select':'input',input=el(tag)
      input.id='gen-'+k
      if(range){
        const h=el('div','fieldHead',name),out=el('output')
        h.style.margin='0';h.append(out);line.append(h)
        input.type='range';[input.min,input.max]=range;input.value=value(k)
        function sync(){
          out.textContent=value(k)+'%'
          input.style.setProperty('--value',100*(value(k)-range[0])/(range[1]-range[0])+'%')
        }
        sync()
        input.oninput=()=>{
          set(k,Number(input.value));sync()
          if(k!=='eyeSize')form.querySelectorAll('[data-part=profile]').forEach(b=>b.classList.remove('active'))
          render()
        }
      }else if(tag==='select'){
        line.append(name)
        const values=opts?Object.entries(opts):bound[1].map((x,i)=>[x,bound[2][i]])
        for(const [key,label] of values)input.add(new Option(label,key))
        input.value=value(k)??values[0][0]
        input.onchange=()=>{set(k,input.value);if(tabId==='Efek')cuePreview();render()}
      }else{
        line.append(name)
        input.type='number';input.min=bound[1];input.max=bound[2];input.step='any'
        input.placeholder=k==='motionAt'?'0.5':k==='motionStrength'?'0.75':k==='propSize'?'100':k==='yaw'?'Otomatis':k.startsWith('end')?'Tetap':'0'
        input.value=value(k)??''
        input.oninput=()=>{
          const next={...v.rig}
          if(input.value==='')delete next[k]
          else next[k]=Number(input.value)
          try{v.rig=checkRig(next,'jaka');say('');render()}catch(e){say(e.message)}
        }
        input.onblur=()=>{input.value=value(k)??''}
      }
      line.append(input);grid.append(line)
    }
    form.append(grid)
  }
  function rebuild(keep=false){
    const scroll=keep?form.scrollTop:0
    $('genName').value=v.name
    $('genAction').value=v.action
    for(const b of $('genTabs').children)b.classList.toggle('active',tabId===b.textContent)
    form.replaceChildren();form.scrollTop=0
    if(tabId==='Gaya')gallery()
    else if(tabId==='Efek')effects()
    else if(tabId==='Badan'){
      tiles('base','Base species',3);tiles('profile','Proporsi dasar',4)
      fields([['height','Tinggi badan'],['build','Lebar badan'],['head','Ukuran kepala']])
      colors('skin','Warna kulit')
    }else if(tabId==='Wajah'){
      tiles('shape','Bentuk wajah',4)
      fields([['brows','Alis'],['nose','Hidung'],['eyes','Mata'],['detail','Detail wajah'],['eyeSize','Lebar mata'],['emotion','Ekspresi wajah'],['emotionFrom','Ekspresi awal'],['emotionStrength','Intensitas'],['emotionStart','Mulai transisi'],['emotionEnd','Selesai transisi']])
    }else if(tabId==='Rambut'){
      tiles('hair','Gaya rambut',4);colors('hairColor','Warna rambut')
    }else if(tabId==='Baju'){
      if(typeof outfitCategories!=='undefined'){
        title('Koleksi kostum · '+Object.keys(humanOptions.outfit).length)
        const filters=el('div','genCostumeFilters');
        for(const [key,label] of [['all','Semua'],...Object.entries(outfitCategories).map(([id,x])=>[id,x.label])]){
          const b=el('button',outfitCategory===key?'active':'',label);b.dataset.costumeCategory=key;b.onclick=()=>{outfitCategory=key;rebuild()};filters.append(b);
        }
        form.append(filters);
        const chosen=outfitCategory==='all'?null:outfitCategories[outfitCategory].ids;
        tiles('outfit','Model baju',3,chosen)
      }else tiles('outfit','Model baju',3);
      colors('shirt','Warna atasan');colors('accent','Celana & detail')
    }else if(tabId==='Atribut'){
      fields([['hat','Topi'],['glasses','Kacamata'],['gear','Aksesori'],['prop','Benda di tangan'],['propSize','Ukuran benda (%)'],['manpu','Simbol emosi']])
      form.append(el('p','','Pustaka menyimpan penampilan dan aksesori. Benda di tangan, simbol emosi, efek, pose dan jalur mengikuti klip.'))
    }else{
      if(poseFields.bodyPose)fields([['bodyPose','Akting tubuh'],['bodyPoseFrom','Pose awal'],['bodyPoseStart','Mulai transisi tubuh'],['bodyPoseEnd','Selesai transisi tubuh']]);
      if(poseFields.motionCue)fields([['motionCue','Beat acting V3'],['motionAt','Momen reaksi'],['motionStrength','Intensitas beat'],['motionSide','Arah gerak']]);
      fields([['gait','Langkah'],['look','Pandangan'],['hand','Jari'],['turn','Kepala (°)'],['yaw','Badan (°)'],['x','Awal X'],['z','Awal Z'],['endX','Tujuan X'],['endZ','Tujuan Z']])
      form.append(el('p','','X ke kanan, Z ke kamera. Isi tujuan untuk berjalan. Kosongkan sudut badan agar mengikuti jalur. Lihat gerakan di tampilan Klip.'))
    }
    form.scrollTop=scroll
    render()
  }
  function projectClip(person){
    const fresh=target.value==='new'
    const c=fresh?{...defaultClip(),cam:'custom',speaker:'guest0'}:structuredClone(clip())
    if(editing>=0&&!fresh)c.extras[editing]=person
    else c.extras.push(person)
    if(!fresh&&editing<0){
      c.follow='none'
      if(c.travel==='chase')c.travel='still'
      c.zoom=1;c.lift=0
    }
    return c
  }
  function render(){
    if(!modal.open)return
    const scene=mode==='scene'
    const c=scene?projectClip(v):previewPerson(v,mode,yaw)
    const ratioFrame=canvas.clientWidth/canvas.clientHeight
    if(!Number.isFinite(ratioFrame)||ratioFrame<=0)return
    const aspect=scene?ratio():ratioFrame
    const w=Math.round(570*Math.min(1,aspect)),h=Math.round(w/aspect)
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    canvas.style.objectFit=scene?'contain':'fill'
    $('genFrame').style.background=scene?'#25282d':'#bfebd9'
    draw(canvas,c,t%c.duration)
  }
  function frameTick(now){
    if(!modal.open)return
    if(!paused&&now-last>=1000/24){
      t+=Math.min(.16,(now-last)/1000);last=now;render()
    }
    raf=requestAnimationFrame(frameTick)
  }
  function view(which){
    mode=which
    $('genFull').classList.toggle('active',mode==='body')
    $('genZoom').classList.toggle('active',mode==='head')
    $('genScene').classList.toggle('active',mode==='scene')
    $('genSpin').hidden=mode==='scene'
    render()
  }
  function setupTarget(){
    v=structuredClone(initial)
    if(editing===-1){
      if(target.value==='new'){delete v.rig.x;delete v.rig.z}
      else Object.assign(v.rig,freePosition())
    }
  }
  function freePosition(){
    const c=clip()
    const places={trio:[-3.74,3.62,0],friends:[-1.97,1.9],pair:[1.85,-1.89],duo:[-2.32,2.12],close:[-2.32,2.12],ubi:[-2.32],mbah:[2.12],jaka:[0],custom:[]}
    const rad=c.angle*Math.PI/180,cos=Math.cos(rad),sin=Math.sin(rad),xs=[]
    // Reserve the projected path, including turns, before adding the next performer.
    function reserve(r,x){
      const path=routeFor(r)
      for(let i=0;i<=20;i++){
        const pos=path.at(path.length*i/20)
        xs.push((x+pos.x)*cos-pos.z*sin)
      }
    }
    cast[c.cam].forEach((id,i)=>reserve(c.rig[id]||{},c.set!=='studio'&&places[c.cam].length===1?0:places[c.cam][i]))
    c.extras.forEach(g=>reserve(g.rig,0))
    const right=Math.max(...xs)+3.85,left=Math.min(...xs)-3.85
    const offset=!xs.length?0:Math.abs(right)<=Math.abs(left)?right:left
    const rounded=n=>Math.round(clamp(n,-20,20)*10)/10
    return {x:rounded(offset*cos),z:rounded(-offset*sin)}
  }
  function commit(){
    try{
      const person=getDraft(),next=projectClip(person)
      const fresh=target.value==='new'
      if(fresh&&doc.clips.length>=200)throw Error('Maksimal 200 klip.')
      const result=validate([next]).clips[0]
      record()
      if(fresh)doc.clips.splice(++index,0,result)
      else doc.clips[index]=result
      time=start(index)+(person.action==='jump'?Math.min(1.14,result.duration)*.48:result.duration*((person.rig.enter??0)+(person.rig.exit??1))/2)
      modal.close();refresh();note(person.name+' · klip '+(index+1))
    }catch(e){say(e.message)}
  }
  $('genRemove').onclick=()=>{
    if(editing<0)return
    record()
    const c=clip()
    c.extras.splice(editing,1)
    if(editing===0)delete c.sale
    if(c.speaker.startsWith('guest')){
      const n=Number(c.speaker.slice(5))
      if(n===editing)c.speaker='none'
      if(n>editing)c.speaker='guest'+(n-1)
    }
    if(c.cam==='custom'&&!c.extras.length)c.cam='duo'
    modal.close();refresh()
  }
  target.onchange=()=>{
    if(editing===-1){
      if(target.value==='new'){delete v.rig.x;delete v.rig.z}
      else Object.assign(v.rig,freePosition())
      rebuild()
    }
    if(mode==='scene')render()
  }
  $('genApply').onclick=commit
  $('genClose').onclick=()=>modal.close()
  $('genRandom').onclick=randomize
  $('genReset').onclick=()=>{setupTarget();library.value='';yaw=10;rebuild()}
  $('genName').oninput=e=>v.name=e.target.value
  $('genFull').onclick=()=>view('body')
  $('genZoom').onclick=()=>view('head')
  $('genScene').onclick=()=>view('scene')
  $('genPlay').onclick=()=>{paused=!paused;last=performance.now();$('genPlay').innerHTML=icon(paused?'play':'pause')}
  for(const [id,label] of Object.entries(tracks.jaka))$('genAction').add(new Option(label,id))
  $('genAction').onchange=e=>{v.action=e.target.value;if(['walk','run'].includes(v.action))delete v.rig.gait;t=Math.min(1.14,seconds())*.48;if(tabId==='Gerak')rebuild();render()}
  for(const name of ['Gaya','Badan','Wajah','Rambut','Baju','Atribut','Efek','Gerak']){
    const b=el('button','',name)
    b.onclick=()=>{
      tabId=name
      view(name==='Gerak'?'scene':['Wajah','Rambut'].includes(name)?'head':'body')
      rebuild()
    }
    $('genTabs').append(b)
  }
  canvas.onpointerdown=e=>{if(mode!=='scene'){drag=[e.clientX,yaw];canvas.setPointerCapture(e.pointerId)}}
  canvas.onpointermove=e=>{if(drag){yaw=drag[1]+(e.clientX-drag[0])*.85;render()}}
  canvas.onlostpointercapture=()=>drag=null
  modal.onclose=()=>{cancelAnimationFrame(raf);preview()}
  window.addEventListener('resize',render)
  return (i=-1)=>{
    pause();editing=i
    readLibrary();target.replaceChildren()
    if(i>=0)target.add(new Option('Ubah di klip ini','edit'))
    else if(clip().extras.length<4)target.add(new Option('Gabung klip ini','join'))
    target.add(new Option('Klip baru sendiri','new'))
    initial=structuredClone(i>=0?clip().extras[i]:humanDefault)
    setupTarget()
    $('genMode').textContent='·  Klip '+(index+1)
    $('genRemove').hidden=i<0
    say('');$('genTags').value=''
    paused=false;last=performance.now();t=.94;tabId='Badan';yaw=10;drag=null
    $('genPlay').innerHTML=icon('pause')
    modal.showModal()
    view('body');rebuild()
    raf=requestAnimationFrame(frameTick)
  }
})()
$('generator').onclick=()=>openGenerator()

