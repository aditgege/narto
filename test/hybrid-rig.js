// Local axes: Y up, +Z toward the camera. All dimensions in scene units.
const buildStage = canvas => {
  const T = THREE, V = (x=0,y=0,z=0)=>new T.Vector3(x,y,z), pi=Math.PI
  const renderer = new T.WebGLRenderer({canvas, antialias:true, preserveDrawingBuffer:true,alpha:true})
  renderer.setClearColor(0,0)
  const world=new T.Scene(), lens=new T.PerspectiveCamera(42,1,.09,145), camera=new T.OrthographicCamera(-5,5,3,-3,.01,80)
  const group=(parent,x=0,y=0,z=0)=>{
    const g=new T.Group(); parent.add(g); g.position.set(x,y,z);return g
  }
  const materials=new Map()
  function mat(color) {
    if (color.isMaterial) return color
    if (!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({color,roughness:.79}))
    return materials.get(color)
  }
  function mesh(g,geo,col,x,y,z){
    const m=new T.Mesh(geo,mat(col));m.position.set(x,y,z);g.add(m);return m
  }
  const sphere=new T.SphereGeometry(1,32,20)
  function ball(g,col,x,y,z,a,b=a,c=a,geo=sphere){
    const m=mesh(g,geo,col,x,y,z);m.scale.set(a,b,c);return m
  }
  const dark=0x231724, white=0xfffbee, lime=0xb3df28, lid=0x98c61e, skin=0xe79a55,
    hair=0xfff1d5, ink=0x292027, orange=0xff750e, brown=0x68321c,blue=0x2854bd
  const up=V(0,1,0)
  // A deformable tapered tube on a quadratic or cubic Bezier curve.
  // Reuse the vertex buffers when a limb moves.
  function tube(g,col,r,points,n=18){
    const sides=12, geo=new T.BufferGeometry(), ids=[]
    const attr=new T.BufferAttribute(new Float32Array((n+1)*sides*3),3)
    geo.setAttribute('position',attr)
    for(let j=0;j<n;j++)for(let i=0;i<sides;i++){
      const a=j*sides+i,b=j*sides+(i+1)%sides
      ids.push(a,b,a+sides,b,b+sides,a+sides)
    }
    geo.setIndex(ids)
    const m=mesh(g,geo,col,0,0,0);m.frustumCulled=false
    m.bend=(...pts)=>{
      const curve=pts.length===3?new T.QuadraticBezierCurve3(...pts):new T.CubicBezierCurve3(...pts)
      let normal=V(0,0,1)
      for(let j=0;j<=n;j++){
        const t=j/n,p=curve.getPoint(t),v=curve.getTangent(t)
        if(Math.abs(v.dot(normal))>.997)normal=V(1,0,0)
        const a=normal.cross(v).normalize(), b=V().crossVectors(v,a)
        normal=b.clone()
        const rad=typeof r==='function'?r(t):r
        for(let i=0;i<sides;i++){
          const angle=i*2*pi/sides, dx=rad*Math.cos(angle),dy=rad*Math.sin(angle)
          attr.setXYZ(j*sides+i,p.x+a.x*dx+b.x*dy,p.y+a.y*dx+b.y*dy,p.z+a.z*dx+b.z*dy)
        }
      }
      attr.needsUpdate=true; geo.computeVertexNormals()
    }
    if(points)m.bend(...points.map(p=>V(...p)))
    return m
  }
  function stick(m,a,b){
    m.position.lerpVectors(a,b,.5)
    m.scale.y=a.distanceTo(b)/2+.09
    m.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize())
  }
  function lathe(g,col,profile,depth=1){
    const m=mesh(g,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),48),col,0,0,0)
    m.scale.z=depth; return m
  }
  // Soft contact shadows are independent of stage colour.
  const sm=document.createElement('canvas');sm.width=sm.height=128
  const sc=sm.getContext('2d'), grad=sc.createRadialGradient(64,64,0,64,64,64)
  for(const [a,b] of [[0,1],[.35,.64],[.7,.15],[1,0]])grad.addColorStop(a,'rgba(255,255,255,'+b+')')
  sc.fillStyle=grad;sc.fillRect(0,0,128,128)
  const shadowMap=new T.CanvasTexture(sm)
  function shadow(g,x,z,w,h,opacity){
    const m=mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({transparent:true,map:shadowMap,color:0x622f1e,opacity,depthWrite:false}),x,.003,z)
    m.rotation.x=-pi/2
    return m
  }
  const hemi=new T.HemisphereLight(0xfff8ee,0xffd5c2,1.39)
  world.add(hemi)
  function light(color,x,y,z,power){
    const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);world.add(l)
  }
  light(0xfff6e7,-4,7,4,2.19);light(0xffedcb,3,4,-5,3.55);light(0xe2ecff,5,2,2,.45)
  const stageLights=world.children.filter(o=>o.isDirectionalLight),stagePowers=stageLights.map(o=>o.intensity)
  const eyes=[]
  const cap=new T.SphereGeometry(1,32,18,0,pi*2,0,pi*.53)
  function eye(parent,x,y,z,w,h,d,color,dir,angle){
    const pivot=group(parent,x,y,z)
    pivot.rotation.y=angle
    const e=group(pivot)
    ball(e,white,0,0,0,w,h,d)
    const pupil=ball(e,dark,0,-h*.21,d,w*.125,w*.143,.038)
    // Rotate Mbah's cap in unit-sphere space before applying the eye's
    // nonuniform scale. A rotating flattened cap would cut through the sclera.
    const socket=group(e);socket.scale.set(w,h,d)
    const top=ball(socket,color,0,0,0,1.045,1.045,1.045,cap)
    const edge=ball(socket,dir===1?0x55720b:0x733515,0,-.09,0,1.047,.047,1.047)
    eyes.push({sclera:e.children[0],e,pivot,pupil,top,edge,dir,w,h,d,x})
  }

  // Ubi: planted sandals, flexible knees and arms, separate head pivot.
  const U=group(world,-2.32,0,.02),body=group(U),H=group(body)
  const headGeo=new T.SphereGeometry(1,80,52), verts=headGeo.attributes.position
  for(let i=0;i<verts.count;i++){
    const x=verts.getX(i),y=verts.getY(i)
    verts.setY(i,y-.135*Math.exp(-x*x*16)*Math.max(y,0)+.09*x*x)
  }
  headGeo.computeVertexNormals()
  const ubiHead=ball(H,lime,0,0,0,1.75,1.055,.955,headGeo)
  const stalks=[],legs=[],ubiBrows=[]
  shadow(U,0,.12,5.5,3.5,.24)
  for(const s of [-1,1]){
    const stalk=group(H,s*.41,.79,0);stalks.push(stalk)
    tube(stalk,dark,.047,[[0,0,0],[s*.1,.69,0],[s*.49,.69,.015]])
    ball(stalk,0xffc612,s*.49,.69,.015,.155)
    eye(H,s*.89,.095,.79,.506,.267,.164,lid,1,s*.33)
    const brow=tube(H,0x56760e,t=>.019+.033*Math.sin(pi*t));brow.visible=false;ubiBrows.push({s,brow})
    for(const [x,y] of [[1.27,-.18],[1.11,-.23],[1.19,-.32]]){
      ball(H,0x538319,s*x,y,.955*Math.sqrt(1-(x/1.75)**2-(y-.04)**2),.043)
    }
    const foot=group(U,s*.99,0,.11)
    foot.rotation.y=s*.32
    shadow(foot,0,0,1.7,1.93,.53)
    ball(foot,blue,0,.09,0,.47,.095,.66)
    ball(foot,lime,0,.22,.01,.346,.138,.48)
    for(let i=-1;i<=1;i++)ball(foot,lime,i*.194,.22,.416-Math.abs(i)*.075,.13,.112,.154)
    tube(foot,blue,.059,[[-.35,.16,.25],[-.3,.51,.32],[.3,.51,.32],[.35,.16,.25]])
    legs.push({s,foot,upper:tube(U,lime,.123),lower:tube(U,lime,.113),knee:ball(U,lime,0,0,0,.124)})
  }
  ball(body,lime,0,-.16,0,.61,.479,.527)
  ball(body,0x719713,.087,-.31,.495,.037,.043,.021)
  lathe(body,orange,[[0,-.12],[.608,-.12],[.632,-.087],[.625,-.023],[.52,.19],[.394,.425],[.38,.63],[.34,.68],[0,.68]],.86)
  ball(body,lime,0,.736,0,.187,.332,.174)
  const arms=[tube(U,lime,.109),tube(U,lime,.112)]
  const hand=group(U)
  ball(hand,lime,0,0,0,.196,.215,.143)
  const digitsU=[],digitsM=[]
  for(let i=-1;i<=1;i++)digitsU.push(ball(hand,lime,.1,i*.09,.04,.126,.082,.118))
  ball(hand,lime,.061,.057,.122,.118,.092,.078)
  const hipHand=ball(body,lime,-.531,.04,.153,.16,.145,.12)
  // One human skeleton and one motion solver for Jaka and the cast generator.
  function humanBase(extended=false){
    const K=group(world),torso=group(K),face=group(torso,0,3.91,.04)
    const gold=0xffb719,tan=0xd98449,black=0x251d26,navy=0x28344c
    shadow(K,0,.1,3.6,2.6,.37)
    const digitsK=[],eyesK=[],legsK=[],brows=[],strings=[],ears=[],fringe=group(face)
    for(const s of [-1,1]){
      const foot=group(K,s*.405,0,.04)
      foot.rotation.y=.25*s
      shadow(foot,0,.11,1.32,1.7,.5)
      ball(foot,white,0,.112,.12,.348,.106,.521)
      const shoe=ball(foot,0x327b63,0,.23,.08,.324,.214,.475);if(extended)shoe.material=shoe.material.clone()
      ball(foot,white,0,.193,.39,.292,.129,.203)
      legsK.push({s,foot,shoe,top:ball(K,navy,0,1,0,.258,.6,.29),low:ball(K,navy,0,.7,0,.254,.5,.278),knee:ball(K,navy,0,1,0,.253,.264,.279)})
      ball(foot,navy,0,.436,0,.266,.131,.298)
      if(extended){const l=legsK.at(-1);l.trouser=tube(K,navy,t=>.27-.057*t+Math.sin(t*8)*.008,undefined,18);l.trouser.visible=false}
    }
    const hips=ball(K,navy,0,1.62,0,.68,.42,.421)
    const bodyMesh=lathe(torso,gold,[[0,1.39],[.657,1.39],[.67,1.54],[.772,1.65],[.692,2.45],[.646,2.71],[.48,2.79],[0,2.79]],.767)
    const hood=ball(torso,0xe48a16,0,2.764,-.09,.792,.316,.65)
    ball(torso,tan,0,2.856,0,.26,.51,.268)
    const badge=group(torso,-.322,2.22,.494)
    badge.rotation.y=-.31
    for(const s of [-1,1]){
      for(const h of [-1,1])ball(badge,0x0b7853,s*.079,h*.079,0,.093,.093,.035)
      strings.push(tube(torso,white,.024,[[s*.153,2.744,.477],[s*.165,2.561,.561],[s*.127,2.343,.558]]))
    }
    const leftSleeve=tube(torso,gold,.284,[[-.491,2.473,0],[-.984,2.25,.057],[-.822,1.611,.265]])
    const leftHand=ball(torso,tan,-.813,1.483,.273,.194,.246,.182)
    const leftPalm=extended?group(torso):null,leftDigits=[];if(leftPalm){ball(leftPalm,tan,0,0,0,.316,.118,.235);for(const x of [-1,0,1])leftDigits.push(ball(leftPalm,tan,.224,.067,.116*x,.148,.078,.076));ball(leftPalm,tan,-.105,.067,.156,.114,.098,.117);leftPalm.scale.x=-1;leftPalm.visible=false}
    const sleeveK=tube(torso,gold,t=>.253-.065*t)
    const palmK=group(torso)
    ball(palmK,tan,0,0,0,.316,.118,.235)
    for(const x of [-1,0,1])digitsK.push(ball(palmK,tan,.224,.067,.116*x,.148,.078,.076))
    ball(palmK,tan,-.105,.067,.156,.114,.098,.117)
    const skull=ball(face,tan,0,-.013,0,1.026,1.069,.893)
    const jaw=ball(face,tan,0,-.36,.093,.916,.728,.798)
    for(const s of [-1,1]){
      ears.push(ball(face,tan,s*.982,-.157,-.038,.233,.279,.153))
      ears.push(ball(face,0xb15335,s*1.049,-.167,.063,.104,.15,.068))
      const eyeK=group(face,s*.413,-.103,.818)
      eyeK.rotation.y=s*.293
      ball(eyeK,white,0,0,0,.313,.209,.102)
      const pupil=ball(eyeK,black,.069,-.046,.096,.05,.068,.028)
      const eyeCover=group(eyeK)
      eyeCover.scale.set(.334,.237,.115)
      const capK=ball(eyeCover,tan,0,.09,0,1,1,1,cap)
      eyesK.push({eyeK,pupil,capK})
      const brow=ball(face,black,s*.443,.211,.805,.231,.041,.047)
      brow.rotation.z=s*.096;brow.rotation.y=s*.368
      brows.push(brow)
      ball(fringe,black,s*.925,.276,0,.175,.412,.315)
    }
    const nose=ball(face,tan,.016,-.296,.904,.111,.087,.105)
    ball(fringe,black,0,.689,-.043,1.121,.627,1.007)
    for(let i=-2;i<=2;i++){
      const tuft=ball(fringe,black,i*.419,.717-.048*Math.abs(i),.71-.07*i*i,.35,.454,.295)
      tuft.rotation.z=i*.31+.31
    }
    tube(fringe,black,t=>.207*(1-t)+.007,[[.029,1.072,.026],[-.369,1.643,.07],[-.712,1.48,.07]])
    tube(fringe,black,t=>.175*(1-t)+.007,[[-.041,1.107,.014],[.293,1.585,.095],[.506,1.396,.061]])
  
    const glints=[]
    for(let j=0;j<7;j++){
      const g=group(K)
      ball(g,0xffb608,0,0,0,.063,.227,.063)
      ball(g,0xffd428,0,0,0,.179,.057,.051)
      glints.push(g)
    }
    return {K,torso,face,eyesK,skull,leftHand,leftPalm,leftDigits,leftSleeve,palmK,sleeveK,legsK,glints,digitsK,brows,strings,fringe,hips,hood,jaw,nose,badge,ears,bodyMesh}
  }
  const jaka=humanBase(),{K,torso,face,leftHand}=jaka
  const mbahLegs=[],mbahArms=[],mbahPalms=[],mbahElbows=[],mbahBrows=[]
  // Mbah's folded sarong is a checked fabric wrapped around two bent knees.
  const M=group(world,2.12,0,-.08),chest=group(M),J=group(chest,0,3.49,0)
  shadow(M,0,.22,6.5,4.05,.38);shadow(M,0,.5,4.2,3.12,.5)
  const checks=document.createElement('canvas');checks.width=checks.height=256
  const cx=checks.getContext('2d')
  cx.fillStyle='#ffebc8';cx.fillRect(0,0,256,256)
  cx.fillStyle='#50271ad0';cx.fillRect(0,0,124,256);cx.fillRect(0,0,256,124)
  const map=new T.CanvasTexture(checks)
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(9,3);map.colorSpace=T.SRGBColorSpace
  const cloth=new T.MeshStandardMaterial({map,roughness:1})
  lathe(chest,ink,[[0,.49],[.89,.52],[.92,.92],[.77,1.18],[.76,1.81],[.8,2.03],[.69,2.22],[.3,2.37],[0,2.35]],.79)
  ball(chest,skin,0,2.34,0,.36,.61,.37)
  tube(chest,skin,t=>.19*(1-t)+.002,[[0,2.29,.31],[0,2.14,.57],[0,1.91,.63]])
  for(const s of [-1,1]){
    const knee=ball(M,cloth,s*.867,.614,.48,1.033,.53,.651)
    knee.rotation.z=s*.32
    const shin=ball(M,cloth,s*.7,.492,.9,1.04,.34,.47)
    shin.rotation.z=s*.34
    const foot=ball(M,skin,s*.49,.208,1.267,.622,.211,.32)
    const jointCover=ball(M,cloth,0,0,0,.366,.362,.36)
    mbahLegs.push({s,top:knee,low:shin,foot,jointCover})
    const joint=group(chest,s*.61,2.12,0), arm=group(joint,-s*.61,-2.12,0)
    mbahArms.push(joint)
    const sleeve=ball(arm,ink,0,0,0,.279,1,.282)
    stick(sleeve,V(s*.609,2.14,0),V(s*1.09,1.34,.385))
    const elbow=group(arm,s*1.01,1.51,.32)
    const forearm=group(elbow,-s*1.01,-1.51,-.32)
    mbahElbows.push(elbow)
    tube(forearm,ink,t=>.25+.035*t,[[s*1.01,1.51,.32],[s*1.102,1.357,.46],[s*1.32,1.24,.77]])
    ball(forearm,ink,s*1.279,1.25,.757,.293,.29,.293)
    const palm=group(forearm,s*1.35,1.192,.88)
    mbahPalms.push(palm);palm.rotation.z=-s*.28
    ball(palm,skin,0,0,0,.281,.21,.21)
    for(let i=-1;i<=1;i++){
      const finger=ball(palm,skin,i*.159,-.112,.132,.091,.179,.092)
      if(s===-1)digitsM.push(finger)
    }
    ball(palm,skin,-s*.225,-.006,.077,.118,.117,.159)
    ball(J,skin,s*1.086,-.102,-.041,.378,.45,.239)
    ball(J,0xc16e3b,s*1.132,-.102,.132,.186,.254,.082)
    ball(J,skin,s*1.08,-.189,.211,.092)
    for(let i=0;i<3;i++)tube(J,hair,t=>.209*(1-t**2)+.002,[[s*.826,.63-i*.17,.04],[s*1.151,.43-i*.18,.05],[s*1.422,.655-i*.21,.04]])
  }
  const mbahFace=[
    ball(J,skin,0,.065,0,1.079,1.16,.974),
    ball(J,skin,0,-.615,.23,.739,.826,.678),
    ball(J,skin,0,-1.045,.436,.474,.477,.469)
  ]
  ball(J,brown,0,.966,-.083,1.155,.7,1.028)
  const band=lathe(J,0x7d3b20,[[0,.69],[1.099,.69],[1.171,.73],[1.213,.867],[1.166,1.141],[.87,1.283],[0,1.283]],.944)
  band.rotation.z=.055
  for(let i=-3;i<=3;i++){
    const tab=group(band);tab.rotation.y=i*.45
    tube(tab,0xe39531,.033,[[-.14,.967,1.18],[-.064,1.217,1.171],[.14,.906,1.195],[.041,.889,1.204]])
    ball(tab,0xe39531,.04,.895,1.204,.046)
  }
  for(const s of [-1,1]){
    const knot=ball(J,brown,1.13,.83+s*.16,-.307,.6,.164,.195)
    knot.rotation.z=s*.555-.14
    eye(J,s*.505,.084,.844,.397,.261,.17,skin,-1,s*.296)
    mbahBrows.push({s,brow:tube(J,0x47221b,t=>.02+.048*Math.sin(pi*t))})
    tube(J,0xb96435,.016,[[s*.238,.536,.84],[s*.421,.632,.8],[s*.581,.606,.72]])
  }
  const sarong=ball(M,cloth,0,1.55,0,.865,.54,.638)
  const seatedRotation=new T.Quaternion()
  function poseMbahLegs(gait,standing){
    const h=standing,bob=gait.bob*h
    chest.position.set(gait.sway,h*.94+bob,0)
    chest.rotation.x=.105*gait.sprint+.19*gait.tuck+.12*Math.sin(h*pi)
    chest.rotation.y=.115*gait.swing
    sarong.visible=h>.001
    sarong.position.set(gait.sway,.66+h*.81+bob,0)
    sarong.scale.set(.865,.37+.14*h,.638)
    for(const {s,top,low,foot,jointCover} of mbahLegs){
      const step=gait.foot(s)
      const ankle=V(step.x,.293+step.y,step.z)
      const hip=V(s*.39+gait.sway,1.707+bob,.047*s*gait.swing)
      const knee=kneeAt(hip,ankle,V(s*.14,0,1),.76)
      function segment(part,from,to,sx,sy,sz,rx,ry,rz){
        stick(part,from,to)
        part.position.lerp(V(sx,sy,sz),1-h)
        part.scale.lerp(V(rx,ry,rz),1-h)
        part.scale.x=rx*(1-h)+.394*h
        part.scale.z=rz*(1-h)+.401*h
        part.quaternion.slerp(seatedRotation.setFromAxisAngle(V(0,0,1),s*(part===top?.32:.34)),1-h)
      }
      segment(top,hip,knee,s*.867,.614,.48,1.033,.53,.651)
      segment(low,knee,ankle,s*.7,.492,.9,1.04,.34,.47)
      jointCover.position.copy(knee);jointCover.visible=h>.55
      jointCover.scale.setScalar(.375*ease((h-.55)/.4))
      foot.position.set(s*.49,.208,1.267).lerp(V(step.x,.208+step.y,step.z+.127),h)
      foot.scale.set(.622-.306*h,.211,.32+.218*h)
      foot.rotation.set(h*step.pitch,h*(step.yaw+s*.12),0,'YXZ')
    }
  }
  ball(J,skin,0,.02,.955,.149,.387,.166)
  ball(J,skin,0,-.149,1.076,.286,.174,.239)
  const whisk=t=>.166*(1-t**1.25)+.004
  const whiskRight=tube(J,hair,whisk)
  const elastic=tube(J,hair,t=>.166*(1-t)**2+.024*(1-t**15),null,32)
  const ghost=group(world,0,3.92,1.03)
  ball(ghost,0xaf68f6,0,0,0,.413,.39,.363)
  tube(ghost,0xaf68f6,t=>.311*(1-t)+.005,[[0,.193,0],[-.256,.521,0],[.254,.528,0],[.158,.872,0]])
  for(const s of [-1,1])ball(ghost,dark,s*.153,.053,.35,.039,.071,.023)
  tube(ghost,dark,.017,[[-.08,-.052,.36],[0,-.163,.371],[.08,-.052,.36]])
  const payment=group(world)
  const noteGeo=new T.BoxGeometry(1,1,1)
  for(let i=0;i<3;i++){const n=mesh(payment,noteGeo,[0x4e9b78,0x8ec4a5,0x60aa8b][i],0,.035*i,0);n.scale.set(.83,.035,.49);n.rotation.y=(i-1)*.14}
  const seal=mesh(payment,noteGeo,0xf5dca2,0,.09,0);seal.scale.set(.17,.02,.41)
  payment.visible=false
  const kit=makeKit({T,group,mesh,ball,tube,mat, V,actors:{
    ubi:{root:U,body,head:H,anchor:hipHand,casting:hand},
    mbah:{root:M,body:chest,head:J,anchor:mbahPalms[1],casting:mbahPalms[0]},
    jaka:{root:K,body:torso,head:face,anchor:leftHand,casting:jaka.palmK}
  }})
  const mbahMouth=buildHumanMouth(T,mbahFace,true)
  jaka.mouth=buildHumanMouth(T,[jaka.skull,jaka.jaw])
  const pool=[]
  function createSlot(){
    const slot=humanBase(true)
    const {K:root,torso:body,face:head,leftHand:anchor}=slot
    slot.style=humanStyle(slot,{T,ball,mat,lathe,group,tube})
    slot.kit=makeKit({T,group,mesh,ball,tube,mat,V,actors:{jaka:{root,body,head,anchor,alternate:slot.leftPalm,casting:slot.palmK}}})
    slot.mouth=buildHumanMouth(T,[slot.skull,slot.jaw])
    return slot
  }
  const articulate=buildUbiMouth(T,ubiHead)
  const village=buildVillage({T,world,ball,mesh,group,shadow})
  const scenery=buildScenery({T,world,ball,mesh,group,shadow});scenery.root.visible=false
  const counterLight=new T.PointLight(0xffcf84,0,10,1.32)
  const spiritLight=new T.PointLight(0x6afde4,0,6.5,1.5)
  world.add(counterLight,spiritLight)
  const cashier=typeof buildCheckout==='function'?buildCheckout({world,T,group,mesh,ball,V,tube}):null
  const fog=new T.FogExp2(0xc0e8eb,.024)
  function fingers(digits,shape,human=false){
    digits.forEach((m,i)=>{
      const long=shape==='open'||(shape==='point'&&i===2)||(shape==='peace'&&i>0)
      if(digits===digitsM){
        m.position.y=long?-.22:-.108;m.scale.y=long?.323:.169
        m.rotation.z=long?(i-1)*.235:0
      }else{
        m.position.x=(human?.211:.098)+(long?.132:0)
        m.scale.x=long?.239:human?.148:.126
        m.rotation.z=long?(i-1)*.298:0
      }
    })
  }
  function directEyes(eye,pupil,rig,w,h,d){
    if(rig.look==='closed'||rig.eyes==='closed'){eye.scale.y=.073;pupil.visible=false;return}
    if(rig.look && rig.look!=='auto'){
      const side=rig.look==='left'?-.54:rig.look==='right'?.54:0
      const down=rig.look==='down'?-.58:rig.look==='up'?.045:-.24
      pupil.position.set(side*w,down*h,d*Math.sqrt(1-side*side-down*down))
    }
  }
  // Absolute time sampling permits seeking backwards and rendering any frame.
  const {sin,cos,max,min,abs}=Math
  const ease=x=>(x=min(1,max(0,x)),x*x*(3-2*x))
  const transfers=buildTransfer({T,V,world,group,mesh,tube,ball,kit})
  let restoreHands,lastQCView=camera,lastQCTransfer=null
  function pose(c,time,aspect) {
    restoreHands?.()
    transfers.reset()
    const plan=transfers.plan(c,time/c.duration)
    for(const actor of Object.values(kit.kits))actor.restore()
    for(const slot of pool)slot.kit.kits.jaka.restore()
    const p=time/c.duration,t=(c.sale?saleTime(c.sale,p):time)*c.speed,a=c.power
    const {ubi:ru={},mbah:rm={},jaka:rk={}}=c.rig||{}
    const uFace=sampleFace(ru,p),mFace=sampleFace(rm,p)
    const action=p>=(ru.delay||0)?c.move:'idle'
    const paying=action==='pay' && ['duo','close','trio'].includes(c.cam);payment.visible=false
    const ma=p>=(rm.delay||0)?c.mbah:'idle', ja=p>=(rk.delay||0)?c.jaka:'idle'
    const outdoors=c.set!=='studio'
    village.visible=c.set==='village';scenery.root.visible=c.set==='customworld';if(scenery.root.visible)scenery.update(c.scenery,t,!!c.sale,c.transfer);fog.color.set(c.scenery?.ground==='mars'?0xe5b09b:0xc0e8eb);world.fog=outdoors&&c.scenery?.ground!=='storyRoom'?fog:null
    const warung=c.set==='customworld'&&typeof shiftNames!=='undefined'&&Object.hasOwn(shiftNames,c.scenery?.ground)
    const home=c.set==='customworld'&&c.scenery?.ground==='storyRoom';hemi.intensity=home?.94:1.39;stageLights.forEach((l,i)=>l.intensity=stagePowers[i]*(home?(i===0?.76:i===1?.36:.68):1));
    const night=warung&&c.scenery.ground!=='warungSiang',haunted=night&&c.scenery.ground==='warungGaib'
    if(warung)world.fog=null
    if(night){
      hemi.intensity=haunted?.46:.66
      stageLights.forEach((l,i)=>l.intensity=stagePowers[i]*(haunted?[.47,.39,1.28]:[.65,.49,1.17])[i])
    }
    counterLight.visible=spiritLight.visible=false
    if(night){
      const counter=c.scenery.items.find(o=>o.type==='etalase')
      const spirit=c.scenery.items.find(o=>o.type==='penunggu')
      if(counter){
        counterLight.visible=true
        counterLight.position.set(counter.x,6.26,counter.z+1.88)
        counterLight.intensity=haunted?1.21+.58*Math.sin(t*4):1.69
        counterLight.color.set(haunted?0xc99aff:0xffdf9d)
      }
      if(spirit){
        spiritLight.visible=true
        spiritLight.position.set(spirit.x,4.14,spirit.z+.44)
        spiritLight.intensity=(haunted?3.38:1.47)+.39*Math.sin(t*3)
        spiritLight.color.set(spirit.color)
      }
    }
    hemi.color.set(haunted?0xcdaaff:night?0xa3c2ff:0xfff8ee)
    hemi.groundColor.set(haunted?0xdf9afc:night?0xffaf7d:0xffd5c2)
    stageLights[0].color.set(haunted?0x72fce6:night?0xffe2bc:0xfff6e7)
    stageLights[1].color.set(haunted?0xc774fc:night?0xffcd79:0xffedcb)
    stageLights[2].color.set(0xe2ecff);fog.density=.024;
    if(typeof applyCinemaLights==='function')applyCinemaLights(c,T,world,hemi,stageLights,fog);
    const trio=c.cam==='trio', pair=c.cam==='pair',soloK=c.cam==='jaka'
    U.visible=['ubi','duo','close','trio','friends'].includes(c.cam)
    M.visible=['mbah','duo','close','trio','pair'].includes(c.cam)
    K.visible=trio||pair||soloK||c.cam==='friends'
    const stack=!c.extras?.length&&!outdoors && aspect<.83 && K.visible && !soloK
    const portrait=!c.extras?.length&&!outdoors && aspect<.83 && ['duo','close'].includes(c.cam)
    U.position.set(portrait?-1.265:-2.32,portrait?-1.31:0,portrait?1.42:.02)
    M.position.set(portrait?1.29:2.12,portrait?1.26:0,portrait?-1.46:-.08)
    K.position.set(0,0,.12)
    if(trio){
      U.position.set(stack?-1.94:-3.74,stack?1.88:0,stack?-1.9:0)
      M.position.set(stack?1.89:3.62,stack?1.89:0,stack?-1.88:0)
      K.position.set(0,stack?-2.76:0,stack?2.3:.59)
    }else if(pair){
      M.position.set(stack?1.13:1.85,stack?1.55:0,stack?-1.32:0)
      K.position.set(stack?-1.18:-1.89,stack?-1.69:0,stack?1.43:0)
    }else if(c.cam==='friends'){
      U.position.set(stack?-1.22:-1.97,stack?1.54:0,stack?-1.45:0)
      K.position.set(stack?1.28:1.9,stack?-1.61:0,stack?1.21:0)
    }
    if(outdoors&&c.cam==='ubi')U.position.set(0,0,0)
    if(outdoors&&c.cam==='mbah')M.position.set(0,0,0)
    function poseHuman(parts,rk,walkK,ja,who){
      const {K,torso,face,eyesK,brows,leftHand,leftSleeve,palmK,sleeveK,legsK,glints,digitsK}=parts
      const cue=sampleSpeech(c,time,ja,who),f=sampleFace(rk,p),motion=typeof actingSample==='function'?actingSample(rk,time,c.duration):null
      const energy=fxCue(rk,p)
      const emphasis=cue.accent*a,gesture=cue.gesture*Math.min(1,a)
      const inflection=cue.question*a
      const grinK=ja==='laugh',startled=ja==='shock'
      const leanK=(ja==='shrug'?.163:0)+.03*breath
      torso.position.x=walkK.sway
      torso.position.z=0;parts.hips.position.z=0;parts.postureContact=null
      torso.rotation.y=.16*walkK.swing
      torso.rotation.x=.098*walkK.sprint+.18*walkK.tuck
      parts.hips.position.y=1.62+walkK.bob
      torso.position.y=.029*breath+walkK.bob+(grinK?.095*abs(beat):0)+(startled?.098:0)
      face.rotation.set(-.086+(ja==='nod'?.217*beat:0)-(startled?.133:0),-.098+.065*sin(t*2.24)+(rk.turn||0)*pi/180,leanK)
      face.rotation.y-=.136*walkK.swing
      face.rotation.x+=walkK.bob*.29
      // Jaka keeps his deadpan stare and raises one brow before answering.
      face.rotation.x+=.102*emphasis-.059*gesture-.123*inflection
      face.rotation.z+=.044*gesture-.083*inflection
      torso.rotation.y-=.084*gesture+.355*energy.cast-.695*energy.fire
      face.rotation.z-=.175*energy.cast-.133*energy.fire
      parts.mouth(cue,f?f.smile:grinK?1:startled?-.36:.22*gesture-.46*inflection,
        f?f.asym*2+.12*gesture:.42*gesture-.5*inflection,f?f.open:grinK?.74:startled?.79:0,f?f.round:startled?1:0)
      if(f){face.rotation.x+=f.pitch;face.rotation.z+=f.tilt+f.tremor*sin(t*22)}
      if(motion){const influence=1-.65*walkK.weight;torso.rotation.x+=motion.lean*influence;face.rotation.x+=motion.head*influence;face.rotation.z+=motion.roll*influence;face.rotation.y+=motion.turn*influence;
        // Local volume preservation only for generated heads (style resets each frame).
        if(parts!==jaka){const sy=1+motion.stretch*influence,sx=1/Math.sqrt(sy);face.scale.multiply(V(sx,sy,sx));}
      }
      for(const b of brows){
        const right=b.position.x>0
        const baseAngle=parts===jaka?Math.sign(b.position.x)*.096:b.rotation.z
        const rise=(right?.074:.025)*gesture+.033*emphasis+(right?.065:.017)*inflection
        b.position.y=.182+.63*rise
        b.position.z=.822+.31*rise
        b.rotation.z=baseAngle+(right?-.24:.079)*gesture+.094*emphasis
        if(f){const s=right?1:-1;b.position.y=Math.min(.39,.24+(f.inner+f.outer)*.5+s*f.asym*.5+.025*emphasis);b.position.z=.90-.10*Math.max(0,b.position.y-.24);b.rotation.z=s*Math.atan2(f.outer-f.inner,.38)+.06*s+.2*f.asym}
      }
      for(const {eyeK,pupil,capK} of eyesK){
        const blink=1-.95*Math.pow(max(0,cos((t+.37)*2.23)),92)
        eyeK.scale.y=grinK?.099:blink*(startled||rk.eyes==='round'?1.22:rk.eyes==='narrow'?.7:1)
        capK.rotation.x=startled||rk.eyes==='round'?-.815:rk.look==='up'?-.32:rk.eyes==='narrow'?.31:0
        if(!grinK&&!startled&&(!rk.eyes||rk.eyes==='auto')&&(!rk.look||rk.look==='auto')){
          capK.rotation.x-=.194*emphasis+.31*inflection
          eyeK.scale.y*=1+.111*inflection
        }
        pupil.visible=!grinK&&blink>.3
        pupil.position.set(.05*sin(t*1.45),-.046,.096)
        if(f){if(!rk.eyes||rk.eyes==='auto'){eyeK.scale.y=blink*f.eye;capK.rotation.x=f.lid-.06*emphasis;pupil.visible=blink>.3}pupil.scale.set(.05*f.pupil,.068*f.pupil,.028);pupil.position.x=.018*sin(t*2)+f.tremor*.16*sin(t*27);pupil.position.y=-.025}else pupil.scale.set(.05,.068,.028)
        directEyes(eyeK,pupil,rk,.31,.203,.102)
      }
      const waving=ja==='wave',lifting=waving||ja==='shrug'||ja==='luck'||(rk.hand&&rk.hand!=='auto')
      const explain=lifting?0:gesture*(1-.58*walkK.weight)
      const stress=lifting?0:emphasis*(1-.58*walkK.weight)
      const raise=lifting?ease((p-(rk.delay||0))*c.duration/.36):0
      leftHand.position.set(-.813-.12*explain,1.483+.1*walkK.swing**2+.158*stress,.273+.345*walkK.swing+.114*explain)
      leftHand.position.y+=.37*walkK.sprint+.83*walkK.leap
      leftHand.position.z+=walkK.sprint*(.28+.235*walkK.swing)
      if(rk.prop&&rk.prop!=='none')leftHand.position.set(-1.235,1.995+.042*breath,.87)
      if(!rk.prop||rk.prop==='none')leftHand.position.lerp(V(.084+.233*energy.fire,2.173,1.036),energy.cast)
      leftSleeve.bend(V(-.491,2.473,0),V(-.984,2.25,-.14*walkK.weight+.21*walkK.swing),leftHand.position)
      palmK.position.set(.884,1.493+.1*walkK.swing**2,.328-.345*walkK.swing)
      palmK.position.y+=.37*walkK.sprint+.83*walkK.leap
      palmK.position.z+=walkK.sprint*(.28-.235*walkK.swing)
      palmK.position.lerp(V(1.32+.133*beat,(waving?3.06:2.348)+.084*beat,.61+.68*max(0,sin(K.rotation.y))),raise)
      palmK.position.x+=.314*explain+.15*stress
      palmK.position.y+=.645*explain+.328*stress+.145*inflection*explain
      palmK.position.z+=.535*explain+.107*stress
      palmK.position.lerp(V(.794+.695*energy.fire,1.93+.448*energy.fire,1.17),energy.cast)
      palmK.rotation.order='YXZ';palmK.rotation.set(0,-Math.sin(K.rotation.y)*raise,-1.27+raise*(waving?2.68+.419*beat:1.543))
      palmK.rotation.z+=.84*walkK.sprint*(1-raise)+1.38*explain+.367*stress
      palmK.rotation.y-=.313*explain
      palmK.rotateX(raise*1.43+.76*explain+.16*stress)
      palmK.rotation.z+=energy.cast*(1.24-palmK.rotation.z)
      sleeveK.bend(V(.491,2.466,0),V(1.028+.079*explain,2-.36*raise-.49*explain,.02+.09*explain-.27*walkK.swing*(1-raise)),palmK.position)
      fingers(digitsK,rk.hand&&rk.hand!=='auto'?rk.hand:lifting?'open':'auto',true)
      if(explain>0)digitsK.forEach((m,i)=>{
        m.position.x+=.098*explain
        m.scale.x+=.074*explain
        m.rotation.z=(i-1)*.238*explain
      })
      const act=typeof sampleMarsBody==='function'?sampleMarsBody(rk,p):null
      if(act){
        const {a:from,b:to,u}=act, k=1-.80*walkK.weight, lerp=(a,b)=>a+(b-a)*u;
        torso.rotation.x+=lerp(from[0],to[0])*k;torso.rotation.y+=lerp(from[1],to[1])*k;
        face.rotation.x+=lerp(from[2],to[2])*k;face.rotation.z+=lerp(from[3],to[3])*k;
        function poseHand(node,idx){const base=node.position.clone(),a=from[idx]?V(...from[idx]):base,b=to[idx]?V(...to[idx]):base;node.position.copy(base.lerp(a.clone().lerp(b,u),k));}
        if(!rk.prop||rk.prop==='none')poseHand(leftHand,4);poseHand(palmK,5);
        const active=from[5]||to[5];if(active){const roll=(from[5]?from[6]:palmK.rotation.z)+( (to[5]?to[6]:palmK.rotation.z)-(from[5]?from[6]:palmK.rotation.z))*u;palmK.rotation.z+=(roll-palmK.rotation.z)*k;}
        leftSleeve.bend(V(-.491,2.473,0),V(-.99,(2.17+leftHand.position.y)*.5,.16+leftHand.position.z*.23),leftHand.position);
        sleeveK.bend(V(.491,2.466,0),V(1.02,(2.12+palmK.position.y)*.5,.13+palmK.position.z*.25),palmK.position);
        if(active&&(!rk.hand||rk.hand==='auto'))fingers(digitsK,'open',true);
      }
      if(motion&&!(rk.prop&&rk.prop!=='none'&&motion.side<0)){
        const target=motion.side<0?leftHand:palmK,sl=motion.side<0?leftSleeve:sleeveK,side=motion.side;
        const base=V(side*.491,2.47,0);target.position.y+=motion.lift;target.position.z+=.29*motion.lift;
        const v=target.position.clone().sub(base);if(v.length()>1.42)target.position.copy(base.clone().add(v.setLength(1.42)));
        sl.bend(base,V(side*.95,(2.27+target.position.y)*.5,.1+target.position.z*.30),target.position);
        if(side>0)palmK.rotation.z+=.4*motion.drive;
      }
      if(parts.leftPalm){
        const lp=parts.leftPalm;lp.position.copy(leftHand.position);
        const lifted=leftHand.position.y>2.0;lp.rotation.set(lifted?.48:0,-.07,lifted?-.85:1.24);
        if(rk.prop&&rk.prop!=='none'){lp.rotation.set(.19,.10,.22);fingers(parts.leftDigits,'fist',true)}else fingers(parts.leftDigits,rk.hand&&rk.hand!=='auto'?rk.hand:lifted?'open':'auto',true);
      }
      for(const leg of legsK){
        const {s,foot}=leg,{x,y,z,yaw,pitch}=walkK.foot(s)
        foot.position.set(x,y,.04+z)
        foot.rotation.set(pitch,yaw+s*(.25-.18*walkK.weight),0,'YXZ')
        const hip=V(.365*s+walkK.sway,1.718+walkK.bob,s*.044*walkK.swing)
        const ankle=V(x,y+.359,z)
        const knee=leg.knee.position.set(s*.395,1.028,0)
        knee.lerp(kneeAt(hip,ankle,V(s*.095,0,1),.735),max(walkK.weight,walkK.leap,min(1,walkK.tuck*4)))
        stick(leg.top,hip,knee)
        stick(leg.low,knee,ankle)
        if(parts.marsBody&&leg.trouser){const ctl=knee.clone().multiplyScalar(2).sub(hip.clone().add(ankle).multiplyScalar(.5));leg.trouser.bend(hip,ctl,ankle);}
      }
      // Shared contact-aware seated/kneeling solver. Standing/locomotion
      // geometry remains untouched outside the posture blend.
      if(typeof groundedPosture==='function'){
        // Match the actual low stool/stackable chair beneath a seated actor.
        // Other chair heights are supported by the same leg solver.
        let seatHeight=1.10;
        if(rk.bodyPose==='sitStool'||rk.bodyPoseFrom==='sitStool'){
          const near=(c.scenery?.items||[]).filter(o=>o.type==='baksoStool'||o.type==='chair'||(o.type==='jojoPlasticChair'&&o.variant===0))
            .map(o=>({o,d:Math.hypot(K.position.x-o.x,K.position.z-o.z)})).sort((a,b)=>a.d-b.d)[0];
          if(near&&near.d<1.07)seatHeight=(near.o.type==='chair'?1.48:1.10)*near.o.scale;
        }
        groundedPosture({T,V,parts,rk,walkK,act,p,gesture,emphasis,fingers,stick,ja,seatHeight});
      }
      glints.forEach((spark,i)=>{
        spark.visible=ja==='luck'
        const theta=i*2*pi/7+t*.57
        spark.position.set(1.46*cos(theta),4.07+walkK.vertical+1.427*sin(theta),.295)
        spark.scale.setScalar((.79+.311*sin(phase*1.43+i))*a)
      })
    }
    function locomotion(root,rig,id,act){
      if(plan?.tracks[id])return plan.walk(root,id,id)
      if(c.sale&&c.cam===id){
        const tick=saleTime(c.sale,p),depart=ease((tick-11.82)/.615)
        const u=clamp((tick-12.19)/.81,0,1)
        const {x=0,z=0,yaw=0}=rig
        const path={x,z,endX:x+.41,endZ:z+1.68,yaw:yaw*(1-depart)+14*depart}
        return animatePath(root,path,u,id,'idle',.81,1)
      }
      return animatePath(root,rig,p,id,act,c.duration,c.speed)
    }
    const walkU=locomotion(U,ru,'ubi',action),walkK=locomotion(K,rk,'jaka',ja)
    const walkM=locomotion(M,rm,'mbah',ma)
    const posture=mbahStance(rm,c.mbah)
    const rise=ease((p-(rm.delay||0))*c.duration/Math.min(1.05,c.duration*(1-(rm.delay||0))))
    const standing=posture==='stand'?1:posture==='rise'?rise:posture==='sitDown'?1-rise:0
    poseMbahLegs(walkM,standing)
    const phase=t*2*pi, breath=sin(phase*.67), beat=sin(phase*1.72)
    const tug=action==='pull' && U.visible && M.visible, wave=action==='wave', scared=action==='shock',
      laugh=action==='laugh', dance=action==='dance', magic=action==='magic'
    const gesture=max(0,(p-(ru.delay||0))/(1-(ru.delay||0)))
    const reach=tug?ease(gesture/.14)*(1-ease((gesture-.81)/.18)):0
    const pull=tug?ease((gesture-.15)/.18)*(1-ease((gesture-.69)/.10)):0
    const stretch=pull*(.88+.12*beat)*a
    const snap=tug && gesture>.78?Math.exp(-19*(gesture-.78))*sin((gesture-.78)*76)*a:0
    const shock=scared?ease(gesture/.12)*(1-ease((gesture-.72)/.28))*a:0
    const bop=dance?sin(phase*1.26)*a:0,ha= laugh?abs(sin(phase*2.37))*a:0
    const bounce=walkU.bob+.036*breath+.132*ha+.137*abs(bop)+.153*shock
    body.position.set(walkU.sway-.26*stretch+.117*reach-.21*shock+.29*bop,1.24+bounce,0)
    body.rotation.y=.096*walkU.swing
    body.rotation.x=.147*walkU.sprint+.27*walkU.tuck
    body.rotation.z=.118*stretch-.14*reach+.17*shock-.197*bop
    H.position.set(-.13-.237*stretch+.148*reach,1.727+.033*breath+.063*ha,.022)
    H.rotation.set(-.123+.026*breath-.168*ha-.097*shock,
      .224+.07*sin(t*3.65)+reach*.12+bop*.26,
      .044+.037*breath+.22*stretch+.128*ha-.13*bop+.048*shock*sin(phase*5))
    H.rotation.y+=(ru.turn||0)*pi/180-walkU.weight*.224-.09*walkU.swing
    stalks.forEach((o,i)=>{o.rotation.z=.121*sin(phase*1.13+i)+bop*.31+.211*ha+shock*.14*sin(phase*5+i)})
    const big=(shock>.1 && c.face==='auto') || c.face==='kaget'
    const speech=ubiSpeech(c,time,action)
    const accent=speech.stress*a
    articulate(speech,big,ha,laugh?.98:c.face==='sinis'?.45:0,accent*sin(phase*.96),uFace)
    if(uFace){H.rotation.x+=uFace.pitch;H.rotation.z+=uFace.tilt+uFace.tremor*sin(t*22);stalks.forEach((o,i)=>o.rotation.z+=(i?1:-1)*uFace.inner*.6)}
    for(const {s,brow} of ubiBrows){brow.visible=!!uFace;if(uFace){const q=uFace,asym=s*q.asym*.42;const inner=.43+q.inner+asym,outer=.43+q.outer+asym; brow.bend(V(s*.48,inner,.91),V(s*.86,(inner+outer)*.5+.065,.88),V(s*1.25,outer,.70))}}
    H.rotation.x+=.075*accent
    H.rotation.z+=.047*accent*sin(phase*.88)
    H.position.y+=.042*accent
    stalks.forEach((o,i)=>o.rotation.z+=(i?1:-1)*.091*accent)
    const elder=sampleSpeech(c,time,ma,'mbah')
    const mBeat=elder.accent*a,mLift=elder.gesture*Math.min(a,1),mAsk=elder.question*a
    chest.rotation.z=.012*sin(t*3.25)+.035*stretch+.042*mLift-.029*mBeat
    J.rotation.set(-.057+.029*sin(phase*.73)+.147*mBeat-.062*mLift-.111*mAsk,
      -.247-.125*pull+.06*sin(t*2.71),-.029-.112*snap+.036*bop+.067*stretch)
    J.position.set(-.143*stretch+.148*snap,3.504+.025*breath,.01)
    const panic=ma==='fail'||ma==='shock'?a:0,wicked=ma==='grin'||ma==='cast'||ma==='laugh'
    mbahMouth(elder,mFace?mFace.smile:wicked?.96:-.95+.63*mLift,mFace?mFace.asym*2+.1*mLift:wicked?1:.32*mLift-.54*mAsk,
      mFace?mFace.open:ma==='laugh'?.57+.26*abs(beat):panic?.56:0,mFace?mFace.round:panic?.81:0)
    if(mFace){J.rotation.x+=mFace.pitch;J.rotation.z+=mFace.tilt+mFace.tremor*sin(t*22)}
    J.rotation.z+=.043*mBeat-.08*mAsk
    J.rotation.y+=.048*mLift*sin(phase*.81)
    J.position.y+=.053*mBeat
    for(const {s,brow} of mbahBrows){
      const lift=(s<0?.095:.037)*mLift+.036*mBeat+(s<0?.037:.121)*mAsk
      if(mFace){const q=mFace,inner=Math.min(.59,.42+q.inner+s*q.asym*.4),outer=Math.min(.62,.48+q.outer+s*q.asym*.4);brow.bend(V(s*.131,inner,.985),V(s*.391,Math.min(.64,(inner+outer)*.5+.045),.97),V(s*.795,outer,.63))}
      else brow.bend(V(s*.131,.342+lift-.041*mBeat,.978-.21*lift),
        V(s*.391,.554+lift,.896-.29*lift),V(s*.795,.55+.45*lift,.545))
    }
    const flutter=(.062*elder.open+.035*mBeat)*(1-reach)
    whiskRight.bend(V(0,-.321+flutter,1.046),V(.427,-.284+flutter,1.188),
      V(.847,-.893+flutter*1.76,.876),V(1.25,-.334+flutter*1.21,.766))
    J.rotation.y+=(rm.turn||0)*pi/180
    J.rotation.x+=ma==='nod'?.224*beat*a:ma==='laugh'?-.19*abs(beat)*a:-.124*panic
    J.rotation.z+=ma==='fail'?.182*sin(phase*4.3)*a:wicked?.083:0
    // Pivot at the elbow so the palm moves forward without stretching the sleeve.
    const magicM=fxCue(rm,p)
    const free=!paying&&!tug&&!panic&&ma!=='cast'&&(!rm.hand||rm.hand==='auto')
    const explain=free?mLift:0,emphasize=free?mBeat:0
    mbahArms.forEach((joint,i)=>{
      const up=ma==='cast'?1.52+.207*beat:ma==='fail'||ma==='shock'?1.21+.21*sin(phase*2):0
      joint.rotation.z=(i?1:-1)*max(up*a,!i&&rm.hand&&rm.hand!=='auto'?.86:0)
      const amount=i?(rm.prop&&rm.prop!=='none'?0:.18):1
      joint.rotation.z+=(i?1:-1)*amount*(.37*explain+.122*emphasize)
      joint.rotation.x=-amount*(.465*explain+.106*emphasize)
      mbahElbows[i].rotation.x=-amount*(1.03*explain+.28*emphasize)
      mbahPalms[i].rotation.x=-amount*(1.08*explain+.51*emphasize)
      mbahPalms[i].rotation.z=(i?-1:1)*(.28-.57*amount*explain)
      if(!up&&!paying&&!tug&&!(i&&rm.prop&&rm.prop!=='none')){
        joint.rotation.x+=(i?1:-1)*walkM.swing*(.36+.27*walkM.sprint)
        mbahElbows[i].rotation.x-=.54*walkM.sprint
        joint.rotation.z+=(i?1:-1)*walkM.leap*1.35
      }
      if(!paying&&!tug&&(!i||!rm.prop||rm.prop==='none')){
        const sign=i?1:-1
        joint.rotation.z+=magicM.cast*(sign*(i?.24:.49+.57*magicM.fire)-joint.rotation.z)
        joint.rotation.x+=magicM.cast*(-.89-joint.rotation.x)
        mbahElbows[i].rotation.x+=magicM.cast*(-.91+.69*magicM.fire-mbahElbows[i].rotation.x)
        mbahPalms[i].rotation.x-=.97*magicM.cast
      }
      if(paying&&!i)joint.rotation.z=-1.05*ease((p-.03)/.28)*(1-ease((p-.78)/.18))
    })
    fingers(digitsM,rm.hand||(ma==='cast'?'open':'auto'))
    if(explain>0)digitsM.forEach((m,i)=>{
      const length=i===2?.19:.021
      m.position.y-=length*explain
      m.scale.y+=length*explain
      m.rotation.z=(i-1)*.214*explain
    })
    poseHuman(jaka,rk,walkK,ja,'jaka')

    const extras=c.extras||[]
    for(const slot of pool)slot.K.visible=false
    extras.forEach((person,i)=>{
      const slot=pool[i]??(pool[i]=createSlot())
      const r=person.rig
      slot.K.visible=true
      slot.K.position.set(0,c.sale&&i===0?Math.max(.19,3.05-person.height*.025):0,0)
      slot.style(person)
      const walk=plan?.walk(slot.K,'guest'+i,'jaka')||animatePath(slot.K,r,p,'jaka',person.action,c.duration,c.speed)
      poseHuman(slot,r,walk,p>=(r.delay||0)?person.action:'idle','guest'+i);slot.alienStyle?.pose(t,walk)
      slot.kit.kits.jaka.update(r,t,p);slot.mouth.syncColors?.()
    })
    for(const o of eyes){
      const ubi=o.dir===1,s=Math.sign(o.x)
      const blink=1-.93*Math.pow(max(0,cos((t+(ubi?.83:.34))*2.53)),115)
      const rig=ubi?ru:rm
      const wide=rig.eyes==='round'||(rig.eyes!=='narrow'&&(ubi?big:panic>.16))
      o.e.scale.y=blink*(wide?1.28:1)
      const closed=ubi&&((laugh&&c.face==='auto')||c.face==='merem')
      o.sclera.visible=!closed
      const narrow=!wide&&(rig.eyes==='narrow'||(ubi?c.face==='sinis':tug||wicked))
      o.top.rotation.x=o.edge.rotation.x=closed?1.58:wide?-.856:narrow?.22:-.034
      o.e.rotation.z=(narrow?s*.111:0)+(ubi?.024:-.036)*s
      o.pupil.visible=!closed && blink>.32
      o.pupil.position.set(o.w*(o.dir*(wide?.16:.415)+.069*sin(t*4.9)),o.h*(wide?.02:narrow?-.48:-.24),o.d*(wide?.94:.765))
      if(!ubi&&!wide&&(!rig.eyes||rig.eyes==='auto')&&(!rig.look||rig.look==='auto')){
        o.top.rotation.x-=.238*mBeat+.437*mAsk
        o.edge.rotation.x=o.top.rotation.x
      }
      const f=ubi?uFace:mFace
      if(f){if(!rig.eyes||rig.eyes==='auto'){o.e.scale.y=blink*f.eye;o.sclera.visible=true;o.pupil.visible=blink>.32;o.top.rotation.x=o.edge.rotation.x=f.lid;o.e.rotation.z=-s*.07*(f.outer-f.inner)}o.pupil.scale.set(o.w*.125*f.pupil,o.w*.143*f.pupil,.038);o.pupil.position.set(o.w*(.045*sin(t*2)+f.tremor*.16*sin(t*26)),o.h*-.1,o.d*.99)}else o.pupil.scale.set(o.w*.125,o.w*.143,.038)
      if(rig.look==='up'&&!f)o.top.rotation.x=o.edge.rotation.x=-.43
      directEyes(o.e,o.pupil,rig,o.w,o.h,o.d)
    }
    ghost.visible=magic&&U.visible;ghost.position.set(U.position.x+(portrait?-.32:1.72)+.17*sin(t*3),U.position.y+3.69+.237*breath,U.position.z+1.41)
    ghost.rotation.z=.23*sin(phase*.89)
    ghost.scale.setScalar(.06+ease(gesture/.22)*(1-ease((gesture-.77)/.23))*(.853+.18*a))
    world.updateMatrixWorld(true)
    const local=(g,x,y,z)=>U.worldToLocal(g.localToWorld(V(x,y,z)))
    for(const leg of legs){
      const s=leg.s,hip=local(body,s*.303,-.408,0),{x,y,z,yaw,pitch}=walkU.foot(s),ankle=V(x,.23+y,.067+z)
      leg.foot.position.set(x,y,.11+z)
      leg.foot.rotation.set(pitch,yaw+s*(.10+.06*walkU.weight),0,'YXZ')
      // Relaxed planted stance: knee tracks the line from hip to ankle, not outward like a puppet.
      const knee=hip.clone().lerp(ankle,.52);knee.z+=.07+.06*abs(bop);knee.y+=.012+.04*bounce;knee.x+=.025*s+.07*bop
      knee.lerp(kneeAt(hip,ankle,V(s*.18,0,1),.405),max(walkU.weight,walkU.leap,min(1,walkU.tuck*4)))
      leg.knee.position.copy(knee)
      leg.upper.bend(hip,hip.clone().lerp(knee,.46),knee)
      leg.lower.bend(knee,knee.clone().lerp(ankle,.56),ankle)
    }
    hipHand.position.lerpVectors(V(-.531,.04,.153),V(-.716,-.123,.17+.33*walkU.swing),walkU.weight)
    hipHand.position.y+=.21*walkU.sprint+.34*walkU.leap
    hipHand.position.x-=.56*walkU.leap
    hipHand.position.z+=walkU.sprint*(.3+.24*walkU.swing)
    if(ru.prop&&ru.prop!=='none')hipHand.position.set(ru.prop==='wand'?-1.728:-1.32,.273+.07*breath,ru.prop==='wand'?1.071:.769)
    const magicU=fxCue(ru,p)
    if(!paying&&!tug&&(!ru.prop||ru.prop==='none'))hipHand.position.lerp(V(.105,.196,.813),magicU.cast)
    const shoulder=local(body,.321,.501,.04), hip=local(body,...hipHand.position.toArray())
    arms[0].bend(local(body,-.32,.493,0),local(body,-1.069,.259,ru.prop&&ru.prop!=='none'?.19:-.271+.28*walkU.swing),hip)
    const tip=local(J,-1.216,-.323,.815)
    const grip=tip.clone().add(portrait?V(.327*stretch,-1.245*stretch,2.35*stretch):V(-.89*stretch,-.495*stretch,.24*stretch))
    const wrist=local(body,.736,-.137,.139-.34*walkU.swing)
    fingers(digitsU,tug?'auto':ru.hand&&ru.hand!=='auto'?ru.hand:wave?'open':'auto')
    wrist.y+=.26*walkU.sprint+.61*walkU.leap
    wrist.x+=.45*walkU.leap
    wrist.z+=walkU.sprint*(.29-.22*walkU.swing)
    if(ru.hand&&ru.hand!=='auto')wrist.set(1.22,1.801,.904)
    const greet=wave?ease(gesture*c.duration/.31):0
    if(wave)wrist.lerp(V(1.897+.204*sin(phase*2)*a,2.526+.178*breath,1.039+.787*max(0,sin(U.rotation.y))),greet)
    if(action==='talk'&&ru.hand&&ru.hand!=='auto')wrist.y+=.24*accent
    if(action==='talk'&&(!ru.hand||ru.hand==='auto')){
      wrist.set(1.198+.14*sin(phase*.87)+.193*accent,1.71+.104*a*beat+.438*accent,.98+.165*accent)
    }
    if(paying){
      const target=U.worldToLocal(mbahPalms[0].getWorldPosition(V()));target.y+=.09;target.z+=.23
      const extend=ease((p-.05)/.36)*(1-ease((p-.62)/.29))
      wrist.lerp(target,extend*.93)
    }
    if(scared||magic)wrist.set(1.409-.256*shock,1.907+.165*beat,1.138)
    if(dance)wrist.set(1.582+.172*bop,1.756+.684*bop,.412)
    if(!paying&&!tug)wrist.lerp(V(.943+.777*magicU.fire,1.437+.36*magicU.fire,1.145),magicU.cast)
    wrist.y+=walkU.vertical
    hand.position.copy(wrist.lerp(grip,reach))
    hand.rotation.z=-.28*(1-reach)+greet*(1.67+.4*sin(phase*2))
    hand.rotation.z+=magicU.cast*1.32
    if(action==='talk')hand.rotation.z+=.35*accent
    const mid=shoulder.clone().lerp(hand.position,.532)
    mid.y-=wave?.589:.243*(1-reach)
    mid.x+=.432*(1-reach)+(portrait?2.46*reach:0)
    arms[1].bend(shoulder,mid,hand.position)
    const end=J.worldToLocal(U.localToWorld(grip))
    elastic.bend(V(-.028,-.321+flutter,1.047),V(-.442,-.303+flutter,1.168),
      V(-.816-(portrait?.05:.81)*stretch,-.867+1.76*flutter+(portrait?-.356:.421)*stretch-.636*snap,.911+(portrait?.91:.192)*stretch),end)
    kit.kits.ubi.update(ru,t,p);kit.kits.mbah.update(rm,t,p);kit.kits.jaka.update(rk,t,p)
    if(paying && p<.91){
      world.updateMatrixWorld(true)
      const a=hand.getWorldPosition(V()),b=mbahPalms[0].getWorldPosition(V());a.y+=.10;a.z+=.22;b.y+=.10;b.z+=.22
      const u=ease((p-.42)/.19);payment.visible=true;payment.position.copy(a.lerp(b,u));payment.rotation.y=.25+.8*u;payment.rotation.x=.12*Math.sin(p*pi);payment.scale.setScalar(1-.48*ease((p-.81)/.1))
    }
    if(c.sale&&c.extras.length&&kit.kits[c.cam]){
      kit.kits[c.cam].holder.visible=false
      pool[0].kit.kits.jaka.holder.visible=false
    }
    restoreHands=cashier?.(c,p,c.extras?.length?pool[0]:null,jaka,{U,H,body,hipHand,arms,hand})
    let transferView
    if(plan){
      const human=h=>({root:h.K,torso:h.torso,head:h.face,mouth:h.mouth,skin:h.leftHand.material,cloth:h.sleeveK.material,
        hide:side=>side===1?[h.sleeveK,h.palmK]:[h.leftHand,h.leftPalm,h.leftSleeve]})
      const people={jaka:human(jaka),
        ubi:{root:U,torso:body,head:H,ubi:true,skin:hipHand.material,cloth:hipHand.material,
          hide:side=>side===1?[arms[1],hand]:[arms[0],hipHand]},
        mbah:{root:M,torso:chest,head:J,mbah:true,skin:mbahPalms[1].children[0].material,cloth:mbahArms[1].children[0].children[0].material,
          hide:side=>[mbahArms[side===1?1:0]]}}
      extras.forEach((_,i)=>people['guest'+i]=human(pool[i]))
      for(const id of Object.keys(plan.tracks)){
        const actor=kit.kits[id]||pool[Number(id.slice(5))].kit.kits.jaka
        actor.holder.visible=false
      }
      transferView=transfers.pose(c,plan,people)
    }
    // Fit both actors on every aspect ratio, with closer solo shots.
    let focus=c.cam, width=9.75, height=5.91, target=V(-.18,2.584,.2)
    if(focus==='ubi'){target.set(-2.364,2.51,.29);width=4.93;height=5.53}
    if(focus==='mbah'){target.set(2.069,2.655,.26);width=4.841;height=5.87}
    if(focus==='close'){target.set(-.265,3.055,.55);width=9.58;height=4.9}
    if(portrait){
      width=focus==='close'?7.22:7.12
      target.set(-.083,2.09,.32)
    }
    if(trio){width=stack?8.48:12.13;height=stack?11.78:6.13;target.set(0,stack?1.81:2.63,.3)}
    if(pair||c.cam==='friends'){width=stack?6.84:8.68;height=stack?9.96:6.08;target.set(0,stack?2.18:2.66,.15)}
    if(soloK){width=4.75;height=6.28;target.set(0,2.66,.12)}
    if(outdoors && ['ubi','mbah','jaka'].includes(focus)){
      target.x=0
      width=5.7;height=6.9
    }
    const follow={ubi:U,mbah:M,jaka:K}[c.follow]
    if(follow?.visible){
      target.copy(follow.position).add(V(0,2.59,0))
      width=5.96;height=7.2
    }
    if(extras.length&&!follow?.visible){
      const roots=[U,M,K,...pool.map(slot=>slot.K)].filter(o=>o.visible)
      const xs=roots.map(o=>o.position.x),zs=roots.map(o=>o.position.z)
      const spanX=max(...xs)-min(...xs),spanZ=max(...zs)-min(...zs)
      const top=max(...roots.map(o=>o===U||o===M?5.35:5.68*o.scale.y),...extras.map(v=>v.height*.01* (5.8+Math.max(0,(v.head-100)*.032)+(v.base?.startsWith('alien@')?.65:0))))
      target.set((max(...xs)+min(...xs))/2,top*.48,(max(...zs)+min(...zs))/2)
      width=Math.hypot(spanX,spanZ)+4.45
      height=top+1.07+.25*spanZ+(outdoors?.6+.35*(spanZ+spanX*Math.abs(sin(c.angle*pi/180))):0)
      if(c.modelPreview){
        width=4.85;height=max(7.45,top*1.25);target.y=max(2.8,top*.47)
        if(c.modelPreview==='head'){const alien=extras[0].base?.startsWith('alien@');width=(alien?5.16:4.04)*extras[0].head/100;height=(alien?5.24:4.54)*extras[0].head/100;target.y=pool[0].face.position.y*pool[0].K.scale.y+(alien?.25:0)}
      }
    }
    if(warung&&!follow?.visible){
      target.set(0,2.86,.09)
      width=focus==='custom'?4.56:focus==='pair'||trio?8.27:c.extras.length?7.52:5.49
      height=focus==='custom'?7.08:c.extras.length?11.76:8.47
    }
    const decorated=[U.visible&&ru,M.visible&&rm,K.visible&&rk,...extras.map(v=>v.rig)].some(r=>r&&((r.hat&&r.hat!=='none')||['beam','surge'].includes(r.fx)))
    const headroom=(decorated?.99:0)+(M.visible&&posture!=='sit'?.94:0)+max(0,(U.visible&&c.move==='jump'||K.visible&&c.jaka==='jump'||M.visible&&c.mbah==='jump'||extras.some(v=>v.action==='jump'))?1.38:0)
    if(headroom&&!c.sale&&c.modelPreview!=='head'){height+=headroom;target.y+=headroom*.49}
    if(c.sale&&warung&&!follow?.visible){
      const timer=saleTime(c.sale,p)
      const atShelf=1-ease((timer-1.1)/1.59)
      const close=ease((timer-4.71)/1.15)*(1-ease((timer-9.83)/1.36))
      const finish=ease((timer-11.2)/1.55)
      target.set((focus==='ubi'?-.39:-.105)+1.58*atShelf+.097*close-.791*finish,3.063+.554*atShelf+.119*close-.426*finish,-1.521*atShelf+2.212*finish)
      height=6.39-.76*atShelf-.68*close;width=(focus==='ubi'?7.89:7.19)-3.196*atShelf-.795*close-1.5*finish
    }
    if(transferView&&!follow?.visible){
      target.copy(transferView.target);target.y=2.61
      target.x*=.74;target.z*=.8
      width=plan.pair?6.22:5.48;height=6.56
    }
    const move=c.travel
    const punch=ease((p-.09)/.072)*(1-ease((p-.73)/.16))
    const factor=move==='push'?1+.14*ease(p):move==='back'?1.14-.14*ease(p):move==='punch'?1+.142*punch:1
    const h=max(height,width/aspect)*(outdoors&&!follow?.visible&&['trio','friends','pair','duo','close'].includes(focus)?1.145:1)/(c.zoom*((portrait||stack)?1+(factor-1)*.42:factor))
    camera.top=h/2;camera.bottom=-h/2;camera.left=-h*aspect/2;camera.right=h*aspect/2
    const yaw=(c.angle+(move==='orbit'?(ease(p)-.5)*((portrait||stack)?12:24):0))*pi/180
    target.y+=c.lift
    camera.position.copy(target).add(V(19*sin(yaw),3.94,19*cos(yaw)))
    camera.lookAt(target);camera.updateProjectionMatrix()
    lens.near=.09
    const shot=c.pov&&c.pov!=='normal'&&poseView({T,V,c,p,aspect,lens,kit,pool,world,factor,transferView,cameraScene:outdoors?(c.set==='customworld'?scenery.root:village):null})
    if(shot){
      if(outdoors)village.userData.view?.(lens.position,shot.target)
      const wasVisible=shot.hide?.visible
      if(shot.hide)shot.hide.visible=false
      try{renderer.render(world,lens)}finally{if(shot.hide)shot.hide.visible=wasVisible}
    }else if(outdoors){
      const tracking=c.travel==='chase' && follow?.visible
      const followRig=follow===K?rk:follow===M?rm:ru
      let bearing=yaw
      if(tracking){
        const path=routeFor(followRig)
        const u=min(1,max(0,(p-(followRig.start||0))/((followRig.end??1)-(followRig.start||0))))
        const d=u*path.length,dir=path.at(d+1.5).sub(path.at(d-1.5))
        bearing+=pi+(dir.lengthSq()>.001?Math.atan2(dir.x,dir.z):follow.rotation.y)
      }
      const pitch=(c.pitch??16)*pi/180
      lens.aspect=aspect;lens.fov=42
      const distance=h/(2*Math.tan(lens.fov*pi/360))+.82
      lens.position.copy(target).addScaledVector(V(sin(bearing)*cos(pitch),sin(pitch),cos(bearing)*cos(pitch)),distance)
      lens.lookAt(target);lens.updateProjectionMatrix()
      village.userData.view?.(lens.position,target)
      renderer.render(world,lens)
    }else renderer.render(world,camera)
    const view=shot||outdoors?lens:camera,points=kit.anchors(view);lastQCView=view;lastQCTransfer=transferView
    extras.forEach((_,i)=>{
      const pt=pool[i].kit.anchors(view).jaka
      if(pt)points['guest'+i]=pt
    })
    return points
  }
  function overhead(radius,custom=false,actors=false){
    const top=new T.OrthographicCamera(-radius,radius,radius,-radius,.1,120)
    top.position.set(0,50,0);top.up.set(0,0,-1);top.lookAt(0,0,0)
    const visible=world.children.map(g=>g.visible),prev=world.fog
    world.children.forEach((g,i)=>g.visible=g===(custom?scenery.root:village)||!!g.isLight||(actors&&visible[i]&&g!==village&&g!==scenery.root))
    village.userData.view(top.position,V());world.fog=null
    renderer.render(world,top)
    world.children.forEach((g,i)=>g.visible=visible[i])
    world.fog=prev
  }
  function setOverview(azimuth,zoom,aspect){
    const cam=new T.PerspectiveCamera(42,aspect,.1,160);const a=azimuth*Math.PI/180;cam.position.set(Math.sin(a)*35/zoom,26/zoom,Math.cos(a)*35/zoom);cam.lookAt(0,1,0);const prev=world.fog;world.fog=null;renderer.render(world,cam);world.fog=prev
  }

  // A diagnostic called explicitly after a posed frame; the render path does
  // not perform raycasts or geometry scans unless Production QC asks for them.
  function qcSnapshot(c,time){
    world.updateMatrixWorld(true);const view=lastQCView;view.updateMatrixWorld(true);
    const specs=[{id:'ubi',root:U,head:H},{id:'mbah',root:M,head:J},{id:'jaka',root:K,head:jaka.face,h:jaka,rig:c.rig?.jaka,action:c.jaka},
      ...(c.extras||[]).map((v,i)=>({id:'guest'+i,root:pool[i]?.K,head:pool[i]?.face,h:pool[i],rig:v.rig,action:v.action}))].filter(o=>o.root?.visible&&o.head);
    const reports=[],actors=[],emit=(code,actor,message,severity='review')=>reports.push({code,actor,message,severity});
    const visibleMesh=o=>o.isMesh&&o.geometry&&o.material&&(!Array.isArray(o.material)?!(o.material.transparent&&o.material.opacity<.91):o.material.some(m=>!(m.transparent&&m.opacity<.91)));
    const inside=(m,root)=>{for(let o=m;o;o=o.parent)if(o===root)return true;return false};
    const bounds=(nodes)=>{const b=new T.Box3().makeEmpty();for(const node of nodes)node.traverseVisible(o=>{if(!visibleMesh(o))return;
      if(o.isInstancedMesh){if(!o.boundingBox)o.computeBoundingBox();if(o.boundingBox)b.union(o.boundingBox.clone().applyMatrix4(o.matrixWorld));}
      else{if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();if(o.geometry.boundingBox)b.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));}
    });return b};
    for(const v of specs){
      const root=v.root.getWorldPosition(V()),head=v.head.getWorldPosition(V()),q=head.clone().project(view);
      const report={id:v.id,root:root.toArray(),head:head.toArray(),screen:[(q.x+1)/2,(1-q.y)/2],reach:[],feet:null};
      if(v.h){
        const h=v.h;
        if(h.postureContact)report.posture=h.postureContact;
        for(const [side,sleeve,palm] of [[-1,h.leftSleeve,h.leftPalm?.visible?h.leftPalm:h.leftHand],[1,h.sleeveK,h.palmK]]){
          // Native sleeves are hidden during checkout/transfer. Check only
          // a visible limb, not a hidden pre-override hand.
          if(!sleeve?.visible||!palm?.visible)continue;
          const wrist=h.torso.worldToLocal(palm.getWorldPosition(V())),shoulder=V(side*.491,2.47,0),length=shoulder.distanceTo(wrist);
          report.reach.push({side,length:+length.toFixed(3)});
          if(length>1.78)emit('arm-reach',v.id,'Jangkauan tangan '+length.toFixed(2)+' unit; periksa siku, jarak barang, dan postur.',length>2.25?'high':'review');
        }
        const soles=h.legsK.map(l=>bounds(l.foot.children.slice(1))).filter(b=>!b.isEmpty()).map(b=>b.min.y);
        if(soles.length){report.feet=soles.map(y=>+y.toFixed(3));const minY=Math.min(...soles);
          const pose=v.rig?.bodyPose,active=v.action,groundLike=Math.abs(root.y)<.12;
          if(groundLike&&minY<-.13)emit('floor-penetration',v.id,'Telapak terukur di bawah lantai nominal '+minY.toFixed(2)+' unit; cek lokasi/pose.');
          if(groundLike&&minY>.18&&!['walk','run','jump','crouch'].includes(active)&&!['sitStool','kneel','stunned'].includes(pose)&&!v.rig?.gait)emit('feet-floating',v.id,'Kedua kaki di atas lantai nominal; cek pose atau alas.');
        }
      }
      actors.push(report);
    }
    if(Number.isFinite(lastQCTransfer?.reach)&&lastQCTransfer.reach>1.56)emit('transfer-reach',lastQCTransfer.owner||'prop','Genggaman aksi benda melebihi target 1.55 unit.');
    for(let i=0;i<actors.length;i++)for(let j=i+1;j<actors.length;j++){
      const a=actors[i],b=actors[j],distance=Math.hypot(a.root[0]-b.root[0],a.root[2]-b.root[2]);
      if(distance<.78&&Math.abs(a.root[1]-b.root[1])<.8)emit('actor-overlap',a.id+'/'+b.id,'Pangkal tubuh sangat dekat ('+distance.toFixed(2)+' unit). Periksa tumpang tindih atau pelukan yang disengaja.');
    }

    // Broad-phase overlap between independently placed scene props. Large
    // architecture is excluded; internal constituent meshes intentionally
    // intersect. AABB findings require visual review, not auto-repair.
    const structures=new Set(['kios','pelataran','house','shop','tree','light','portalDoor','ufo','dirt','marsRock','marsTerrain','sky','penunggu']);
    const independent=(scenery.qcObjects?.()||[]).filter(o=>!structures.has(o.type)).map(o=>({...o,b:bounds([o.root])})).filter(o=>!o.b.isEmpty());
    const volume=b=>{const v=b.getSize(V());return Math.max(0,v.x*v.y*v.z)};
    for(let i=0;i<independent.length;i++)for(let j=i+1;j<independent.length;j++){
      const a=independent[i],b=independent[j],den=Math.min(volume(a.b),volume(b.b));if(den<.015)continue;
      const shared=a.b.clone().intersect(b.b),f=shared.isEmpty()?0:volume(shared)/den;
      if(f>.53)emit('scene-prop-overlap',a.type+'#'+(a.index+1)+'/'+b.type+'#'+(b.index+1),'Batas 3D dua properti independen tumpang tindih '+Math.round(f*100)+'% dari volume yang kecil. Bisa disengaja; cek gambar.');
    }
    // Camera center in an actual solid box transform. Broad bounding box of
    // all instances is only used to reject distant objects, not as a hit.
    if(view===lens){
      const camPosition=view.getWorldPosition(V());let cameraBox=null;
      for(const o of scenery.qcObjects?.()||[]){
        o.root.traverseVisible(m=>{
          if(cameraBox||!visibleMesh(m)||m.geometry.type!=='BoxGeometry')return;
          if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
          const box=m.geometry.boundingBox?.clone().expandByScalar(-.005);
          if(!box||box.isEmpty())return;
          const local=camPosition.clone().applyMatrix4(m.matrixWorld.clone().invert());
          if(m.isInstancedMesh){
            if(!m.boundingBox)m.computeBoundingBox();
            if(!m.boundingBox?.containsPoint(local))return;
            const im=new T.Matrix4();
            for(let k=0;k<m.count;k++){m.getMatrixAt(k,im);if(box.containsPoint(local.clone().applyMatrix4(im.clone().invert()))){cameraBox=o.type+'#'+(o.index+1);break}}
          }else if(box.containsPoint(local))cameraBox=o.type+'#'+(o.index+1);
        });
        if(cameraBox)break;
      }
      if(cameraBox)emit('camera-in-box','camera','Posisi lensa berada di dalam mesh kotak '+cameraBox+'. Periksa clipping, atau rack focus yang disengaja.','high');
    }
    const skip=['first','rear','shoulder','otsLeft','otsRight','detail','top','low','overhead'].includes(c.pov);
    const focus=(c.speaker!=='none'&&specs.find(v=>v.id===c.speaker))||specs.find(v=>v.id===c.povActor)||(specs.length===1?specs[0]:null);
    if(focus&&!skip){
      const head=focus.head.getWorldPosition(V()),q=head.clone().project(view);
      if(Math.abs(q.x)>1.04||Math.abs(q.y)>1.04||q.z>1||q.z<-1)emit('face-out-of-frame',focus.id,'Wajah fokus keluar bingkai; cek maksud kamera.', 'high');
      else {
        const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(q.x,q.y),view);
        const distance=head.clone().sub(ray.ray.origin).dot(ray.ray.direction);
        if(distance>.25){
          ray.near=.06;ray.far=Math.max(.07,distance-.18);
          const obstacles=[];world.traverseVisible(m=>{if(visibleMesh(m)&&!inside(m,focus.root))obstacles.push(m)});
          const first=ray.intersectObjects(obstacles,false)[0];
          if(first){
            const block=specs.find(a=>inside(first.object,a.root))?.id||first.object.name||first.object.parent?.name||'objek scene';
            emit('face-occlusion',focus.id,'Sinar kamera ke pusat wajah terhalang '+block+'. Cek gambar, bukan otomatis gagal.');
          }
        }
        const y=(1-q.y)/2;
        if(c.captions&&c.text?.trim()&&y>.61&&y<.87)emit('caption-face',focus.id,'Wajah fokus berada di zona subtitle; cek keterbacaan.');
      }
    }
    return {time,camera:view===lens?'perspective':'orthographic',actors,flags:reports};
  }
  return {renderer,world,camera,lens,pose,overhead,setOverview,qcSnapshot,sceneBounds:scenery.bounds,roots:{ubi:U,mbah:M,jaka:K},guestSlots:pool}
}

