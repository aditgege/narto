// Distances are scene units. Actors face +Z and walk on the X/Z plane.
function buildVillage({T,world,ball,mesh,group,shadow}){
  const village=group(world)
  const boxGeo=new T.BoxGeometry(1,1,1)
  function box(parent,color,x,y,z,w,h,d){
    const m=mesh(parent,boxGeo,color,x,y,z)
    m.scale.set(w,h,d)
    return m
  }
  // Village square with roads running in both axes. Four independent rows of
  // houses and vegetation surround the walkable area, including behind the lens.
  const leaf=new T.IcosahedronGeometry(1,0)
  const round=new T.SphereGeometry(1,10,7)
  const puff=(g,c,x,y,z,w,h,d)=>ball(g,c,x,y,z,w,h,d,round)
  const bush=(g,c,x,y,z,w,h,d)=>ball(g,c,x,y,z,w,h,d,leaf)
  const roofGeo=new T.CylinderGeometry(1.52,4.36,1.93,4)
  const trunks=new T.CylinderGeometry(.72,1,1,8)
  let seed=380
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const villageGround=group(village)
  box(villageGround,0x89ad54,0,-.245,0,165,.44,165)
  box(villageGround,0xc99566,0,-.059,0,134,.09,7.9)
  box(villageGround,0xc99566,0,-.055,0,7.9,.09,134)
  puff(villageGround,0xc99566,0,-.03,0,6,.009,6)
  const cloud=new T.MeshBasicMaterial({color:0xfffbee})
  const backdrop=group(village),clusters=[]
  for(let j=0;j<33;j++){
    const a=j*2*Math.PI/33,x=Math.sin(a),z=Math.cos(a)
    bush(backdrop,j%2?0x519281:0x689478,x*45,-1,z*45,13,8+rand()*10,12)
    bush(backdrop,j%2?0x488058:0x508c63,x*32,-1,z*32,10,4+rand()*5,10)
    if(j%3===0){
      const y=8+rand()*6
      for(let s=-2;s<=2;s++)puff(backdrop,cloud,x*39+z*s*1.55,y+rand()-.6*Math.abs(s),z*39-x*s*1.55,2.2,1.2+rand(),2.2)
    }
  }
  function tree(g,x,z,h){
    const trunk=mesh(g,trunks,0x70472f,x,h*.31,z);trunk.scale.set(.32,h*.62,.32)
    for(const s of [-1,1])box(g,0x70472f,x+s*.56,h*.46,z,.28,h*.38,.29).rotation.z=-s*.56
    for(let j=0;j<6;j++){
      const a=j*1.26
      bush(g,[0x4a8946,0x69a142,0x397740,0x76ac4a,0x498b46,0x86b743][j],x+(j===5?0:Math.sin(a)*1.4),h*(j===5?.88:.65)+.47*rand(),z+Math.cos(a)*1.2,2.14,1.7,2.13)
    }
    shadow(g,x,z,8,6,.29)
  }
  function house(g,n){
    const hut=group(g)
    box(hut,[0xeaba76,0x82b6a2,0xdeb18b,0xf2d18d][n%4],0,2.02,0,5.87,4.03,4.7)
    box(hut,0x946245,0,.329,0,5.99,.659,4.82)
    box(hut,0x6c3a28,0,1.64,2.389,1.473,3.28,.135)
    box(hut,0x905032,0,1.58,2.49,1.179,2.996,.08)
    puff(hut,0xffd375,.399,1.57,2.58,.086,.086,.086)
    for(let i=0;i<3;i++)box(hut,0xb68358,0,.068+.127*i,3.65-i*.357,2.21,.14,1.21)
    for(const s of [-1,1]){
      box(hut,0x763e28,s*2.967,2.169,0,.158,1.78,1.773)
      for(const d of [-1,1])box(hut,0x5191a8,s*3.061,2.16,d*.37,.072,1.465,.664)
      box(hut,0x723b26,s*2.84,2,2.35,.2,4,.2)
      box(hut,0x724730,s*1.81,2.215,2.392,1.43,1.83,.213)
      for(const k of [-1,1])box(hut,0x528793,s*1.81+.302*k,2.215,2.517,.511,1.53,.072)
      box(hut,0x75422c,s*1.81,1.28,2.53,1.68,.14,.32)
      box(hut,0x784632,s*2.42,1.763,3.51,.173,3.523,.173)
    }
    box(hut,0x914329,0,3.62,3.12,6.25,.185,1.91).rotation.x=.231
    const roof=mesh(hut,roofGeo,n%2?0xb94829:0x994029,0,4.85,0)
    roof.rotation.y=Math.PI/4;roof.scale.set(1.16,1,.984)
    box(hut,0x793524,0,3.881,0,7.39,.233,6.34)
    box(hut,0x713321,0,5.81,0,2.86,.218,2.36)
    for(let j=-3;j<=3;j++)box(hut,0xe7b467,j*.715,3.307,3.796,.405,.216,.079).rotation.z=Math.PI/4
    shadow(hut,0,2.189,9.873,5.714,.28)
  }
  // Batch solid geometry per lot to keep playback responsive.
  function batch(g){
    g.updateWorldMatrix(true,true)
    const inverse=g.matrixWorld.clone().invert(),byGeo=new Map()
    g.traverse(o=>{
      if(!o.isMesh||!o.material.isMeshStandardMaterial)return
      if(!byGeo.has(o.geometry))byGeo.set(o.geometry,[])
      byGeo.get(o.geometry).push(o)
    })
    for(const [geo,list] of byGeo){
      const instances=new T.InstancedMesh(geo,base,list.length)
      list.forEach((m,i)=>{
        instances.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inverse,m.matrixWorld))
        instances.setColorAt(i,m.material.color)
        m.removeFromParent()
      })
      g.add(instances)
    }
  }
  const base=new T.MeshLambertMaterial()
  for(let i=0;i<4;i++){
    const block=group(village);block.rotation.y=i*Math.PI/2
    for(const s of [-1,1]){
      const lot=group(block,s*10.5,0,-14.6)
      if((i+(s===1?1:0))%4!==2)house(lot,i+(s===1?1:0))
      else tree(lot,0,0,8.5)
      tree(lot,s*4.67,.34,6.96+rand()*2)
      tree(lot,-s*4.63,-4.38,8.158)
      for(let j=-5;j<=5;j++){
        if(Math.abs(j)<2)continue
        box(lot,0xa5673e,j*.924,.588,6.18,.181,1.24,.147)
        for(const y of [.46,.913])box(lot,0xb27841,j*.924,y,6.132,.927,.114,.11)
        bush(lot,j%2?0x64953b:0x739f42,j*.927,.21,6.527,.773,.583+rand()*.371,.732)
        if(j%2)puff(lot,0xffae27,j*.926,.769,6.83,.132,.132,.132)
      }
      batch(lot);clusters.push(lot)
      const far=group(block,s*18.03,0,-8.998)
      tree(far,0,0,7.12);tree(far,s*4,-.772,8.39)
      batch(far);clusters.push(far)
    }
    for(let j=0;j<62;j++){
      const x=(rand()>.5?1:-1)*(3+rand()*16),z=-4.03-rand()*.77
      if(Math.abs(x)>5){
        bush(block,j%2?0x60913e:0x789b47,x,.035,z,.11,.153+rand()*.18,.097)
        if(j%5===0)puff(block,j%3?0xffefc2:0xff9d20,x,.31,z,.118,.102,.103)
      }
      puff(block,0xb07a53,rand()*7-3.5,-.015,-rand()*23,.05+rand()*.117,.013,.052)
    }
  }
  batch(villageGround);batch(backdrop)
  // Keep a clear line of sight when the orbit camera passes a building.
  village.updateMatrixWorld(true)
  const centers=clusters.map(g=>g.getWorldPosition(new T.Vector3()))
  village.userData.view=(pos,target)=>{
    const line=pos.clone().sub(target);line.y=0
    clusters.forEach((g,i)=>{
      const v=centers[i].clone().sub(target);v.y=0
      const u=Math.max(0,Math.min(1,v.dot(line)/Math.max(.01,line.lengthSq())))
      g.visible=pos.y>15||u===0||v.addScaledVector(line,-u).length()>5.92
    })
  }
  // Merge the scattered verge plants and pebbles separately from the lots.
  for(const b of village.children.slice(2)){
    const scatter=group(b)
    for(const m of [...b.children])if(m.isMesh)scatter.add(m)
    batch(scatter)
  }
  return village
}

