// All measurements are in character space. Only the height of a useful hold
// is art-directed. Radius, taper, thickness and fingertip positions come from
// the actual triangles, including labels, rims and nested meshes.
function makeAdaptiveGrip({T,V,group,mesh,ball,anchor,alternate,holder,grip,skin,side,small}){
  const hand=group(holder),focus=group(holder)
  hand.name='Genggaman otomatis'
  const sphere=new T.SphereGeometry(1,16,12),cylinder=new T.CylinderGeometry(1,1,1,14)
  const up=V(0,1,0)
  const heights={phone:.15,bottle:.304,glass:.29,broom:0,box:.28,fan:.013,wand:0,
    jimat:.02,case:0,cash:.11,mic:.15,rose:0,scepter:0,duck:.28,plunger:0,
    noodles:.268,fish:.47,pan:.09,hammer:.15,orb:.41,scanner:.16,remote:.178,
    specimen:.47,keris:0,incense:.012,elixir:.36,coin:.404,ticket:.394,clover:.033}
  const palm=ball(hand,skin,0,0,0,.126,.197,.134)
  const wrist=ball(hand,skin,0,0,0,.122,.13,.14)
  const bridge=mesh(hand,cylinder,skin,0,0,0)
  const digits=Array.from({length:4},(_,i)=>{
    const g=group(hand)
    g.name=['Kelingking','Tengah','Telunjuk','Ibu jari'][i]
    const pads=Array.from({length:9},()=>ball(g,skin,0,0,0,1,1,1,sphere))
    const bones=pads.slice(1).map(()=>mesh(g,cylinder,skin,0,0,0))
    return (path,r)=>{
      for(const [k,pad] of pads.entries()){
        pad.visible=k<path.length
        if(pad.visible){pad.position.copy(path[k]);pad.scale.setScalar(r)}
        if(k){
          const bone=bones[k-1]
          bone.visible=pad.visible
          if(bone.visible)link(bone,path[k-1],path[k],r)
        }
      }
    }
  })
  function link(b,a,c,r){
    const d=c.clone().sub(a)
    b.position.copy(a).lerp(c,.5)
    b.scale.set(r,d.length(),r)
    b.quaternion.setFromUnitVectors(up,d.normalize())
  }

  // Clip triangle edges against a horizontal slab. Sampling just the mesh
  // vertices would miss long shafts with no intermediate vertex rings.
  function sections(item,scale,bands){
    const rows=bands.map(()=>[])
    // An explicit bar is useful for objects like a suitcase. Rotate its
    // axis to Y for the same solver, then undo the rotation at the wrist.
    const handle=item.children.find(child=>child.userData.horizontalGrip)
    if(handle)visit(handle,new T.Matrix4().makeRotationZ(-side*Math.PI/2))
    else for(const child of item.children)visit(child,new T.Matrix4())
    return rows
    function visit(node,parent){
      if(!node.visible)return
      node.updateMatrix()
      const matrix=new T.Matrix4().multiplyMatrices(parent,node.matrix)
      if(node.isMesh){
        const {index,attributes:{position:pos}}=node.geometry
        const pts=Array.from({length:pos.count},(_,i)=>V().fromBufferAttribute(pos,i).applyMatrix4(matrix).multiplyScalar(scale))
        const count=index?index.count:pos.count
        const get=i=>pts[index?index.getX(i):i]
        for(let j=0;j<count;j+=3){
          const a=get(j),b=get(j+1),c=get(j+2)
          edge(a,b);edge(b,c);edge(c,a)
        }
      }
      for(const child of node.children)visit(child,matrix)
    }
    function edge(a,b){
      for(let i=0;i<bands.length;i++){
        const [lo,hi]=bands[i]
        if((a.y<lo&&b.y<lo)||(a.y>hi&&b.y>hi))continue
        if(a.y>=lo&&a.y<=hi)rows[i].push(side*a.x,a.z)
        if(a.y===b.y)continue
        for(const y of [lo,hi]){
          const u=(y-a.y)/(b.y-a.y)
          if(u>0&&u<1)rows[i].push(side*(a.x+u*(b.x-a.x)),a.z+u*(b.z-a.z))
        }
      }
    }
  }
  function support(row,x,z){
    let d=-Infinity
    for(let i=0;i<row.length;i+=2)d=Math.max(d,row[i]*x+row[i+1]*z)
    return d
  }
  const orientation=new T.Quaternion()
  let last='',pivot=V(),span=1
  function fit(item,key,scale,offset=0){
    const horizontal=item.children.some(child=>child.userData.horizontalGrip)
    orientation.setFromAxisAngle(V(0,0,1),horizontal?side*Math.PI/2:0)
    const cy=(item.userData.gripY??heights[key]??0)*scale+offset
    const fitScale=Math.min(1,scale*(horizontal?1:1.34))
    const spacing=(small?.107:.117)*fitScale
    const ys=[cy-spacing,cy,cy+spacing,cy+.047]
    const radii=[.05,.055,.052,.066].map(r=>r*(small?.91:1)*fitScale)
    const rows=sections(item,scale,[[cy-.212,cy+.212],...ys.map((y,i)=>[y-radii[i],y+radii[i]])])
    // Back up to the whole mesh for a short object without a full grip band.
    let hull=rows[0]
    if(!hull.length)hull=sections(item,scale,[[-Infinity,Infinity]])[0]
    if(!hull.length)throw Error('Prop kosong '+key)
    const x=support(hull,1,0),l=-support(hull,-1,0)
    const front=support(hull,0,1),back=-support(hull,0,-1)
    const mid=(front+back)/2,depth=front-back
    span=Math.max(x-l,depth)
    // The animated wrist remains fixed as the object grows inward from it.
    pivot.set(side*(x+.142),cy-.024,back-.265)
    palm.position.set(side*(x+.13),cy-.008,mid-.018)
    wrist.position.copy(pivot)
    link(bridge,wrist.position,palm.position,.114)
    // Precision pinch for coin, paper and candy. Two active digits meet the
    // actual outer edge; the other digits curl away from the readable face.
    if(item.userData.gripStyle==='pinch'){
      const edge=x,frontZ=front,backZ=back,r=.046*fitScale,offset=Math.min(.035,Math.max(.014,(x-l)*.10));
      palm.position.set(side*(edge+.15),cy-.052,mid-.01);
      pivot.set(side*(edge+.17),cy-.063,back-.24);
      wrist.position.copy(pivot);link(bridge,wrist.position,palm.position,.11);
      for(let i=0;i<4;i++){
        let path,sign=i===3?-1:1;
        if(i>=2){
          const surface=i===3?backZ:frontZ;
          path=[V(side*(edge+.155),cy+.043,mid),V(side*(edge+.102),cy+.018,surface+sign*r*.86),V(side*(edge+.03),cy+.012,surface+sign*(r+.006)),V(side*(edge-offset),cy+.012,surface+sign*(r+.004))];
        }else{
          const y=cy-.045-(1-i)*.085;
          path=[V(side*(edge+.16),y,mid),V(side*(edge+.21),y,mid+.065),V(side*(edge+.155),y-.035,mid+.103),V(side*(edge+.118),y-.065,mid+.041)];
        }
        fitted[i]={path,r,sign};digits[i](path,r);
      }
      return;
    }
    for(let i=0;i<4;i++){
      const row=rows[i+1].length?rows[i+1]:hull
      const r=radii[i],y=ys[i],sign=(i===3?-1:1)*(depth<(x-l)*.56?-1:1)
      const border=support(row,1,0),face=support(row,0,sign)
      // The difference between the diagonal support line and the corner
      // distinguishes a square edge from a curved one without a type switch.
      const rounded=depth>(x-l)*.56&&border+face-support(row,1,sign)>.145*Math.min(depth,x-l)
      const path=[V(side*(x+.13),y,mid+sign*.024)]
      let prev
      const wrap=Math.min(141,93+9/Math.max(.14,span))
      for(let j=0;j<=7;j++){
        const angle=(rounded?wrap:90)*j*Math.PI/(7*180)
        const a=Math.cos(angle),b=sign*Math.sin(angle)
        const d=support(row,a,b)+r+.00045
        if(prev){
          const [p,q,h]=prev,det=p*b-q*a
          const joint=V(side*(h*b-q*d)/det,y,(p*d-h*a)/det)
          const from=path.at(-1),distance=side*(from.x-joint.x)
          const remain=.46-(border-side*from.x)
          if(distance>remain&&rounded){
            path.push(from.clone().lerp(joint,Math.max(0,remain/distance)))
            break
          }
          path.push(joint)
        }
        prev=[a,b,d]
      }
      if(!rounded){
        const inset=Math.min((border+support(row,-1,0))*.44,[.111,.157,.143,.136][i])
        path.push(V(side*(border-inset),y,sign*(face+r+.00045)))
      }
      fitted[i]={path,r,sign}
      digits[i](path,r)
    }
  }
  // Also support a free prop with a moving pose in world coordinates.
  // The same tangents drive closure, but neither hand owns the prop mesh.
  const fitted=[]
  function contact(item,key,percent,offset){
    const id=key+':'+percent+':'+offset
    if(last!==id){
      fit(item,key,percent/100,offset)
      last=id
    }
    return pivot.clone().applyQuaternion(orientation)
  }
  function articulate(open,material){
    hand.quaternion.copy(orientation)
    hand.position.copy(pivot).applyQuaternion(orientation).negate()
    hand.traverse(m=>{if(m.isMesh)m.material=material})
    for(let i=0;i<4;i++){
      const {path,r,sign}=fitted[i]
      digits[i](path.map((point,k)=>{
        const u=k/(path.length-1),v=open*u
        return V(point.x+side*.092*v,point.y+(i-1)*.022*v,point.z+sign*.162*v)
      }),r)
    }
  }
  const hidden=[]
  function restore(){
    for(const obj of hidden)obj.visible=true
    hidden.length=0
  }
  function update(item,key,percent,t,point){
    for(const obj of [anchor,alternate])if(obj?.visible){obj.visible=false;hidden.push(obj)}
    const scale=percent/100
    if(last!==key+':'+percent){
      fit(item,key,scale)
      last=key+':'+percent
    }
    holder.position.copy(point)
    holder.rotation.set(.045*Math.sin(t*2.2),side*(-.125+.065*Math.sin(t*1.8)),side*(.055+.032*Math.cos(t*2)))
    if(key==='broom')holder.rotation.z=-side*(.29+.072*Math.sin(t*2.8))
    grip.scale.setScalar(scale)
    // Keep animated objects such as coins and clovers in the hand frame.
    hand.quaternion.copy(item.quaternion).multiply(orientation)
    hand.position.copy(pivot).applyQuaternion(hand.quaternion).negate()
    grip.position.copy(hand.position)
    if(key==='broom'){
      // Slide the uniform shaft through the contact band so its lowest
      // bristles skim the floor, even for a shorter actor.
      const tips=item.userData.tips
      const floorY=Math.min(...tips.map(tip=>grip.localToWorld(tip.clone()).y))
      const rise=grip.localToWorld(V(0,1,0)).y-grip.localToWorld(V()).y
      grip.position.y+=T.MathUtils.clamp((.008-floorY)/rise,-1.06,.99)*scale
    }
    focus.position.copy(palm.position).lerp(pivot,.5)
    focus.position.x-=side*(.138+Math.min(span*.35,.23))
    focus.position.z+=.12
    focus.position.sub(pivot).applyQuaternion(hand.quaternion)
    focus.userData.span=span
  }
  return {update,restore,focus,contact,articulate}
}
