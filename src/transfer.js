// One object in world space. All poses are evaluated from absolute clip time.
const transferModes={
  give:['Ambil → serahkan → bawa',0,8.4],
  deliver:['Ambil → serahkan → taruh',0,10],
  take:['Ambil dan bawa',0,3.4],
  pass:['Serahkan dari tangan',3.15,8.4],
  place:['Taruh dari tangan',7.85,10],
  move:['Ambil dan taruh sendiri',0,10],
  inspect:['Lihat benda dekat',0,3.4],
  tossCatch:['Lempar dan tangkap',0,3.4],
  drop:['Jatuhkan benda',0,3.4],
  float:['Lepas dan levitasi',0,4.4],
  sip:['Minum',0,3.8],
  bite:['Gigit dan makan wafer',0,3.8],
  resize:['Susut dan membesar',0,4.4]
}
const propPaceV2={give:5.8,deliver:7.2,take:2.1,pass:3.3,place:1.5,move:6.0,inspect:1.7,tossCatch:2.1,drop:1.65,float:2.45,sip:2.55,bite:2.55,resize:2.5};
const soloPropModes=['inspect','tossCatch','drop','float','sip','bite','resize'];
const needsSource=mode=>!soloPropModes.includes(mode)&&transferModes[mode][1]===0;
const transferFurniture=['kulkas','rakWarung','etalase']
function transferSet(source,target,ground){
  const sc=warungSet(ground)
  sc.items=sc.items.filter(o=>o.z<=-4||['kios','pelataran','house','light','shop','tree'].includes(o.type))
  for(const [type,x] of [[source,-3.38],[target,3.88]]){
    if(!type)continue
    const shelf=type!=='etalase'
    sc.items.push({...sceneAsset(type,0),x,z:shelf?-1.5:-1.34,scale:shelf?1:.81,yaw:0})
  }
  return sc
}
function transferClip(opts={},extras=[]){
  const {mode='give',prop='bottle',from='jaka',to='ubi',size=100,walk=true,ground='warungMalam',pace='legacy'}=opts
  if(!Object.hasOwn(transferModes,mode))throw Error('Pilih aksi benda.')
  const [,a,b]=transferModes[mode],pair=['give','deliver','pass'].includes(mode)
  const ids=pair?[from,to]:[from]
  const bases=ids.filter(id=>!id.startsWith('guest'))
  const cam=Object.keys(cast).find(k=>cast[k].length===bases.length&&bases.every(id=>cast[k].includes(id)))
  const source=needsSource(mode)?opts.source||'kulkas':null,target=b===10?opts.target||'etalase':null
  if(source&&!transferFurniture.includes(source)||target&&!transferFurniture.includes(target))throw Error('Pilih rak, kulkas, atau etalase.')
  const scenery=transferSet(source,target,ground)
  const transfer={mode,prop,from,to:pair?to:from,size,walk:soloPropModes.includes(mode)?false:walk,
    source:source?scenery.items.length-1-Number(!!target):null,target:target?scenery.items.length-1:null}
  const rig={}
  const people=checkExtras(structuredClone(extras))
  for(const [i,id] of ids.entries()){
    const r={x:i?1.66:soloPropModes.includes(mode)?0:mode==='place'?2.48:-1.66,z:i?.29:.24}; if(soloPropModes.includes(mode)){Object.assign(r,{emotionFrom:'neutral',emotion:({tossCatch:'shock',drop:'shock',float:'joy',inspect:'confused',sip:'relieved',bite:'joy',resize:'shock'})[mode],emotionStart:.22,emotionEnd:.46,emotionStrength:.82})}
    if(id.startsWith('guest')){
      const person=people[Number(id.slice(5))]
      if(!person)throw Error('Tokoh buatan tidak ada di klip.')
      person.action='idle'
      person.rig={...person.rig,...r,prop:'none'}
    }else rig[id]=r
  }
  return {set:'customworld',cam,rig,extras:people,scenery,mbah:'stand',transfer,duration:pace==='v2'?propPaceV2[mode]??b-a:b-a,angle:1,pitch:12,speaker:from}
}
function checkTransfer(c){
  const d=c.transfer
  if(c.sale||c.set!=='customworld'||!d||typeof d!=='object'||!Object.hasOwn(transferModes,d.mode))throw Error('Aksi benda membutuhkan set 3D dan mode yang sesuai.')
  const ids=[...cast[c.cam],...c.extras.map((_,i)=>'guest'+i)]
  if(!ids.includes(d.from)||!ids.includes(d.to))throw Error('Tokoh aksi benda harus ada di layar.')
  if((d.from!==d.to)!==['give','deliver','pass'].includes(d.mode))throw Error('Periksa pemberi dan penerima.')
  if(!Object.hasOwn(lookLibrary.prop,d.prop)||d.prop==='none'||!Number.isFinite(d.size)||d.size<70||d.size>135||typeof d.walk!=='boolean')throw Error('Pilih benda dan ukuran 70–135%.')
  if(d.mode==='sip'&&!['coffeeCup','glass','bottle','elixir'].includes(d.prop))throw Error('Pilih minuman untuk aksi minum.');
  if(d.mode==='bite'&&d.prop!=='waferBite')throw Error('Pilih Wafer cokelat untuk aksi gigit.');
  if(d.mode==='tossCatch'&&!['rupiah500','wrappedCandy','coin','clover','chronalCell'].includes(d.prop))throw Error('Pilih benda kecil untuk lempar-tangkap.');
  if(soloPropModes.includes(d.mode)&&(d.source!==null||d.target!==null))throw Error('Aksi satu tokoh tidak memakai rak.');
  const [,a,b]=transferModes[d.mode]
  for(const [index,needed] of [[d.source,needsSource(d.mode)],[d.target,b===10]]){
    if(!needed&&index===null)continue
    if(!Number.isInteger(index)||!transferFurniture.includes(c.scenery.items[index]?.type))throw Error('Rak, etalase atau kulkas untuk aksi benda tidak tersedia.')
  }
  return {mode:d.mode,prop:d.prop,from:d.from,to:d.to,size:d.size,walk:d.walk,source:d.source,target:d.target}
}

