// Original JOJO MART fantasy acting solver: deterministic feet, grounded pelvis, bounded sleeves.
// No change to old shots unless the stage opts into this library.
function createBattleActingV1(T){
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)},L=(a,b,u)=>a+(b-a)*u;
 const pose={
 guard:[1.48,.17,.07,-.19,-.07,.09,[-.63,2.54,.58],[.64,2.37,.68],0,0],
 glare:[1.45,.28,.10,-.21,-.17,.18,[-.78,1.94,.28],[.82,1.95,.30],0,0],
 shout:[1.58,.10,-.12,.28,-.12,-.09,[-.80,2.18,.42],[.44,2.78,.79],0,1],
 wind:[1.34,-.11,-.14,-.46,.18,.06,[-.52,2.35,.68],[.91,2.21,-.64],1,0],
 thrust:[1.46,.37,.17,.44,-.15,.02,[-.88,2.12,-.32],[.34,2.50,1.23],0,1],
 recoil:[1.39,-.25,.17,-.27,.23,-.17,[-.68,2.89,.54],[.76,2.78,.46],1,1],
 shield:[1.27,.34,-.25,.18,-.26,.15,[-.44,2.89,.71],[.37,2.78,.79],1,1],
 evade:[1.28,.22,.30,-.27,-.13,-.20,[-.93,2.43,.27],[.65,2.83,.50],1,1],
 scoop:[1.25,.29,-.10,-.27,-.18,.09,[-.45,1.93,.79],[.46,1.94,.83],1,1],
 lift:[1.52,-.04,-.14,.16,.12,.08,[-.47,2.93,.61],[.48,2.94,.72],1,1],
 throw:[1.43,.32,.15,.38,-.12,.04,[-.71,2.22,-.18],[.22,2.70,1.23],0,1],
 stagger:[1.24,-.33,-.25,-.19,.25,.18,[-.99,2.84,.15],[.94,2.68,-.23],1,1],
 settle:[1.49,.20,.09,.04,-.10,-.05,[-.62,2.41,.64],[.63,2.45,.61],0,0]
 };
 // Each track: named key pose with a normalized cut-local timestamp.
 const tracks={
 glare:[[[0,'guard'],[.25,'glare'],[.63,'glare'],[1,'guard']],[[0,'guard'],[1,'guard']]],
 insult:[[[0,'guard'],[.16,'wind'],[.34,'shout'],[.66,'shout'],[1,'guard']],[[0,'guard'],[.5,'shield'],[1,'guard']]],
 reply:[[[0,'guard'],[1,'guard']],[[0,'guard'],[.15,'wind'],[.36,'shout'],[.63,'shout'],[1,'guard']]],
 powerRed:[[[0,'scoop'],[.22,'wind'],[.61,'lift'],[1,'thrust']],[[0,'guard'],[1,'guard']]],
 powerBrown:[[[0,'guard'],[1,'guard']],[[0,'scoop'],[.25,'scoop'],[.63,'lift'],[1,'throw']]],
 attack:[[[0,'guard'],[.18,'wind'],[.34,'wind'],[.49,'thrust'],[.72,'thrust'],[.86,'recoil'],[1,'guard']],[[0,'guard'],[.37,'shield'],[.64,'shield'],[.82,'recoil'],[1,'guard']]],
 dodge:[[[0,'thrust'],[.28,'guard'],[.69,'glare'],[1,'guard']],[[0,'shield'],[.17,'evade'],[.42,'evade'],[.65,'stagger'],[.83,'settle'],[1,'guard']]],
 counter:[[[0,'guard'],[.35,'glare'],[.64,'shield'],[1,'recoil']],[[0,'guard'],[.18,'scoop'],[.35,'lift'],[.48,'wind'],[.61,'throw'],[.83,'throw'],[1,'guard']]],
 impact:[[[0,'shield'],[.12,'stagger'],[.41,'stagger'],[.61,'evade'],[.81,'settle'],[1,'guard']],[[0,'throw'],[.26,'recoil'],[.58,'glare'],[1,'guard']]],
 brawlA:[[[0,'guard'],[.17,'wind'],[.41,'thrust'],[.63,'thrust'],[.82,'recoil'],[1,'guard']],[[0,'guard'],[.19,'scoop'],[.38,'lift'],[.55,'throw'],[.75,'stagger'],[1,'guard']]],
 brawlB:[[[0,'glare'],[.18,'wind'],[.35,'thrust'],[.61,'thrust'],[.85,'guard'],[1,'glare']],[[0,'guard'],[.2,'shield'],[.42,'evade'],[.68,'stagger'],[.88,'settle'],[1,'guard']]],
 brawlC:[[[0,'guard'],[.21,'shield'],[.42,'evade'],[.66,'stagger'],[.86,'settle'],[1,'guard']],[[0,'scoop'],[.25,'lift'],[.46,'throw'],[.72,'throw'],[.89,'recoil'],[1,'guard']]]
 };
 // Shared root/foot endpoints maintain screen continuity for the first duel.
 const motion={
 powerRed:[[-3.4,7.35,-3.4,7.35,0,1,.1],[3.4,7.35,3.4,7.35,0,1,-1.35]],
 powerBrown:[[-3.4,7.35,-3.4,7.35,0,1,1.4],[3.4,7.35,3.4,7.35,0,1,-.45]],
 glare:[[-3.4,7.35,-3.4,7.35,0,1,1.4],[3.4,7.35,3.4,7.35,0,1,-1.4]],
 insult:[[-3.4,7.35,-3.4,7.35,0,1,1.4],[3.4,7.35,3.4,7.35,0,1,-1.4]],
 reply:[[-3.4,7.35,-3.4,7.35,0,1,1.4],[3.4,7.35,3.4,7.35,0,1,-1.4]],
 attack:[[-3.4,7.35,-2.0,7.35,.12,.51,1.46],[3.4,7.35,3.4,7.35,0,1,-1.46]],
 dodge:[[-2.0,7.35,-2.0,7.35,0,1,1.46],[3.4,7.35,5.2,8.65,.13,.77,-1.46]],
 counter:[[-2.0,7.35,-2.0,7.35,0,1,1.46],[5.2,8.65,4.1,8.50,.1,.52,-1.68]],
 impact:[[-2.0,7.35,-4.45,8.60,.09,.78,1.52],[4.1,8.50,4.1,8.50,0,1,-1.68]],
 brawlA:[[-4.45,8.60,-2.15,8.05,.05,.61,1.55],[4.1,8.5,2.05,8.05,.08,.61,-1.58]],
 brawlB:[[-4.1,7.7,-2.65,7.8,.06,.41,1.55],[2.5,7.5,4.2,9.7,.25,.85,-1.56]],
 brawlC:[[-2.6,7.8,-4.1,9.2,.27,.86,1.52],[4.0,8.5,2.65,8.35,.05,.49,-1.62]]
 };
 function samplePose(track,q){
  let k=0;while(k<track.length-2&&q>track[k+1][0])k++;let [u,a]=track[k],[v,b]=track[k+1],f=ease((q-u)/Math.max(.001,v-u));return pose[a].map((x,i)=>Array.isArray(x)?x.map((z,j)=>L(z,pose[b][i][j],f)):L(x,pose[b][i],f))
 }
 function rotateXZ(x,z,yaw){return V(Math.cos(yaw)*x+Math.sin(yaw)*z,0,-Math.sin(yaw)*x+Math.cos(yaw)*z)}
 function solveJoint(a,b,pole,length){let dir=b.clone().sub(a),d=dir.length();if(d<1e-5)dir.set(0,1,0);else dir.divideScalar(d);pole.addScaledVector(dir,-pole.dot(dir));if(pole.lengthSq()<1e-6)pole.set(1,0,0);pole.normalize();return a.clone().lerp(b,.5).addScaledVector(pole,Math.sqrt(Math.max(.0001,length*length-d*d*.25)))}
 function stick(mesh,a,b){mesh.position.copy(a).lerp(b,.5);mesh.scale.y=a.distanceTo(b)/2+.09;mesh.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())}
 function fingers(digits,open){for(let i=0;i<digits.length;i++){let o=digits[i];o.position.x=.211+.132*open;o.scale.x=.148+.091*open;o.rotation.z=(i-1)*.298*open}}
 function arm(slot,sg,target,open){
  const shoulder=V(sg*.491,2.466,0),wrist=V(...target),d=wrist.clone().sub(shoulder),len=d.length();if(len>1.33)wrist.copy(shoulder).add(d.setLength(1.33));
  const elbow=solveJoint(shoulder,wrist,V(sg*.63,-.7,-.08),.69),palm=sg===1?slot.palmK:slot.leftPalm;
  if(sg<0)slot.leftHand.position.copy(wrist);if(palm){palm.position.copy(wrist);const dir=wrist.clone().sub(elbow).normalize();palm.quaternion.setFromUnitVectors(V(sg===1?1:-1,0,0),dir);fingers(sg===1?slot.digitsK:slot.leftDigits,open)}
  (sg===1?slot.sleeveK:slot.leftSleeve).bend(shoulder,elbow,wrist);return {len:shoulder.distanceTo(wrist),elbow:shoulder.distanceTo(elbow),forearm:elbow.distanceTo(wrist)}
 }
 function feet(m,q,lead){
  const [x,z,ex,ez,from,to,yaw]=m,dist=Math.hypot(ex-x,ez-z),n=dist>.06?Math.max(2,2*Math.ceil(dist/1.0)):0,part=(to-from)/Math.max(1,n);
  const anchor=(sg,f)=>V(L(x,ex,f),0,L(z,ez,f)).add(rotateXZ(sg*.43,sg*lead*.30,yaw));
  return [-1,1].map(sg=>{
   let pos=anchor(sg,0),lift=0,phase=0;
   for(let j=0;j<n;j++){let moving=j%2===0?lead:-lead;if(moving!==sg)continue;let e=from+(j+1)*part,u=clamp((q-(e-part))/Math.max(.001,part)),target=anchor(sg,Math.min(1,(Math.floor(j/2)+1)/(n/2)));
    if(u>=1)pos=target;else if(u>0){pos.lerp(target,ease(u));lift=Math.sin(Math.PI*u)*(.20+.06*Math.min(2,dist));phase=u;break}else break}
   return {sg,pos,lift,phase}
  })
 }
 function apply(slot,beat,role,q,customPath=null){
  const tr=tracks[beat],m=motion[beat];if(!tr||!m)return null;
  const lead=role===0?1:-1,k=samplePose(tr[role],q),path=customPath||m[role],f=feet(path,q,lead),center=f[0].pos.clone().add(f[1].pos).multiplyScalar(.5);
  const yaw=path[6];slot.K.position.set(center.x,0,center.z);slot.K.rotation.set(0,yaw,0);slot.K.updateWorldMatrix(true,true);
  let hipY=k[0],xs=.05*Math.sin(q*Math.PI*2)*(role===0?1:-1),hips=[];
  for(const f0 of f){let lp=slot.K.worldToLocal(f0.pos.clone());let ankle=V(lp.x,f0.lift+.359,lp.z);const dx=ankle.x-(f0.sg*.365+xs),dz=ankle.z;hipY=Math.min(hipY,ankle.y+Math.sqrt(Math.max(.16,1.49*1.49-dx*dx-dz*dz)));hips.push({f0,lp,ankle})}
  hipY=Math.max(.99,hipY);
  slot.hips.position.set(xs,hipY-.098,0);
  slot.torso.rotation.set(k[1],k[3],k[2],'YXZ');
  // Rotate about pelvis, not ground: feet remain on the surface.
  slot.torso.position.copy(V(xs,hipY-.098,0).sub(V(0,1.62,0).applyQuaternion(slot.torso.quaternion)));
  slot.face.rotation.set(k[4],-.05*(role===0?1:-1),k[5]+.035*Math.sin(q*20),'YXZ');
  let longest=0;
  for(const {f0,lp,ankle} of hips){const leg=slot.legsK.find(o=>o.s===f0.sg);const hip=V(f0.sg*.365+xs,hipY,0),knee=solveJoint(hip,ankle,V(f0.sg*.13,0,1),.76);leg.foot.position.set(lp.x,f0.lift,lp.z);leg.foot.rotation.set(f0.lift>.001?.22*Math.sin(f0.phase*Math.PI*2):0,f0.sg*.18,0,'YXZ');leg.knee.position.copy(knee);stick(leg.top,hip,knee);stick(leg.low,knee,ankle);if(slot.marsBody&&leg.trouser){const ctl=knee.clone().multiplyScalar(2).sub(hip.clone().lerp(ankle,.5));leg.trouser.bend(hip,ctl,ankle)}longest=Math.max(longest,hip.distanceTo(knee),knee.distanceTo(ankle))}
  const left=arm(slot,-1,k[6],k[8]),right=arm(slot,1,k[7],k[9]);slot.K.updateWorldMatrix(true,true);return {emit:slot.palmK.getWorldPosition(V()),handMax:Math.max(left.len,right.len),segmentMax:longest,footLift:f.map(x=>x.lift),pelvis:hipY}
 }
 return {apply,tracks,motion};
}

