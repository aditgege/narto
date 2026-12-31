// Symbols use normalized local coordinates in both picker and final compositing.
function symbol(ctx,type,t=0){
  ctx.save()
  ctx.lineCap=ctx.lineJoin='round'
  const path=(d,color,stroke,weight)=>{
    const p=new Path2D(d)
    if(color){ctx.fillStyle=color;ctx.fill(p)}
    if(stroke){ctx.lineWidth=weight;ctx.strokeStyle=stroke;ctx.stroke(p)}
  }
  const shape=(d,col)=>{
    path(d,null,'#fffdf7',6.5);path(d,col,'#292234',2)
  }
  const line=(d,col,width)=>{
    path(d,null,'#fffdf7',width+7);path(d,null,'#292234',width+3);path(d,null,col,width)
  }
  switch(type){
    default:extraSymbol(ctx,type,t,shape,line,path);break
    case 'anger':
      for(let i=0;i<4;i++){
        ctx.rotate(Math.PI/2)
        line('M-19 -5 Q-4 -3 -5 -19','#ff4435',4.3)
      }break
    case 'sweat':
      ctx.rotate(-.27)
      shape('M0 -21 C4 -8 14 0 14 8 C14 25 -14 25 -14 8 C-14 0 -4 -8 0 -21Z','#43bcff')
      path('M-5 2 Q-10 11 -4 13',null,'#fff',3);break
    case 'alert':
      shape('M-8 -20 L4 -22 L1 5 L-5 5Z M-6 14 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0M11 -11 L21 -8 L12 6 L8 4Z','#ffce37');break
    case 'question':
      line('M-12 -10 C-10 -24 15 -23 12 -8 Q11 -4 4 -1 Q-1 1 -1 5','#ffbf32',6)
      shape('M-6 16 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0','#ffbf32');break
    case 'love':
      shape('M0 19 Q-26 2 -18 -12 Q-10 -23 0 -11 Q12 -24 20 -10 Q25 1 0 19Z','#ff5283')
      path('M-13 -7 Q-11 -12 -7 -11',null,'white',3);break
    case 'shine':
      shape('M-5 -20 Q-4 -3 10 -2 Q-4 1 -5 18 Q-6 1 -20 -2 Q-6 -3 -5 -20Z M12 -21 Q13 -14 20 -13 Q13 -12 12 -5 Q11 -12 4 -13 Q11 -14 12 -21Z M14 4 L17 11 L23 13 L17 15 L14 22 L12 15 L6 13 L12 11 Z','#ffd637')
      break
    case 'gloom':
      for(let i=-1;i<=1;i++){const x=i*12;line('M'+x+' -15 l0 '+(26+7*Math.sin(6*t+i*2)),'#9571df',4)}
      break
    case 'sleep':
      line('M-19 1 h14 l-14 16 h14','#76d4fc',3.7)
      line('M-1 -19 h19 l-19 20 h19','#76d4fc',4.2);break
  }
  ctx.restore()
}
function manpuLayer(ctx,w,h,c,time,anchors){
  dramaLayer(ctx,w,h,c,time,anchors)
  for(const [id,q] of Object.entries(anchors)){
    const r=id.startsWith('guest')?c.extras[Number(id.slice(5))].rig:c.rig[id],type=r?.manpu
    if(!type||type==='none')continue
    const local=time-(r.enter??0)*c.duration,remain=(r.exit??1)*c.duration-time
    if(local<=0||remain<=0)continue
    const radius=Math.min(Math.min(w,h)*.102,q.r*w*.584)
    const side=q.x<.43?-1:1
    const x=q.x*w+side*q.r*w*(id==='ubi'?1.55:1.18)
    const y=q.y*h-q.r*w*(id==='ubi'?.738:1.01)
    if(q.x<-.06||q.x>1.06||q.y<-.1||q.y>1.14)continue
    ctx.save()
    const pop=Math.min(1,local/.108,remain/.16)*(1+.21*Math.sin(22*local)*Math.exp(-5*local))
    ctx.translate(Math.max(radius,Math.min(w-radius,x)),Math.max(radius,Math.min(h-radius,y))+radius*.088*Math.sin(local*6))
    ctx.rotate(.135*side+(type==='anger'?.109*Math.sin(local*31):.05*Math.sin(local*5)))
    const size=radius/24*pop*(type==='love'||type==='shine'?1+.118*Math.sin(local*8):1)
    ctx.scale(size,size);symbol(ctx,type,local);ctx.restore()
  }
}
// Stable identifiers for the character editor, imports and animation renderer.
const lookLibrary={
  glasses:{none:'Tanpa',round:'Bulat',sun:'Hitam',star:'Bintang'},
  gear:{none:'Tanpa',pack:'Ransel',scarf:'Syal',phones:'Headphone'},
  prop:{none:'Kosong',fan:'Kipas',phone:'Ponsel',bottle:'Botol',glass:'Gelas es teh',broom:'Sapu',box:'Paket',wand:'Tongkat',jimat:'Jimat'},
  manpu:{none:'Tanpa',anger:'Kesal',sweat:'Gugup',question:'Bingung',alert:'Kaget',love:'Suka',shine:'Takjub',gloom:'Suram',sleep:'Tidur'}
}
const baseColors={
  ubi:{shirt:'#ff750e',skin:'#b3df28',accent:'#2854bd'},
  mbah:{shirt:'#292027',skin:'#e79a55',accent:'#7d3b20'},
  jaka:{shirt:'#ffb719',skin:'#d98449',accent:'#28344c'}
}
const actorKeys=['shirt','skin','accent','glasses','gear','hat']
const lookKeys=[...actorKeys,'prop','propSize','manpu','fx','tone','aim','enter','exit']
function lookValues(id,r={}){
  const initial={...baseColors[id],glasses:'none',gear:'none',hat:'none',fx:'none',tone:'gold',aim:'auto',prop:'none',propSize:100,manpu:'none',enter:0,exit:1}
  for(const key of lookKeys)if(r[key]!==undefined)initial[key]=r[key]
  return initial
}
function makeKit({T,group,mesh,ball,tube,mat,V,actors}){
  const pi=Math.PI
  const cube=new T.BoxGeometry(1,1,1)
  function box(g,col,x,y,z,w,h,d){
    const m=mesh(g,cube,col,x,y,z);m.scale.set(w,h,d);return m
  }
  function ring(g,col,x,y,z,rad,thick){
    return mesh(g,new T.TorusGeometry(rad,thick,10,40),col,x,y,z)
  }
  const midnight=0x1c2334,cream=0xffefd3,aqua=0x4ad1bf,coral=0xe64a3c
  function build(id,{root,head,body,anchor,casting,alternate}){
    const u=id==='ubi',m=id==='mbah'
    // Clone only the palette materials that belong to this base model.
    const palette={}
    for(const [key,color] of Object.entries(baseColors[id])){
      const source=mat(parseInt(color.slice(1),16)),copy=source.clone()
      root.traverse(node=>{if(node.material===source)node.material=copy})
      palette[key]=copy
    }
    const specs={},wear={},items={}
    for(const type of ['round','sun','star']){
      const g=specs[type]=group(head)
      const spacing=u?.89:m?.505:.413, rad=u?.565:m?.444:.371
      const z=u?1.028:m?1.091:1.013,y=u?.097:m?.078:-.102
      const frame=type==='star'?0xffaf15:midnight
      box(g,frame,0,y+.028,z+.098,2*(spacing-rad)+.106,.064,.066)
      for(const s of [-1,1]){
        const socket=group(g,s*spacing,y,z)
        socket.rotation.y=s*(u?.298:.206)
        if(type==='star'){
          const path=[]
          for(let j=0;j<=10;j++){
            const a=j*pi/5,r=rad*(j%2?.806:1.36)
            path.push([r*Math.sin(a),r*Math.cos(a),0])
          }
          for(let j=0;j<10;j++){
            const a=path[j],b=path[j+1]
            tube(socket,frame,.045,[a,[(a[0]+b[0])/2,(a[1]+b[1])/2,0],b],3)
            ball(socket,frame,...a,.045)
          }
        }else{
          const rim=ring(socket,frame,0,0,0,rad,.047)
          if(type==='sun'){
            rim.scale.y=.81
            ball(socket,0x222738,0,0,0,rad,.82*rad,.066)
            ball(socket,0x5d7390,-.19*rad,.23*rad,.062,rad*.223,.028,.014).rotation.z=.52
          }
        }
        tube(socket,frame,.032,[[s*rad,0,0],[s*(rad+.1),.023,-.26],[s*rad,.033,-.821]])
      }
    }
    const phones=wear.phones=group(head)
    const outer=u?1.711:m?1.278:1.078
    for(const s of [-1,1]){
      ball(phones,midnight,s*outer,0,0,.227,.447,.39)
      ball(phones,aqua,s*(outer+.133),0,0,.18,.358,.306)
      ball(phones,midnight,s*(outer+.261),0,0,.068,.193,.153)
      tube(phones,midnight,.092,[[s*outer,.17,0],[s*outer,.95,0],[s*outer*.57,u?1.14:m?1.81:1.526,0],[0,u?1.125:m?1.796:1.536,0]])
    }
    const scarf=wear.scarf=group(body,0,u?.637:m?2.167:2.731,.008)
    const radius=u?.447:m?.735:.779
    const loop=ring(scarf,coral,0,0,0,radius,.156);loop.rotation.x=pi/2;loop.scale.y=.921
    ball(scarf,coral,.253,-.057,radius,.206,.187,.191)
    for(const s of [-1,1]){
      box(scarf,coral,.256+s*.101,-.296,radius+.046,.19,.517,.093).rotation.z=s*.333
    }
    const pack=wear.pack=group(body,0,u?.227:m?1.688:2.109,u?-.457:-.684)
    if(u)pack.scale.setScalar(.74)
    ball(pack,0x225875,0,0,-.167,.711,.882,.477)
    ball(pack,0x3588a6,0,-.226,-.504,.546,.346,.216)
    box(pack,cream,0,.202,-.629,.276,.126,.05)
    for(const s of [-1,1]){
      tube(pack,0x225875,.087,[[s*.442,-.312,0],[s*.701,-.779,1.821],[s*.702,1.413,1.614],[s*.424,.523,-.112]])
    }
    // Props share a grip position and stay upright relative to the torso.
    const holder=group(root),grip=group(holder)
    const fan=items.fan=group(grip)
    ball(fan,cream,0,.194,0,.11,.436,.104)
    ball(fan,aqua,0,.307,.078,.047)
    const rotor=group(fan,0,.85,0)
    for(let h=0;h<4;h++){
      const axis=group(rotor);axis.rotation.z=h*pi/2
      ball(axis,aqua,.078,.207,0,.132,.179,.046).rotation.z=-.36
    }
    ring(fan,cream,0,.85,0,.411,.044)
    ball(fan,cream,0,.85,.049,.11)
    const phone=items.phone=group(grip)
    box(phone,midnight,0,.279,0,.549,.947,.116)
    box(phone,0x36779a,0,.29,.064,.477,.781,.018)
    box(phone,aqua,0,.464,.082,.393,.243,.018)
    for(const s of [-1,1])box(phone,cream,-.037,.202+s*.066,.083,.324,.043,.015)
    ball(phone,0x677187,0,-.143,.067,.027,.027,.009)
    box(phone,0x344259,-.141,.587,-.065,.184,.232,.026)
    for(const y of [.545,.636]){
      ball(phone,0x121d2f,-.141,y,-.084,.039,.039,.013)
      ball(phone,aqua,-.131,y+.009,-.097,.011,.011,.003)
    }
    const bottle=items.bottle=group(grip)
    const cyl=(g,col,y,r,h)=>mesh(g,new T.CylinderGeometry(r,r,h,24),col,0,y,0)
    cyl(bottle,0x159f9a,.293,.194,.887);cyl(bottle,cream,.314,.199,.31)
    ball(bottle,0x159f9a,0,.728,0,.194,.14,.194)
    cyl(bottle,midnight,.862,.137,.131)
    ball(bottle,0x1da299,0,.334,.2,.071,.087,.018)
    const glass=items.glass=group(grip)
    mesh(glass,new T.CylinderGeometry(.257,.193,.683,40),0xc95a16,0,.272,0)
    const shell=new T.MeshPhysicalMaterial({color:0x97edf8,transparent:true,opacity:.34,roughness:.14,depthWrite:false})
    mesh(glass,new T.CylinderGeometry(.296,.21,.84,40,1,true),shell,0,.34,0)
    for(const [y,r] of [[-.075,.206],[.755,.293]]){
      const rim=ring(glass,0xc0fff7,0,y,0,r,.02)
      rim.rotation.x=Math.PI/2
    }
    for(let i=0;i<3;i++){
      const ice=box(glass,0xffdfa9,.127*Math.sin(i*2.1),.623,.12*Math.cos(i*2.1),.165,.121,.162)
      ice.rotation.set(.2,i*.72,-.13)
    }
    tube(glass,coral,.026,[[-.09,.59,0],[-.11,.94,0],[-.265,1.137,0]])
    const broom=items.broom=group(grip)
    cyl(broom,0xca8043,.078,.063,2.798)
    cyl(broom,0x087b7e,1.404,.083,.202)
    ring(broom,0x087b7e,0,1.568,0,.077,.023)
    box(broom,0x087b7e,0,-1.366,0,.741,.151,.219)
    box(broom,cream,0,-1.393,0,.751,.037,.223)
    broom.userData.tips=[]
    for(let i=-6;i<=6;i++){
      const bristles=box(broom,i%2?0xe2992d:0xffc047,i*.061,-1.589,0,.066,.337,.183)
      bristles.rotation.z=i*.032
      for(const x of [-.033,.033])for(const z of [-.0915,.0915])
        broom.userData.tips.push(V(x,-.1685,z).applyQuaternion(bristles.quaternion).add(bristles.position))
    }
    const parcel=items.box=group(grip)
    box(parcel,0xc68a46,0,.282,0,.898,.684,.651)
    box(parcel,0xf3cf89,.043,.282,0,.181,.695,.661)
    box(parcel,cream,-.172,.279,.34,.341,.223,.014)
    for(let i=0;i<5;i++)box(parcel,midnight,-.28+i*.049,.264,.352,.022,.124,.012)
    const wand=items.wand=group(grip)
    cyl(wand,0x6e3923,.127,.064,1.953)
    cyl(wand,0xffb728,1.016,.102,.161)
    ring(wand,0xffb728,0,1.397,0,.302,.053)
    const crystal=mesh(wand,new T.OctahedronGeometry(.188),0xab65f4,0,1.396,0)
    const charm=items.jimat=group(grip)
    const gold=0xd5a34c
    ring(charm,gold,0,.49,.035,.31,.062)
    const amulet=mesh(charm,new T.OctahedronGeometry(.30),0x307e62,0,.49,0);amulet.scale.z=.35
    ball(charm,0xeadba2,0,.49,.13,.105,.16,.029)
    ring(charm,gold,0,.86,0,.09,.028)
    tube(charm,0xb54f35,.045,[[0,.18,0],[0,.03,.035],[.05,-.13,.04]])
    for(let i=-1;i<=1;i++)ball(charm,0xa8422e,.055*i,-.12,.03,.031,.12,.036)
    const hats={}
    const dress=addCostumes({T,mesh,ball,tube,group,box,ring,head,body,items,specs,wear,hats,grip,u,m})
    const adaptive=typeof makeAdaptiveGrip==='function'&&makeAdaptiveGrip({T,V,group,mesh,ball,anchor,alternate,holder,grip,skin:palette.skin,side:m?1:-1,small:u})
    const tmp=V()
    return {root,head,casting,holder,items,focus:adaptive.focus,restore:adaptive.restore,update(r,t,progress){
      const val=lookValues(id,r)
      for(const key of Object.keys(palette))palette[key].color.set(val[key])
      for(const [key,objects] of [['glasses',specs],['gear',wear],['hat',hats],['prop',items]]){
        for(const [name,g] of Object.entries(objects))g.visible=name===val[key]
      }
      dress(val,t,progress)
      holder.visible=val.prop!=='none'
      if(holder.visible){
        const point=root.worldToLocal(anchor.getWorldPosition(tmp))
        if(adaptive)adaptive.update(items[val.prop],val.prop,val.propSize,t,point)
        else{
          // Standalone film renderers retain their original hand rigs.
          grip.position.copy(point)
          grip.position.z+=val.prop==='box'?.295:.117
          grip.rotation.y=u?.155:m?-.214:.082
        }
        rotor.rotation.z=-t*12
        crystal.rotation.y=t*3
      }
    }}
  }
  const kits=Object.fromEntries(Object.entries(actors).map(([id,parts])=>[id,build(id,parts)]))
  function anchors(camera){
    const points={}
    for(const [id,{root,head,casting}] of Object.entries(kits)){
      if(!root.visible)continue
      const v=head.getWorldPosition(V()),q=v.clone().project(camera)
      const tip=v.addScaledVector(V(1,0,0).applyQuaternion(camera.quaternion),1).project(camera)
      if(q.z>=-1&&q.z<=1){
        const project=obj=>{const pos=obj.getWorldPosition(V()).project(camera);return [(pos.x+1)/2,(1-pos.y)/2]}
        points[id]={x:(q.x+1)/2,y:(1-q.y)/2,r:Math.abs(tip.x-q.x)/2,palm:project(casting),base:project(root)}
      }
    }
    return points
  }
  return {kits,anchors}
}