function buildTransfer({T,V,world,group,mesh,tube,ball,kit}){
  const root=group(world),object=group(root),up=V(0,1,0)
  root.name='Aksi benda';root.visible=false
  object.name='Barang bergerak'
  const models=new Map(),hidden=[]
  const qYaw=a=>new T.Quaternion().setFromAxisAngle(up,a)
  function mute(m){if(m?.visible){hidden.push(m);m.visible=false}}
  function reset(){
    for(const m of hidden)m.visible=true
    hidden.length=0
    root.visible=false
  }
  function makeArm(side){
    const holder=group(root)
    holder.name=side<0?'Genggam awal':'Genggam akhir'
    const hand=makeAdaptiveGrip({T,V,group,mesh,ball,holder,skin:0xffffff,side,small:false})
    const sleeve=tube(root,0xffffff,f=>(1-f)*holder.userData.thickness+.108)
    const cuff=ball(root,0xffffff,0,0,0,.114)
    return {holder,hand,sleeve,cuff}
  }
  const arms=[makeArm(-1),makeArm(1)]
  function plan(c,p){
    const d=c.transfer
    if(!d)return
    const [,start,end]=transferModes[d.mode]
    const time=start+p*(end-start)
    const s=(a,b)=>{const u=T.MathUtils.clamp((time-a)/(b-a),0,1);return u*u*(3-2*u)}
    const pair=d.from!==d.to,place=end===10,solo=d.mode==='move'
    const rig=id=>id.startsWith('guest')?c.extras[Number(id.slice(5))].rig:c.rig[id]||{}
    const station=index=>{
      if(index===null)return
      const o=c.scenery.items[index],counter=o.type==='etalase',yaw=o.yaw*Math.PI/180
      const front=V(Math.sin(yaw),0,Math.cos(yaw))
      const pos=V(o.x,(counter?2.396:1.484)*o.scale,o.z).addScaledVector(front,(counter?.31:.494)*o.scale)
      return {pos,front,counter}
    }
    const source=station(d.source),dest=station(d.target)
    const tracks={}
    for(const id of new Set([d.from,d.to])){
      const r=rig(id),left=id===d.from,owner=id===d.to
      const x=r.x??(left?-1.66:1.66),z=r.z??.24
      const moving=owner&&!soloPropModes.includes(d.mode)&&d.mode!=='place'&&d.mode!=='take'&&(d.walk||place)
      let ex=x,ez=z
      if(moving){
        ex=place?dest.pos.x-1.31:r.endX??x+.58
        ez=place?dest.pos.z+1.32:r.endZ??z+3.64
      }
      tracks[id]={x,z,ex,ez,r}
    }
    const a=tracks[d.from],b=tracks[d.to]
    const mid=V((a.x+b.x)/2,2.28,(a.z+b.z)/2+.85)
    const pointAt=(x,z,v)=>Math.atan2(v.x-x,v.z-z)
    const angleMix=(x,y,u)=>x+Math.atan2(Math.sin(y-x),Math.cos(y-x))*u
    function walk(root,id,kind){
      const data=tracks[id]
      if(!data)return
      const {x,z,ex,ez,r}=data
      const giver=id===d.from,owner=id===d.to
      const meet=pair?pointAt(x,z,mid):0
      let yaw=soloPropModes.includes(d.mode)?(r.yaw??0)*Math.PI/180:giver&&source?T.MathUtils.lerp(pointAt(x,z,source.pos),meet,s(1.76,3.23)):meet
      const moving=ex!==x||ez!==z
      const heading=moving?Math.atan2(ex-x,ez-z):0
      const leave=solo?3.2:5.05,begin=solo?3.95:5.96
      if(owner){
        yaw=angleMix(yaw,heading,s(leave,begin))
        if(place)yaw=angleMix(yaw,pointAt(ex,ez,dest.pos),d.mode==='place'?1:s(7.5,8.42))
      }else yaw=angleMix(yaw,.29,s(5.1,6.2))
      const u=T.MathUtils.clamp((time-begin)/(8.07-begin),0,1)
      root.position.set(0,0,0)
      const path={x,z,endX:ex,endZ:ez,yaw:yaw*180/Math.PI}
      if(moving&&!place&&r.via?.length)path.via=r.via
      data.walk=animatePath(root,path,u,kind,'idle',8.07-begin,1)
      return data.walk
    }
    return {s,time,tracks,source,dest,mid,walk,pair,place}
  }

  function poseSolo(c,state,actor,model,box){
    const d=c.transfer,p=(state.time-transferModes[d.mode][1])/(transferModes[d.mode][2]-transferModes[d.mode][1]);
    const clamp=x=>T.MathUtils.clamp(x,0,1),ease=x=>(x=clamp(x),x*x*(3-2*x));
    const s=(a,b)=>ease((p-a)/(b-a)),wave=(a,b,c,d)=>s(a,b)*(1-s(c,d));
    const side=1,scale=d.size/100,by=actor.ubi?1.62:actor.mbah?1.94:2.10;
    const origin=actor.root.localToWorld(V(.70,by,.99));
    const bodyQ=actor.root.getWorldQuaternion(new T.Quaternion());
    const shoulder=actor.torso.localToWorld(V(actor.ubi?.321:actor.mbah?.61:.492,actor.ubi?.5:actor.mbah?2.12:2.47,actor.ubi?.04:0));
    const gripY=(model.userData.gripY??(box.max.y+box.min.y)*.5)*scale;
    const floorY=-box.min.y*scale+.012;
    const hold=origin.clone().sub(V(0,gripY,0));
    const q=bodyQ.clone(),wristQ=bodyQ.clone();
    const pos=hold.clone(),handAnchor=hold.clone();
    let open=0,owned=true,showBite=true,fitSize=d.size;
    const tilt=(x=0,y=0,z=0)=>q.copy(bodyQ).multiply(new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ')));
    if(d.mode==='inspect'){
      const lift=wave(.05,.37,.73,.98);
      const point=actor.root.localToWorld(V(.53,by+.72,1.11)).sub(V(0,gripY,0));
      pos.lerp(point,lift);tilt(-.14*lift,.50*lift*Math.sin(p*6),-.16*lift);
      actor.head.rotation.x+=.075*lift;actor.head.rotation.z-=.07*lift;
    }else if(d.mode==='tossCatch'){
      const launch=.31,land=.69,air=clamp((p-launch)/(land-launch));
      const prep=wave(.04,.18,.27,launch);
      const tossed=wave(.20,launch,land,.84);
      const catchDip=wave(land,.74,.83,.95);
      pos.y+=-.30*prep+.32*tossed-.22*catchDip;
      handAnchor.copy(pos);
      if(p>launch&&p<land){
        owned=false;open=1;
        const arch=4*air*(1-air);pos.y+=2.16*arch;pos.add(V(.49*arch,0,.56*arch).applyQuaternion(bodyQ));
        // Flip around the center, not around the mesh's authored origin.
        const pivot=V((box.min.x+box.max.x)*scale/2,(box.min.y+box.max.y)*scale/2,(box.min.z+box.max.z)*scale/2);
        const spin=new T.Quaternion().setFromEuler(new T.Euler(air*Math.PI*4,air*Math.PI*2,0));
        q.multiply(spin);pos.add(pivot.clone().applyQuaternion(bodyQ)).sub(pivot.clone().applyQuaternion(q));
      }else open=wave(.265,launch,land,.765);
      actor.head.rotation.x-=.17*tossed;
    }else if(d.mode==='drop'){
      const release=.34,v=clamp((p-release)/.38),lower=wave(.10,.32,.35,.80);
      pos.y+=.22*lower;handAnchor.copy(pos);
      if(p>=release){
        owned=false;open=wave(.27,.39,.82,.99);
        const y0=hold.y+.22;pos.y=Math.max(floorY,y0+(floorY-y0)*v*v);
        const b=clamp((p-.72)/.22);pos.y+=.14*Math.sin(b*Math.PI*2)**2*(1-b);
        tilt(.04*Math.sin(v*9),v*Math.PI*2,.22*Math.sin(v*Math.PI)); for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z])pos.y=Math.max(pos.y,-V(x,y,z).multiplyScalar(scale).applyQuaternion(q).y+.012);
      }
      actor.head.rotation.x+=.20*s(.38,.78);
    }else if(d.mode==='float'){
      const hover=wave(.14,.39,.72,.95);
      handAnchor.copy(pos);owned=hover<.025;open=hover;
      pos.y+=hover*(.98+.12*Math.sin(p*24));pos.add(V(.42*hover,0,.25*hover).applyQuaternion(bodyQ));tilt(0,hover*.75*Math.sin(p*9),hover*.16*Math.sin(p*13));
      actor.head.rotation.x-=.09*hover;
    }else if(d.mode==='resize'){
      const change=wave(.08,.36,.70,.96);const pulse=wave(.38,.57,.69,.88);const ratio=Math.max(.52,1-.46*change+.77*pulse);
      fitSize=Math.round(d.size*ratio/2)*2;object.scale.setScalar(fitSize/100);pos.y+=gripY*(1-fitSize/d.size);
      actor.head.rotation.x+=.08*change;
    }else{
      // Sip or bite: use the real face transform and prop top contact;
      // the wrist stays on the object. Contact is computed every frame.
      const lift=wave(.08,.39,.65,.94);
      const mouth=actor.head.localToWorld(V(0,actor.ubi?-.15:actor.mbah?-.45:-.50,actor.ubi?1.28:actor.mbah?1.04:.92));
      const forward=V(0,0,1).applyQuaternion(bodyQ);
      const tip=mouth.addScaledVector(forward,d.mode==='sip'?.115:.12);
      tip.y-=d.mode==='sip'?.062:.044;
      tilt(d.mode==='sip'?-.78*lift:-.24*lift,0,-.05*lift);
      const top=V(0,box.max.y*scale,0).applyQuaternion(q);
      pos.lerp(tip.sub(top),lift);
      actor.head.rotation.x+=.085*lift;
      if(d.mode==='bite'){
        showBite=p<.50;
        const nibble=wave(.49,.54,.56,.88);
        actor.head.rotation.z+=.023*nibble*Math.sin(p*62);
      }
    }
    if(actor.mouth&&(d.mode==='bite'||d.mode==='sip')){
      const still={speaking:0,open:0,round:0,spread:0,press:0};
      const reach=wave(.18,.39,.59,.81),chew=d.mode==='bite'?wave(.50,.57,.81,.91)*(.14+.12*(.5+.5*Math.sin(p*70))):0;
      actor.mouth(still,d.mode==='bite'?.45:.28,0,Math.max(chew,d.mode==='bite'?.52*wave(.25,.44,.49,.56):.14*reach),d.mode==='sip'?.75*reach:.14*chew);
    }
    // Hide the top edible segment deterministically, including reverse scrub.
    model.traverse(node=>{if(node.name==='bite-piece')node.visible=showBite});
    object.rotation.setFromQuaternion(q);object.position.copy(pos);
    const {holder,hand,sleeve,cuff}=arms[0];arms[1].holder.visible=arms[1].sleeve.visible=arms[1].cuff.visible=false;
    holder.visible=sleeve.visible=cuff.visible=true;
    for(const m of actor.hide(side))mute(m);
    const wrist=hand.contact(model,d.prop,fitSize,0);
    // Limit reach before posing the arm rather than stretching the sleeve.
    const armOrigin=owned?object.position:handAnchor;
    const target=wrist.clone().applyQuaternion(owned?q:wristQ).add(armOrigin);
    const delta=target.clone().sub(shoulder);
    const maxReach=actor.ubi?1.35:actor.mbah?1.70:1.55;
    if(delta.length()>maxReach){const adjust=delta.setLength(maxReach).add(shoulder).sub(target);
      target.add(adjust);if(owned)object.position.add(adjust);
    }
    holder.position.copy(target);holder.quaternion.copy(owned?q:wristQ);
    hand.articulate(open,actor.skin);
    const axis=target.clone().sub(shoulder),length=axis.length();
    axis.normalize();
    const pole=V(.63,-1,-.24).applyQuaternion(bodyQ);
    pole.addScaledVector(axis,-pole.dot(axis)).normalize();
    const elbow=shoulder.clone().lerp(target,.49).addScaledVector(pole,.19+.42/(1+Math.exp(5*(length-1.18))));
    const outer=V(-.13,-.11,-.25).applyQuaternion(holder.quaternion).add(target);
    sleeve.material=cuff.material=actor.cloth;
    holder.userData.thickness=actor.ubi?.001:actor.mbah?.128:.10;
    sleeve.bend(shoulder,elbow,elbow.clone().lerp(outer,.58),target);cuff.position.copy(target);
    return {target:actor.root.localToWorld(V(0,2.55,0)),size:.6,owner:owned?d.from:null,phase:d.mode,reach:target.distanceTo(shoulder)};
  }
  function pose(c,state,actors){
    if(!state)return
    root.visible=true
    const d=c.transfer,{s,time,tracks,source,dest,mid,pair,place}=state
    const first=actors[d.from],last=actors[d.to],scale=d.size/100
    if(!models.has(d.prop)){
      const model=kit.kits.jaka.items[d.prop].clone()
      model.visible=true;model.rotation.set(0,0,0);model.position.set(0,0,0)
      model.updateMatrixWorld(true)
      const box=new T.Box3().setFromObject(model,true)
      models.set(d.prop,{model,box})
      object.add(model)
    }
    const {model,box}=models.get(d.prop)
    for(const m of object.children)m.visible=m===model
    object.scale.setScalar(scale)
    model.traverse(node=>{if(node.name==='bite-piece')node.visible=true});
    if(soloPropModes.includes(d.mode))return poseSolo(c,state,first,model,box);
    const radius=Math.max(.16,(box.max.x-box.min.x)*scale/2)
    const centre=(box.max.y+box.min.y)*scale/2
    const restY=-box.min.y*scale
    const long=restY>1.12
    const handleY=long?0:centre
    const origin=(station,offset=0)=>{
      const pos=station.pos.clone().addScaledVector(station.front,offset)
      pos.y=(long?0:pos.y)+restY+.004
      if(long)pos.addScaledVector(station.front,.88)
      return pos
    }
    const yawOf=root=>root.rotation.y
    const carry=(person,id,side)=>{
      const gait=tracks[id].walk
      const high=person.ubi?1.65:person.mbah?1.94:2.07
      const rel=V(side*(.74+.05*gait.swing),high+.42*gait.bob,1.25+.077*gait.swing+Math.max(0,radius-.32))
      const pos=person.root.localToWorld(rel)
      pos.y=Math.max(restY+.075,pos.y-handleY)
      return pos
    }
    const send=carry(first,d.from,1),receive=carry(last,d.to,-1)
    const meeting=mid.clone()
    meeting.y=Math.max(restY+.17,(first.ubi||last.ubi?2.08:2.35)-handleY)
    const position=object.position
    const blend=(a,b,t,arc=0)=>{
      position.copy(a).lerp(b,t)
      position.y+=4*t*(1-t)*arc
    }
    // Pull clear of the shelf before turning. Both grips coincide with
    // the same stationary object during the exchange.
    if(source&&time<3.15){
      const pull=s(1.31,2.04)
      const out=origin(source,pull*.93)
      out.y+=.117*s(1.24,1.55)
      blend(out,send,s(1.9,3.15),.12)
    }else if(pair&&time<4.8)blend(send,meeting,s(3.21,4.13),.105)
    else if(pair)blend(meeting,receive,s(4.96,5.92),.093)
    else position.copy(send)
    if(place&&time>=8){
      const down=origin(dest,(1-s(8.67,9.21))*.83)
      down.y+=.145*(1-s(9.05,9.31))
      blend(pair?receive:send,down,s(8.07,8.89),.16)
    }
    const slope=Math.atan2(-(tracks[d.to].z-tracks[d.from].z),tracks[d.to].x-tracks[d.from].x)
    let angle=yawOf(first.root)-.67
    if(pair){
      angle=T.MathUtils.lerp(angle,slope,s(3.14,4.06))
      angle=T.MathUtils.lerp(angle,yawOf(last.root)+.67,s(4.99,5.98))
    }
    object.rotation.set(0,angle,0)
    const jointY=pair&&['bottle','glass','broom','wand','hammer','pan','mic','scepter','scanner'].includes(d.prop)?.19:0
    for(let i=0;i<2;i++){
      const {holder,hand,sleeve,cuff}=arms[i]
      const enabled=i===0||pair
      holder.visible=sleeve.visible=cuff.visible=enabled
      if(!enabled)continue
      const actor=i?last:first,id=i?d.to:d.from,side=i?-1:1
      const {root:body,torso,skin,cloth,ubi,mbah}=actor
      for(const m of actor.hide(side))mute(m)
      const height=ubi?.5:mbah?2.12:2.47
      const shoulder=torso.localToWorld(V(side*(ubi?.321:mbah?.61:.492),height,ubi?.04:0))
      const wrist=hand.contact(model,d.prop,d.size,side*jointY)
      const approach=i?s(3.26,3.94):source?s(.06,.88):1
      const depart=!i&&pair?s(4.89,5.7):place?s(9.68,10):0
      const reach=approach*(1-depart)
      const slideIn=i?s(3.94,4.15):source?s(.88,1.04):1
      const slideOut=!i&&pair?s(4.69,4.89):place?s(9.53,9.68):0
      const slide=1-slideIn*(1-slideOut)
      const close=i?s(4.15,4.38):source?s(1.04,1.24):1
      const release=!i&&pair?s(4.51,4.69):place?s(9.33,9.53):0
      const open=1-close*(1-release)
      const relaxed=body.localToWorld(V(side*.92,ubi?1.31:1.61,.49))
      const away=V(-side*.31*slide,0,-.06*slide)
      const goal=wrist.add(away).applyQuaternion(object.quaternion).add(position)
      holder.position.copy(relaxed).lerp(goal,reach)
      holder.position.y+=.195*4*reach*(1-reach)
      const rest=body.getWorldQuaternion(new T.Quaternion()).multiply(qYaw(-side*.91))
      holder.quaternion.copy(rest).slerp(object.quaternion,reach)
      hand.articulate(open*(.32+.68*reach),skin)
      const aim=holder.position
      const axis=aim.clone().sub(shoulder)
      const length=axis.length()
      axis.normalize()
      const pole=V(side*.63,-1,-.24).applyQuaternion(body.quaternion)
      pole.addScaledVector(axis,-pole.dot(axis)).normalize()
      const elbow=shoulder.clone().lerp(aim,.49).addScaledVector(pole,.21+.52/(1+Math.exp(5*(length-1.28))))
      const outer=V(-side*.13,-.11,-.25).applyQuaternion(holder.quaternion).add(aim)
      sleeve.material=cuff.material=cloth
      holder.userData.thickness=ubi?.001:mbah?.128:.1
      sleeve.bend(shoulder,elbow,elbow.clone().lerp(outer,.58),aim)
      cuff.position.copy(aim)
      actor.head.rotation.x+=.145*reach
    }
    return {target:position.clone().add(V(0,handleY,0)),size:Math.max(radius*2,.6),owner:time<4.51?d.from:d.to}
  }
  return {plan,pose,reset}
}
