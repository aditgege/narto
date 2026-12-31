// The palm frame sits on the edge of the prop. +X points out, +Z towards
// the three fingers. The buyer grips the opposite edge with the frame reversed.
function buildCheckoutHands({T,V,root,group,mesh,ball,tube}){
  const jointGeo=new T.SphereGeometry(1,16,12)
  const linkGeo=new T.CylinderGeometry(1,1,1,12)
  const up=V(0,1,0),reverse=new T.Quaternion().setFromAxisAngle(up,Math.PI)
  function digit(frame,name){
    const joints=Array.from({length:4},()=>ball(frame,0xffffff,0,0,0,1,1,1,jointGeo))
    const links=Array.from({length:3},()=>mesh(frame,linkGeo,0xffffff,0,0,0))
    joints[3].name=name
    return (skin,r,points)=>{
      for(const [i,j] of joints.entries()){
        j.material=skin;j.position.copy(points[i]);j.scale.setScalar(r)
        if(!i)continue
        const link=links[i-1],delta=points[i].clone().sub(points[i-1])
        link.material=skin;link.scale.set(r,delta.length(),r)
        link.position.copy(points[i-1]).lerp(points[i],.5)
        link.quaternion.setFromUnitVectors(up,delta.normalize())
      }
    }
  }
  function arm(name){
    let thin=false
    const frame=group(root)
    frame.name=name
    const palm=ball(frame,0xffffff,.148,-.012,-.024,.135,.192,.157)
    const wrist=ball(frame,0xffffff,.19,-.042,-.172,.116,.125,.141)
    const fingers=['Kelingking','Tengah','Telunjuk','Ibu jari'].map(k=>digit(frame,k))
    const sleeve=tube(root,0xffffff,f=>thin?.106:.211-.091*f)
    const cap=ball(root,0xffffff,0,0,0,.107)
    return (body,side,customer,isUbi,t,smooth,goal)=>{
      thin=isUbi
      const skin=(isUbi?body.hipHand:body.leftHand).material
      const torso=isUbi?body.body:body.torso
      const local=(x,y,z)=>torso.localToWorld(V(side*x,y,z))
      const shoulder=isUbi?local(.321,.5,.04):local(.492,2.47,0)
      const idle=isUbi?local(.77,-.02,.275):local(.884,1.51,.362)
      if(customer)idle.z=Math.max(1.18,idle.z)
      else idle.z=Math.min(-1.16,idle.z)
      if(!customer&&side===1)idle.lerp(V(1.36,2.99,-1.97),1-smooth(.5,.83))
      idle.y+=.033*Math.sin(t*3.7+side)
      const rest=torso.getWorldQuaternion(new T.Quaternion())
      rest.multiply(new T.Quaternion().setFromEuler(new T.Euler(.4,customer?1.26:side===1?0:-1.45,1.05,'YXZ')))
      frame.position.copy(idle)
      frame.quaternion.copy(rest)
      let weight=0,spread=0,paper=false,reach=0
      if(goal){
        const {prop,bill,start,arrive,close,hold,open,release,leave,end}=goal
        reach=smooth(start,arrive)*(1-smooth(leave,end))
        weight=smooth(close,hold)*(1-smooth(open,release))
        spread=reach-weight
        paper=bill
        const q=prop.quaternion.clone()
        if(customer)q.multiply(reverse)
        const slide=1-smooth(arrive,close)*(1-smooth(release,leave))
        const edge=V((bill?.56:.327)+slide*.224,customer?-.025:.018,0)
        edge.applyQuaternion(q).add(prop.position)
        frame.position.lerp(edge,reach)
        const arc=4*reach*(1-reach)
        frame.position.y+=(!customer&&t<.6?.09:bill&&customer&&t<5.2?.05:.39)*arc
        if(!customer&&t<.6){
          frame.position.x-=.245*arc
          frame.position.z-=.71*arc
        }
        if(customer&&side===1)frame.position.x-=.22*arc
        frame.quaternion.slerp(q,reach)
      }
      palm.material=wrist.material=skin
      // Keep pads tangent to the print and the reverse face, even as the
      // package rolls. Starting at different times avoids a rigid claw.
      const front=paper?.021:.189,back=paper?.02:.185
      const far=customer?back:front,near=customer?front:back
      const relax=1-reach
      for(let i=0;i<3;i++){
        const y=(i-1)*.115,r=(i===0?.048:.053)*(isUbi?.92:1)
        const open=spread*(1+(1-i)*.17*weight*3)
        const z=far+r+.0004
        const len=(paper?.097:.143)-(i===0?.033:i===2?.012:0)
        const pts=[
          V(.147,y,.069),
          V(.089,y*1.04,paper?.118:.194),
          V(.001+.04*open,y*(1.03+.17*open),z+.026+.087*open),
          V(-len+.041*open,y*(.99+.32*open),z+.161*open)
        ]
        pts[1].lerp(V(.092,y,.164),relax)
        pts[2].lerp(V(-.013,y,.187),relax)
        pts[3].lerp(V(-.088,y,.121),relax)
        fingers[i](skin,r,pts)
      }
      const r=isUbi?.059:.067,z=-near-r-.0004
      const thumb=[V(.162,.066,-.079),V(.097,.103,paper?-.124:-.203),
        V(.003+.025*spread,.093+.043*spread,z-.028-.077*spread),
        V((paper?-.098:-.139)+.032*spread,.045+.083*spread,z-.141*spread)]
      thumb[1].lerp(V(.093,.109,-.134),relax)
      thumb[2].lerp(V(.007,.123,-.115),relax)
      thumb[3].lerp(V(-.043,.117,-.029),relax)
      fingers[3](skin,r,thumb)
      const cuff=frame.localToWorld(V(.196,-.05,-.222))
      const axis=cuff.clone().sub(shoulder)
      const length=axis.length()
      axis.normalize()
      const out=local(1,0,0).sub(local(0,0,0)).normalize()
      const depart=customer?smooth(11.77,12.42):0
      const pole=out.multiplyScalar(.67).add(V(0,-1,customer?.35:-.35))
      if(depart)pole.lerp(local(.62,0,-.24).sub(local(0,0,0)).add(V(0,-1,0)),depart)
      pole.addScaledVector(axis,-pole.dot(axis)).normalize()
      const bend=.14+.39/(1+Math.exp(5*(length-1.34)))
      const elbow=shoulder.clone().lerp(cuff,.51).addScaledVector(pole,bend*1.38)
      if(!customer&&side===1)elbow.z-=.66*smooth(.01,.42)*(1-smooth(1.03,1.69))
      if(!customer&&side===1)elbow.y+=.68*smooth(6.85,7.44)*(1-smooth(8.34,8.76))
      sleeve.material=cap.material=isUbi?skin:body.sleeveK.material
      // Let the forearm approach from outside the grip, including on turns.
      const forearm=cuff.clone().lerp(elbow,.85)
      const outside=V(.42,0,-.25).applyQuaternion(frame.quaternion)
      const atRisk=customer?(side===1?0:1-smooth(5.44,5.91)+smooth(10.1,10.67))
        :smooth(7.05,7.49)*(1-smooth(8.38,8.82))
      forearm.lerp(cuff.clone().add(outside),atRisk*reach)
      sleeve.bend(shoulder,shoulder.clone().lerp(elbow,.85),forearm,cuff)
      cap.position.copy(cuff);cap.scale.setScalar(isUbi?.106:.12)
    }
  }
  const serve=arm('Kasir · genggam'),free=arm('Kasir · bebas')
  const receive=arm('Pembeli · genggam'),carry=arm('Pembeli · bawa')
  const hidden=[]
  function replace(parts){
    for(const m of parts)if(m?.visible){hidden.push(m);m.visible=false}
  }
  function restore(){for(const m of hidden)m.visible=true;hidden.length=0}
  function hideHuman(h){replace([h.leftHand,h.leftPalm,h.palmK,h.leftSleeve,h.sleeveK])}
  return (t,smooth,clerk,buyer,ubi,item,cash,change)=>{
    hideHuman(clerk)
    if(ubi)replace([buyer.hand,buyer.hipHand,...buyer.arms])
    else hideHuman(buyer)
    // Absolute contact cues keep scrubbing and split clips identical.
    // Approach, slide over the edge, curl, hold, uncurl, slide out, retract.
    function grip(prop,start,arrive,close,hold,open=14,release=15,leave=16,end=17){
      if(t<start||t>end)return
      return {prop,bill:prop!==item,start,arrive,close,hold,open,release,leave,end}
    }
    // Both notes share the same pose at the drawer between 7.56 and 8.35.
    // Stay there with fingers open while switching between notes.
    const seller=grip(item,0,.48,.655,.82,3.59,3.7,3.79,4.46)
      ||(t<7.98&&grip(cash,5.32,6.04,6.17,6.31,7.58,7.72,7.98,15))
      ||grip(change,7.35,7.98,8.22,8.34,9.65,9.76,9.85,10.47)
    const goods=grip(item,2.42,3.16,3.31,3.45,4.51,4.64,4.78,5.49)
      ||grip(item,10.35,11.1,11.25,11.41)
    const take=grip(cash,4.48,4.91,5.06,5.2,6.44,6.55,6.62,7.4)
      ||grip(change,8.44,9.25,9.39,9.53,10.91,11.02,11.13,11.48)
    serve(clerk,1,false,false,t,smooth,seller)
    free(clerk,-1,false,false,t,smooth)

    receive(buyer,-1,true,ubi,t,smooth,take)
    carry(buyer,1,true,ubi,t,smooth,goods)
    return restore
  }
}
