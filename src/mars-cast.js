// First Colony characters: independent reusable human presets.
// No modifications to the canonical Klenik Mbah, Jaka or Ubi models.
Object.assign(humanOptions.hair,{shortWork:'Pendek berantakan',silverPart:'Belah samping uban'})
Object.assign(humanOptions.detail,{wearyFace:'Wajah lelah',fatherFace:'Kumis & garis usia'})
Object.assign(humanOptions.outfit,{workShirt:'Kaos kerja sederhana',fatherShirt:'Kemeja bapak sederhana'})
Object.assign(stylesPack,{
 marsJaka:['Jaka — Misi Mars','shortWork','workShirt','wearyFace','#78846d','#3b4752',{skin:'#d48d58'}, {height:103,build:86,head:94,eyeSize:96,shape:'oval',brows:'thick',nose:'small',hairColor:'#27252a'}],
 marsFather:['Ayah Jaka — Misi Mars','silverPart','fatherShirt','fatherFace','#a59476','#4b4942',{skin:'#cb8959'}, {height:102,build:112,head:98,eyeSize:89,shape:'square',brows:'thick',nose:'big',hairColor:'#676267'}]
})
function dressMarsHuman({ball,tube,styles,details,outfits,hair,cream,pants,band}){
 const {shortWork,silverPart}=styles, {wearyFace,fatherFace}=details,{workShirt,fatherShirt}=outfits
 const darkSeam=0x46564b,shirtSeam=0x70634e
 function tuft(g,col,x,y,z,w,h,d,a=0){const o=ball(g,col,x,y,z,w,h,d);o.rotation.z=a;return o}
 // Jaka has a compact practical cut rather than a huge cartoony quiff.
 tuft(shortWork,hair,0,.57,-.07,1.08,.69,.97)
 tuft(shortWork,hair,0,.19,-.47,1.045,.84,.61)
 for(let i=-2;i<=2;i++){
   tuft(shortWork,hair,i*.36,.70+.055*Math.sin(i*2),.68-.06*i*i,.35,.305,.29,.33+i*.15)
 }
 tuft(shortWork,hair,-.41,1.00,.29,.51,.28,.63,.22)
 for(const s of [-1,1]){
   tuft(shortWork,hair,s*.995,.35,-.025,.124,.34,.32)
   // Under-eye contours and faint stubble. Keep eyes, mouth and brows fully rigged.
   const bag=tuft(wearyFace,0xb17253,s*.39,-.348,.855,.215,.044,.035,s*.08);bag.rotation.y=s*.28
   for(let j=0;j<3;j++)tuft(wearyFace,0x88604a,s*(.18+j*.105),-.83+.02*j,.69-.055*j,.018,.019,.012)
 }
 // Father: familiar facial proportions, reduced hairline and salt-and-pepper sides.
 tuft(silverPart,hair,0,.60,-.25,1.075,.64,.83)
 tuft(silverPart,hair,-.20,.80,.35,.83,.38,.62,.24)
 tuft(silverPart,hair,.51,.68,.38,.48,.30,.49,-.4)
 for(const s of [-1,1]){
   tuft(silverPart,0xaaa6a3,s*.98,.31,-.12,.16,.48,.38,s*.13)
   tuft(silverPart,hair,s*.88,-.01,-.37,.24,.48,.34,s*.12)
   // Facial hair is restrained: no mystical beard or hat.
   tuft(fatherFace,0x7a6f67,s*.20,-.463,.957,.245,.088,.076,-s*.21)
   const bag=tuft(fatherFace,0xb27a5c,s*.40,-.342,.861,.224,.035,.026,s*.12);bag.rotation.y=s*.27
   for(let j=0;j<2;j++){
     const c=tuft(fatherFace,0xa76a4d,s*(.68+j*.075),-.172-j*.063,.713-j*.045,.107,.018,.017,s*.25);c.rotation.y=s*.52
   }
 }
 for(let j=0;j<2;j++)tuft(fatherFace,0xb47956,0,.41+j*.095,.838-j*.033,.29-j*.035,.016,.018)
 // The garments retain the common palette and articulated sleeves.
 for(const s of [-1,1]){
   tube(workShirt,darkSeam,.019,[[s*.13,2.739,.472],[s*.28,2.69,.437],[s*.44,2.65,.375]])
   tube(workShirt,darkSeam,.016,[[s*.63,2.45,.30],[s*.685,2.08,.343],[s*.70,1.68,.40]])
   tuft(fatherShirt,shirtSeam,s*.205,2.604,.487,.133,.245,.073,-s*.48)
 }
 // Small sewn chest pocket and subtle seams: ordinary everyday clothes.
 tuft(workShirt,0x697660,-.35,2.13,.545,.165,.20,.053,-.035).rotation.y=-.38;
 tube(workShirt,0x4f5b4a,.015,[[-.49,2.26,.54],[-.36,2.26,.575],[-.23,2.26,.60]])
 tube(fatherShirt,shirtSeam,.023,[[0,1.48,.548],[0,2.18,.572],[0,2.67,.483]])
 for(let j=0;j<4;j++)tuft(fatherShirt,cream,0,1.78+.23*j,.62-.023*j,.035,.035,.025)
 tuft(fatherShirt,0x938366,.36,2.08,.538,.177,.18,.055,.03).rotation.y=.33;
 tube(fatherShirt,shirtSeam,.016,[[.23,2.23,.60],[.36,2.23,.56],[.49,2.23,.52]])
}
// Independent upper-body acting poses. Values: chest pitch, yaw, head pitch,
// head tilt, left target, right target, wrist roll. Legs continue using IK.
const marsBodyPoses={
 auto:'Otomatis',weary:'Lelah / lesu',listen:'Mendengarkan dengan fokus',
 reveal:'Mengungkap rahasia',hope:'Terharu / penuh harapan',
 embrace:'Merangkul',stunned:'Terpaku / kaget',crushed:'Kecewa berat',
 plead:'Memohon ke penonton',resolve:'Tekad baru',duelBrace:'Duel fantasi / siaga',duelRecoil:'Duel fantasi / reaksi energi',kneel:'Bersimpuh / berlutut'
}
const marsBodyValues={
 auto:[0,0,0,0,null,null,0],
 weary:[.085,0,.17,-.035,[-.76,1.42,.31],[.80,1.34,.24],-1.32],
 listen:[.018,-.05,.035,.08,[-.74,1.49,.30],[.91,1.70,.47],-1.25],
 reveal:[-.036,-.095,.04,0,[-.70,2.03,.83],[1.26,2.57,1.02],.43],
 hope:[-.055,.03,-.10,-.028,[-.38,2.35,.86],[.55,2.42,.92],.25],
 embrace:[.055,0,.025,0,[-.80,2.72,1.54],[.81,2.72,1.54],.56],
 stunned:[-.080,0,-.025,-.035,[-1.20,1.86,.55],[1.23,2.02,.53],-.16],
 crushed:[.16,0,.23,.07,[-.82,1.47,.24],[.45,3.51,.91],1.17],
 plead:[.035,0,-.018,0,[-.81,2.32,1.23],[.87,2.41,1.28],.67],
 resolve:[-.035,.03,-.035,0,[-.86,1.53,.21],[.52,2.43,.89],.29],
 duelBrace:[.075,-.10,-.04,-.025,[-.14,2.16,.91],[.38,2.24,.97],.46],
 duelRecoil:[-.085,.12,.045,.045,[-.14,2.21,.70],[.42,2.42,.74],.67],
 kneel:[.095,.015,.39,-.045,[-.47,1.48,.70],[.48,1.48,.70],-.48]
}
function sampleMarsBody(rig,p){
 const a=marsBodyValues[rig.bodyPoseFrom||'auto']||marsBodyValues.auto,b=marsBodyValues[rig.bodyPose||'auto']||marsBodyValues.auto
 if(a===marsBodyValues.auto&&b===marsBodyValues.auto)return null
 const trans=rig.bodyPoseFrom!==undefined||rig.bodyPoseStart!==undefined||rig.bodyPoseEnd!==undefined
 let u=trans?Math.max(0,Math.min(1,(p-(rig.bodyPoseStart??0))/((rig.bodyPoseEnd??.6)-(rig.bodyPoseStart??0)))):1
 u=u*u*(3-2*u);return {a,b,u}
}