// Path length is sampled once per route. Body, feet and camera share the same arc.
const routeCache=new Map()
function routeFor(rig){
  const x=rig.x||0,z=rig.z||0
  const points=[[x,z],...(rig.via||[]),[rig.endX??x,rig.endZ??z]]
    .filter(([a,b],i,arr)=>!i||Math.hypot(a-arr[i-1][0],b-arr[i-1][1])>.001)
  const key=JSON.stringify(points)
  if(routeCache.has(key))return routeCache.get(key)
  let curve
  if(points.length>1){
    curve=new THREE.CatmullRomCurve3(points.map(([a,b])=>new THREE.Vector3(a,0,b)),false,'centripetal')
    curve.arcLengthDivisions=points.length*80
  }
  const length=curve?.getLength()||0
  const at=d=>curve?curve.getPointAt(Math.max(0,Math.min(1,d/length))):new THREE.Vector3(x,0,z)
  function heading(d){
    if(!curve)return 0
    const diff=at(d+.64).sub(at(d-.64))
    return Math.atan2(diff.x,diff.z)
  }
  const path={at,heading,length}
  if(routeCache.size>96)routeCache.clear()
  routeCache.set(key,path)
  return path
}
function mbahStance(r,action){
  if(action==='rise'||action==='sitDown')return action
  if(['walk','run','jump','crouch','stand'].includes(action)||routeFor(r).length>.001||['walk','run'].includes(r.gait))return 'stand'
  return action==='sit'?'sit':r.stance||'sit'
}
function animatePath(root,rig,p,kind,action='idle',duration=3,speed=1){
  const path=routeFor(rig),ubi=kind==='ubi'
  const length=kind?path.length:0
  const start=rig.start??0,end=rig.end??1
  const u=Math.max(0,Math.min(1,(p-start)/(end-start)))
  const run=action==='run'||(action!=='walk'&&rig.gait==='run')
  const inPlace=length<.001&&(run||action==='walk'||rig.gait==='walk')
  const stride=(ubi?.76:1.03)*(run?1.32:1)
  const count=Math.max(2,Math.round(length/stride)+1)
  const tick=inPlace?u*duration*(end-start)*speed*(run?3.65:2.03):u*count
  const step=length/(count-1)
  const distance=step*(tick<1?.5*tick*tick:tick>count-1?count-1-.5*(count-tick)**2:tick-.5)
  const center=path.at(distance)
  const angle=rig.yaw===undefined?path.heading(distance):rig.yaw*Math.PI/180
  const sin=Math.sin(angle),cos=Math.cos(angle)
  root.position.add(center)
  root.rotation.y=angle
  const smooth=v=>v*v*(3-2*v)
  const weight=inPlace?smooth(Math.min(1,u*10,(1-u)*10)):smooth(Math.min(1,tick,count-tick,length/.8))
  const scale=inPlace?weight:Math.min(1,step/stride)
  const progress=Math.max(0,(p-(rig.delay||0))/(1-(rig.delay||0)))
  const phase=Math.min(1,progress*duration*(1-(rig.delay||0))/Math.min(1.14,duration*(1-(rig.delay||0))))
  const airborne=Math.max(0,Math.min(1,(phase-.2)/.56))
  const leap=action==='jump'?4*airborne*(1-airborne):0
  const dip=x=>Math.max(0,1-Math.abs(x))**2
  const tuck=action==='jump'?.33*(dip((phase-.14)/.14)+dip((phase-.82)/.16)):action==='crouch'?.54*smooth(Math.min(1,progress*4,(1-progress)*4)):0
  const vertical=leap*(ubi?.94:1.12)-tuck
  const sprint=run?weight:0
  const rhythm=Math.PI*tick
  const swing=Math.sin(rhythm-Math.PI*.5)*weight*scale
  const sway=-Math.sin(rhythm)*weight*(ubi?.119:.067)
  // A planted foot stays at a fixed *world* coordinate until its next swing.
  function contact(n,s){
    const d=Math.max(0,Math.min(length,n*step))
    const yaw=rig.yaw===undefined?path.heading(d):angle
    const stride=d>.00001&&d<length-.00001
    const width=ubi?(stride?.63:.60):(stride?.289:.405)
    const pos=path.at(d)
    pos.x+=s*width*Math.cos(yaw);pos.z-=s*width*Math.sin(yaw)
    return {pos,yaw}
  }
  function foot(s){
    const first=s>0?0:1
    const n=first+2*Math.floor((tick-first+(run?.127:0))/2)
    const from=contact(n-1,s),to=contact(n+1,s)
    const f=Math.max(0,Math.min(1,run?(tick-n+.127)/1.254:(tick-n-.068)/.863))
    const lift=Math.sin(f*Math.PI)**1.6*scale
    const offset=from.pos.lerp(to.pos,smooth(f)).sub(center)
    const delta=to.yaw-from.yaw
    const yaw=from.yaw+Math.atan2(Math.sin(delta),Math.cos(delta))*smooth(f)-angle
    const height=(ubi?.193:.277)*(run?2.42:1)*lift*(run?weight:1)
    const cycle=inPlace?-s*Math.cos(rhythm)*scale*stride*.51:0
    return {x:offset.x*cos-offset.z*sin,y:height+leap*(ubi?1.09:1.29),
      z:offset.x*sin+offset.z*cos+cycle-.25*leap-.27*sprint*lift,
      yaw,pitch:(run?.66:.27)*lift*Math.cos(f*Math.PI)*(run?weight:1)+.24*leap}
  }
  const bob=vertical+weight*scale*(run?.18*Math.cos(rhythm)**2-.083:.065*Math.sin(rhythm)**2-.042)
  return {foot,weight,swing,sway,bob,angle,sprint,leap,tuck,vertical}
}

// Two segments meeting at a knee with the bend plane facing forward.
function kneeAt(hip,ankle,bend,segment){
  const axis=ankle.clone().sub(hip),dist=axis.length()
  axis.normalize()
  bend.addScaledVector(axis,-bend.dot(axis)).normalize()
  return hip.clone().lerp(ankle,.5).addScaledVector(bend,Math.sqrt(Math.max(.002,segment*segment-dist*dist*.25)))
}
