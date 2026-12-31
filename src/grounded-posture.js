// Grounded human/alien body posture solver, independent of shot and camera.
// All contact targets are solved in actor-root space, then converted through
// the actual scaled torso. Avoids hands sliding into the legs when torso drops.
function groundedPosture({T,V,parts,rk,walkK,act,p,gesture,emphasis,fingers,stick,ja,seatHeight=1.10}){
 const {K,torso,hips,legsK,leftHand,leftSleeve,leftPalm,leftDigits,palmK,sleeveK,digitsK}=parts
 const weight=(name)=>{const from=rk.bodyPoseFrom||'auto',to=rk.bodyPose||'auto';return act?Number(from===name)*(1-act.u)+Number(to===name)*act.u:Number(to===name)}
 const sit=weight('sitStool'),kneel=weight('kneel'),w=Math.min(1,sit+kneel)
 parts.postureContact=null;if(w<.0001)return
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
 const blend=(a,b,ratio)=>a+(b-a)*ratio
 const build=clamp(torso.scale.x,.86,1.17),height=Math.max(.65,K.scale.y)
 const normalHip=hips.position.y
 // Seat top is 1.10 scene units. Hips have .42-unit vertical radius.
 const seatedHip=clamp(seatHeight/height+.412,.85,2.65)
 const seatAnchorY=seatedHip+.098,seatAnkleY=Math.max(.359,seatAnchorY-1.62)
 const seatFootY=seatAnkleY-.359,seatFootZ=clamp(Math.sqrt(Math.max(.08,1.65**2-(seatAnchorY-seatAnkleY)**2)),.28,.91)
 const kneeHip=.92
 const targetHip=(sit*seatedHip+kneel*kneeHip)/w
 const delta=(targetHip-normalHip)*w
 torso.position.y+=delta;hips.position.y+=delta
 // Weight moves back over heels rather than sinking into the ground.
 const back=-.14*kneel;torso.position.z=back;hips.position.z=back
 torso.rotation.x+=.055*kneel
 // Exact transformed ellipsoid support for the visible foot meshes. This
 // accounts for heel/toe roll and all six alien boot silhouettes.
 function soleMin(foot){
   let min=Infinity;const rotation=new T.Matrix4().makeRotationFromQuaternion(foot.quaternion)
   function visit(obj,parent){
     if(!obj.visible)return;obj.updateMatrix();const m=new T.Matrix4().multiplyMatrices(parent,obj.matrix)
     if(obj.isMesh&&obj.geometry){
       const e=m.elements,g=obj.geometry
       if(g.type==='SphereGeometry'){const r=g.parameters.radius??1;min=Math.min(min,e[13]-r*Math.hypot(e[1],e[5],e[9]))}
       else{if(!g.boundingBox)g.computeBoundingBox();const q=g.boundingBox;for(const x of [q.min.x,q.max.x])for(const y of [q.min.y,q.max.y])for(const z of [q.min.z,q.max.z])min=Math.min(min,V(x,y,z).applyMatrix4(m).y)}
     }
     obj.children.forEach(o=>visit(o,m))
   }
   // First child of each foot is the painted ground shadow.
   foot.children.slice(1).forEach(o=>visit(o,rotation));return Number.isFinite(min)?min:0
 }
 const femurs=[],diagnostics=[]
 for(const leg of legsK){
   const {s,foot,knee}=leg,hip=V(s*.365*build+walkK.sway*(1-w),1.718+walkK.bob+delta,back+s*.044*walkK.swing*(1-w))
   const orig=foot.position.clone(),origPitch=foot.rotation.x,origYaw=foot.rotation.y
   const sitFoot=V(s*.46*build,seatFootY,seatFootZ),kneelFoot=V(s*.43*build,0,-.57)
   const footGoal=sitFoot.clone().multiplyScalar(sit/w).addScaledVector(kneelFoot,kneel/w)
   foot.position.lerp(footGoal,w);foot.rotation.x=origPitch*(1-w)+1.04*kneel
   foot.rotation.y=origYaw*(1-w)+s*.13*w;foot.rotation.z*=1-w
   const min=soleMin(foot)
   foot.position.y=Math.max(foot.position.y,-min+.004)
   // True rotated ankle pivot, not a fake vertical leg.
   const ankle=V(0,.359,0).applyQuaternion(foot.quaternion).add(foot.position)
   const seatHip=V(s*.365*build,seatedHip+.098,0)
   const seatAnkle=V(s*.46*build,seatAnkleY,seatFootZ)
   const seatKnee=kneeAt(seatHip,seatAnkle,V(s*.12,0,1),.84)
   const kneeGoal=seatKnee.multiplyScalar(sit/w).addScaledVector(V(s*.50*build,.275,.48),kneel/w)
   knee.position.lerp(kneeGoal,w)
   stick(leg.top,hip,knee.position);stick(leg.low,knee.position,ankle)
   if(parts.marsBody&&leg.trouser){const ctl=knee.position.clone().multiplyScalar(2).sub(hip.clone().add(ankle).multiplyScalar(.5));leg.trouser.bend(hip,ctl,ankle)}
   femurs.push({s,hip,knee:knee.position.clone()})
   diagnostics.push({side:s,kneeY:+knee.position.y.toFixed(3),soleY:+(foot.position.y+min).toFixed(3),upper:+hip.distanceTo(knee.position).toFixed(3),lower:+ankle.distanceTo(knee.position).toFixed(3)})
 }
 // Solve hand targets on individual thighs after the torso and knees are set.
 // Every hand keeps its own lane and elbow bend; no wrists cross or fuse.
 K.updateMatrixWorld(true)
 const held=rk.prop&&rk.prop!=='none'
 const handInfo=[]
 for(const f of femurs){
   const s=f.s,node=s<0?leftHand:palmK,sleeve=s<0?leftSleeve:sleeveK,
     free=!(s<0&&held)
   const surface=f.hip.clone().lerp(f.knee,sit>=kneel?.72:.90)
   surface.y+=.27;surface.x+=s*.025;surface.z+=.025+.16*kneel
   // Palm center sits just above padded thigh surface, not buried in knee.
   const contact=surface.clone().add(V(0,.12,0))
   const speaking=ja==='talk',intent=ja==='wave'||ja==='shrug'||(rk.hand&&rk.hand!=='auto')
   const lift=free&&s>0&&speaking?Math.min(.19,.12*gesture+.07*emphasis):0
   const goal=contact.clone().add(V(0,lift,lift*.25))
   if(!free){
     // Keep small everyday props in a natural lap/chest hold. Existing
     // geometry-aware adaptive grip still owns finger wrapping/orientation.
     const base=f.hip.clone();goal.set(s*.67*build,base.y+.34,.80)
     if(rk.prop==='phone'){goal.y+=.04;goal.z+=.07;}
     if(kneel>sit){goal.y=base.y+.45;goal.z=.68}
   }
   const wrist=torso.worldToLocal(K.localToWorld(goal.clone()))
   const shoulder=V(s*.53,2.47,0)
   let strength=w;if(intent&&free&&s>0)strength*=.36
   const dist=shoulder.distanceTo(wrist)
   if(dist>1.42)wrist.copy(shoulder.clone().add(wrist.clone().sub(shoulder).setLength(1.42)))
   node.position.lerp(wrist,strength)
   // Use a bounded two-bone elbow, with backward/outward bend. A quadratic
   // sleeve passes through the elbow at t=.5, preserving connected shoulders.
   const elbow=kneeAt(shoulder,node.position,V(s*.33,-.38,-.86),.735)
   const control=elbow.clone().multiplyScalar(2).sub(shoulder.clone().add(node.position).multiplyScalar(.5))
   sleeve.bend(shoulder,control,node.position)
   if(free){
     const palm=s<0?leftPalm:palmK
     if(palm){
       if(s<0){leftPalm.visible=true;leftHand.visible=false;leftPalm.position.copy(node.position)}
       const desired=new T.Quaternion().setFromEuler(new T.Euler(.23*sit+.27*kneel,-s*Math.PI/2,0,'XYZ'))
       desired.premultiply(torso.quaternion.clone().invert())
       palm.quaternion.slerp(desired,strength)
       const ds=s<0?leftDigits:digitsK;fingers(ds,'auto',true);ds.forEach((m,i)=>{m.position.x=.285;m.scale.x=.184;m.rotation.z=(i-1)*.085})
     }
   }else if(leftPalm){leftPalm.position.copy(node.position)}
   const posed=K.worldToLocal(node.getWorldPosition(V()))
   handInfo.push({side:s,held:!free,reach:+shoulder.distanceTo(node.position).toFixed(3),restError:free?+posed.distanceTo(goal).toFixed(3):null,palm:posed.toArray().map(v=>+v.toFixed(3))})
 }
 parts.postureContact={seatHeight:+seatHeight.toFixed(3),sit:+sit.toFixed(3),kneel:+kneel.toFixed(3),hipBottom:+((hips.position.y-.42)*height).toFixed(3),legs:diagnostics,hands:handInfo};
}
