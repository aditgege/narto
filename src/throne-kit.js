// Reusable JOJO MART molded plastic chair, nested stack, and promo noodle cartons.
// All geometry original, shared between scene and head costume.
sceneTypes.jojoPlasticChair={family:'warung',label:'Kursi plastik promo',size:[1.8,2.88,1.8],variants:['Satu kursi','Tumpukan 6 kursi','Tumpukan 5 kursi'],colors:['#43966a','#43966a','#43966a'],description:'Seat top 1.10; use sitStool. Variant stacked nests physically.'};
sceneTypes.jojoNoodleCartons={family:'warung',label:'Stok lima dus mi',size:[.86,1.7,.53],variants:['Lima dus'],colors:['#d1a365'],description:'Lima dus yang sama dengan prop noodleCrates, tersusun di lantai.'};
lookLibrary.hat.chairCrown='Kursi plastik (di kepala)';
lookLibrary.prop.noodleCrates='Lima dus mi instan';
function makeJojoPlasticChair(T,parent,color='#43966a',count=1){
 const mat=new T.MeshStandardMaterial({color,roughness:.68}),dark=new T.MeshStandardMaterial({color:'#315a42',roughness:.75});
 const geo=new T.BoxGeometry(1,1,1);
 function box(g,m,x,y,z,w,h,d){const o=new T.Mesh(geo,m);o.scale.set(w,h,d);o.position.set(x,y,z);g.add(o);return o}
 function beam(g,m,a,b,w,d=w){const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p),o=box(g,m,...p.clone().lerp(q,.5).toArray(),w,v.length(),d);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
 for(let i=0;i<count;i++){
   const g=new T.Group();g.position.set(0,i*.245,-i*.06);parent.add(g);
   box(g,mat,0,.994,0,1.68,.212,1.50);
   for(const s of [-1,1]){
     for(const z of [-1,1])beam(g,mat,[s*.68,.94,z*.60],[s*.82,.035,z*.79],.18,.17);
     beam(g,mat,[s*.69,1.06,-.62],[s*.67,2.68,-.91],.18,.22);
     beam(g,mat,[s*.70,1.72,-.65],[s*.76,1.72,.55],.19,.18);
     beam(g,mat,[s*.76,1.72,.55],[s*.73,1.10,.55],.17,.17);
     box(g,dark,s*.82,.055,.79,.20,.11,.21);box(g,dark,s*.82,.055,-.79,.20,.11,.21);
   }
   const top=box(g,mat,0,2.64,-.89,1.47,.24,.23);top.rotation.x=.10;
   for(const x of [-.45,-.15,.15,.45])beam(g,mat,[x,1.18,-.66],[x,2.56,-.87],.135,.16);
   box(g,mat,0,1.32,-.68,1.48,.20,.20);
 }
}
function buildPromoNoodleCrates(T,g){
 const cardboard=new T.MeshStandardMaterial({color:0xd1a365,roughness:.86}),tape=new T.MeshStandardMaterial({color:0xd9bd8c,roughness:.9}),ink=new T.MeshStandardMaterial({color:0x446c34});
 let cv=document.createElement('canvas');cv.width=256;cv.height=128;let c=cv.getContext('2d');c.fillStyle='#cfb07b';c.fillRect(0,0,256,128);c.fillStyle='#c04432';c.fillRect(0,0,256,37);c.fillStyle='#f7ebcc';c.font='bold 26px Arial';c.textAlign='center';c.fillText('MI JOJO',128,28);c.fillStyle='#405c35';c.font='bold 21px Arial';c.fillText('1 DUS / 40 PCS',128,78);c.font='bold 15px Arial';c.fillText('STOK WARUNG',128,108);const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
 const label=new T.MeshStandardMaterial({map,roughness:.9});const geo=new T.BoxGeometry(1,1,1);
 function box(m,x,y,z,w,h,d){let o=new T.Mesh(geo,m);o.scale.set(w,h,d);o.position.set(x,y,z);g.add(o)}
 for(let i=0;i<5;i++){let y=.02+(i-2)*.34;box(cardboard,0,y,.20,.86,.32,.53);box(tape,0,y+.161,.20,.13,.02,.53);box(label,0,y,.469,.78,.27,.011);box(ink,-.424,y,.08,.016,.12,.20)}
 g.userData.gripY=0; 
}
