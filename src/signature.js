// Heights in scene units (3.3 per metre). Each kit can also be placed piece by piece.
const propSets={
  ubi:{
    ufo:['UFO','Mendarat|Melayang|Patroli','81c7e8 9e91f3 81ebbc',[9,5,9]],
    pod:['Kapsul','Telur alien|Klon|Mutan','57c9ec 7ee582 e782cc',[3,5,3]],
    console:['Konsol','Radar|Navigasi|Darurat','5682c6 7754a6 ab3d5a',[4,3.6,2]],
    beacon:['Pemancar','Antena|Parabola|Sinyal','45e6ea ffbe45 fa6683',[2,4,2]]
  },
  mbah:{
    altar:['Meja ritual','Sesajen|Ramalan|Ramuan','925135 673758 355453',[4,2.7,2]],
    censer:['Dupa','Hio|Bara|Ratus','ba5c35 484250 b78737',[1.6,2,1.6]],
    relics:['Rak pusaka','Jamu|Tengkorak|Gulungan','784731 49313a 93562c',[4,4.6,1.5]],
    mat:['Alas ritual','Rajah|Anyaman|Lingkar lilin','662859 975e37 332a46',[5,.1,5]]
  },
  jaka:{
    scooter:['Motor','Skuter|Kurir|Balap','f9ac26 32ac78 e34b42',[2,3.5,5.8]],
    claw:['Mesin hoki','Kapsul|Bola emas|Jackpot','f24e59 6a49ba f8a632',[3,5.5,2.6]],
    loot:['Hadiah','Kado|Uang|Piala','ec4b69 438565 ffb436',[2,2,2]],
    desk:['Meja Jaka','Komputer|Streaming|Servis','895b43 343354 a26636',[5,4.4,2.5]]
  }
}
for(const [owner,types] of Object.entries(propSets)){
  for(const [id,[label,names,colors,size]] of Object.entries(types)){
    sceneTypes[id]={owner,label,size,colors:colors.split(' ').map(x=>'#'+x),variants:names.split('|')}
  }
}
function characterSet(id,vertical=false){
  const layout=vertical?{
    ubi:[['ufo',1,0,-8,0,.84],['pod',0,2.46,-3,-18,.71],['console',0,-2.39,-3,15,.64],['beacon',1,-3.16,-5,28,.8]],
    mbah:[['altar',1,-2.49,-2.76,22,.82],['censer',0,2.33,.58,0,.71],['relics',1,1.97,-4.48,-14,1.11],['mat',2,0,0,0,.95]],
    jaka:[['scooter',1,2.56,-2.96,-42,.84],['claw',0,-1.98,-3,17,1],['loot',2,-2.08,.29,0,.65],['desk',1,1.78,-6,-18,.84]]
  }:{
    ubi:[['ufo',1,-3.6,-7,0],['pod',0,4,-4,-15],['console',0,-4,-1,24],['beacon',1,8.7,-7,-30]],
    mbah:[['altar',1,-3.7,-1.6,21],['censer',0,2.7,.8,-15],['relics',1,4.4,-4,-17],['mat',2,0,0,0]],
    jaka:[['scooter',1,3.7,-2,-50],['claw',0,-4,-3,20],['loot',2,-3.6,1,18],['desk',1,1.2,-6,0]]
  }
  return {ground:id==='mbah'?'sand':'paving',items:layout[id].map(([type,v,x,z,yaw,scale=1])=>({...sceneAsset(type,v),x,z,yaw,scale}))}
}
function buildSignature({g,type,v,c,b,p,beam,column,cone}){
  const dark=0x242339,steel=0x5a5e78,ivory=0xffefd1,gold=0xffbc39,aqua=0x53ffff,red=0xe53545,wood=0x532b26
  const disk=(col,x,y,z,r,h)=>column(g,col,x,y,z,r,h)
  function radial(n,r,fn){for(let i=0;i<n;i++){const a=i*Math.PI*2/n;fn(Math.sin(a)*r,Math.cos(a)*r,a,i)}}
  function candle(x,y,z,h=.57){
    disk(ivory,x,y+h/2,z,.103,h)
    p(gold,x,y+h+.14,z,.092,.169,.092)
    p(0xff5720,x,y+h+.084,z+.05,.066,.09,.06)
  }
  function jar(x,y,z,col){
    p(col,x,y+.266,z,.26,.29,.26)
    disk(col,x,y+.54,z,.127,.24)
    disk(gold,x,y+.68,z,.16,.089)
    b(ivory,x,y+.264,z+.243,.2,.18,.043)
  }
  function skull(x,y,z){
    p(ivory,x,y+.44,z,.48,.438,.417);b(ivory,x,y+.171,z+.116,.54,.284,.454)
    for(const s of [-1,1])p(dark,x+s*.185,y+.447,z+.365,.135,.145,.058)
    for(const s of [-1,0,1])b(dark,x+s*.119,y+.09,z+.35,.029,.119,.035)
  }
  function bench(h,w,d){
    b(c,0,h-.144,0,w,.29,d)
    b(gold,0,h-.19,d/2,.92*w,.048,.028)
    for(const s of [-1,1])for(const t of [-1,1])b(wood,s*(w/2-.24),h/2-.12,t*(d/2-.24),.32,h-.24,.32)
  }
  if(type==='ufo'){
    const h=[2.06,4.15,5.3][v]
    p(dark,0,h-.29,0,4.19,.848,4.19)
    p(c,0,h,0,4.55,.79,4.55)
    disk(steel,0,h+.038,0,4.56,.2)
    disk(aqua,0,h-.843,0,2.46,.146)
    p(aqua,0,h-1,0,1.69,.438,1.69)
    p(steel,0,h+.62,0,2.74,.537,2.74)
    p(0x26527e,0,h+.77,0,2.336,1.894,2.336)
    p(0x66e1ff,0,h+1.01,0,2.255,1.69,2.255)
    p(ivory,-.78,h+2.16,1.24,.35,.29,.309)
    radial(18,4.328,(x,z,a,i)=>p(i%3===0?gold:aqua,x,h+.182,z,.245,.18,.245))
    radial(8,2.963,(x,z,a)=>b(dark,x,h+.598,z,.54,.095,.316).rotation.y=a)
    if(!v)radial(3,2.72,(x,z)=>{beam(steel,[x*.69,h-.57,z*.69],[x,.186,z],.155);disk(dark,x,.135,z,.488,.27)})
    if(v===2)for(const s of [-1,1]){
      beam(dark,[s*2.6,h+.5,0],[s*3.2,h+2,0],.095);p(red,s*3.2,h+2,0,.264,.264,.264)
    }
  }else if(type==='pod'){
    for(const y of [.33,4.63]){
      disk(steel,0,y,0,1.56,.62);disk(aqua,0,y,0,1.58,.09)
    }
    disk(0x204462,0,2.48,0,1.27,4.2)
    for(const x of [-1.26,1.26])disk(dark,x,2.5,0,.16,4.27)
    p(c,0,2.53,.34,1.175,1.748,1.06)
    p(ivory,-.731,3.39,1,.183,.486,.118)
    for(const s of [-1,1])p(dark,s*.38,2.71,1.343,.211,.334,.125).rotation.z=s*-.51
    if(v)for(const s of [-1,1])beam(c,[s*.39,3.79,.72],[s*.783,4.343,.78],.085)
    if(v===2)p(gold,0,3.46,1.224,.256,.256,.09)
  }else if(type==='console'||type==='desk'){
    const office=type==='desk',h=office?2.36:1.96
    if(office)bench(h,5,2.38)
    else{b(steel,0,.953,0,3.31,1.9,1.63);b(c,0,.13,0,3.84,.26,1.91)}
    b(c,0,h+.78,-.456,3.81,1.85,.471)
    b(dark,0,h+.79,-.2,3.55,1.612,.116)
    if(office){
      for(let i=0;i<5;i++)b(i%2?gold:aqua,-.72+.12*i,h+1.32-.239*i,-.13,1.66-.21*i,.09,.052)
      b(steel,1.12,h+.84,-.12,.92,1.23,.056);p(aqua,1.12,h+.86,-.079,.336,.338,.059)
      if(v===1){beam(dark,[-2.15,h,0],[-2.15,h+2,0]);p(red,-2.15,h+2,0,.209,.237,.209)}
      if(v===2)for(const x of [-2.12,2.12])b(gold,x,h+.38,.52,.39,.76,.26)
    }else{
      radial(16,.601,(x,z)=>p(aqua,x-.763,h+.799+z,-.117,.055,.055,.055))
      beam(v===2?red:gold,[-.76,h+.8,-.1],[-.4,h+1.245,-.1],.05)
      for(let j=0;j<4;j++)b([gold,red,aqua,ivory][(v+j)%4],.85,h+1.286-.32*j,-.095,1.22-.2*j,.15,.048)
    }
    b(dark,0,h+.036,.464,3.82,.229,1.14)
    for(let i=0;i<9;i++)for(let j=0;j<2;j++)b(office?steel:[gold,red,aqua][(i+j)%3],i*.313-1.46,h+.19,.299+j*.376,.245,.095,.287)
    p(ivory,1.53,h+.22,.58,.23,.17,.33)
  }else if(type==='beacon'){
    disk(steel,0,.17,0,1,.34);disk(dark,0,1.967,0,.15,3.8)
    for(let i=0;i<3;i++)disk(c,0,1+i*.671,0,.33,.176)
    if(v===1){p(ivory,0,3.68,0,1.288,1.288,.316).rotation.x=-.55;beam(steel,[0,3.68,0],[0,4.18,1],.079);p(c,0,4.18,1,.24,.24,.24)}
    else{p(c,0,3.903,0,.464,.465,.464);for(let i=0;i<3;i++)disk(v===2?gold:c,0,2.9+i*.23,0,.88-.183*i,.117)}
  }else if(type==='altar'){
    bench(1.543,4.33,2.289)
    b(0x782338,0,1.559,0,1.983,.046,2.384);b(0x782338,0,1.19,1.189,1.99,.743,.045);b(gold,0,.911,1.226,1.99,.083,.041)
    for(const s of [-1,1]){candle(s*1.795,1.55,-.566,.814);candle(s*1.383,1.55,-.366,.514);jar(s*1.465,1.55,.637,s>0?red:0x248277)}
    disk(gold,0,1.695,0,.758,.179)
    if(!v){
      p(0xf9b617,0,2.09,0,.57,.721,.57,cone)
      radial(9,.588,(x,z,a,i)=>p(i%2?red:0x80c449,x,1.89,z,.167,.15,.169))
    }else if(v===1){
      p(0x845de0,0,2.409,0,.695,.695,.695);p(0xdfc5ff,-.271,2.765,.478,.125,.119,.137)
      disk(wood,0,1.839,0,.531,.219)
    }else{p(dark,0,2.089,0,.747,.52,.747);disk(0x99fc53,0,2.417,0,.612,.121);for(let i=0;i<4;i++)p(0xaffe89,.353*Math.sin(i*3.5),2.69+i*.143,0,.111,.111,.111)}
  }else if(type==='censer'){
    disk(gold,0,.111,0,.59,.222);p(c,0,.566,0,.866,.564,.866);disk(gold,0,.885,0,.837,.16);disk(dark,0,.976,0,.756,.116)
    if(v===1)radial(8,.441,(x,z,a,i)=>p(i%2?red:gold,x,1.11,z,.235,.174,.235))
    else for(let i=-2;i<=2;i++){const h=v===2?1.67:2.447;beam(wood,[i*.154,.91,0],[i*.359,h,.076],.046);p(red,i*.359,h,.076,.072,.092,.072)}
  }else if(type==='relics'){
    for(const x of [-1.89,1.89])b(c,x,2.141,0,.224,4.282,1.36)
    b(wood,0,2.1,-.661,3.77,4.145,.1)
    for(let j=0;j<4;j++){
      const y=.318+j*1.292
      b(c,0,y,0,j===3?4.312:4,.204,1.486)
      if(j===3)break
      if(v===1&&j===1){for(const x of [-1.104,0,1.104])skull(x,y+.11,.133)}
      else if(v===2)for(let i=-3;i<=3;i++){const x=i*.459;disk(ivory,x,y+.615,0,.189,1);disk(red,x,y+.72,0,.197,.162)}
      else for(let i=-2;i<=2;i++)jar(i*.68,y+.11,.05,[aqua,red,gold][(i+j+2)%3])
    }
  }else if(type==='mat'){
    if(v===1){
      b(c,0,.039,0,5,.077,3.97)
      for(let i=-5;i<=5;i++)b(gold,i*.451,.082,0,.061,.019,3.952)
      for(const s of [-1,1])b(wood,0,.085,s*1.76,5,.022,.162)
    }else{
      disk(c,0,.033,0,2.611,.067)
      for(const r of [2.37,2.119,1.381])radial(12,r,(x,z,a)=>b(gold,x,.078,z,r*.536,.027,.05).rotation.y=a)
      radial(6,1.694,(x,z,a)=>b(ivory,x,.087,z,.203,.03,.446).rotation.y=a)
      if(v===2)radial(8,2.414,(x,z)=>candle(x,.081,z,.374))
    }
  }else if(type==='scooter'){
    for(const s of [-1,1]){
      const z=s*1.956
      disk(dark,0,.853,z,.854,.377).rotation.z=Math.PI/2
      disk(steel,0,.853,z,.552,.404).rotation.z=Math.PI/2
      disk(gold,0,.853,z,.206,.466).rotation.z=Math.PI/2
      beam(steel,[0,.852,z],[0,1.58,z*.716],.112)
      p(c,0,1.584,z,.493,.229,.782)
    }
    b(steel,0,1.005,0,1,.224,2.92)
    p(c,0,1.677,-1.159,.714,.75,1.39)
    p(dark,0,2.207,-1.105,.715,.283,1.202)
    p(c,0,1.982,1.588,.608,1.157,.351).rotation.x=-.237
    beam(dark,[0,1.62,1.545],[0,3.117,1.271],.122)
    b(dark,0,3.096,1.267,2.121,.16,.194)
    p(c,0,3.138,1.46,.534,.394,.479);p(ivory,0,3.166,1.812,.344,.277,.141)
    for(const s of [-1,1]){beam(steel,[s*.684,3.06,1.28],[s*.93,3.607,1.36],.047);p(dark,s*.93,3.646,1.361,.21,.167,.109)}
    if(v===1){b(c,0,2.775,-2.063,1.64,1.353,1.357);b(ivory,0,3.256,-2.063,1.67,.149,1.39)}
    if(v===2){p(c,0,1.77,.336,.568,.476,.915);b(gold,0,1.868,1.978,.235,.113,.071)}
  }else if(type==='claw'){
    b(c,0,2.482,0,3.22,4.964,2.441)
    b(dark,0,3.082,1.228,2.826,2.845,.089)
    for(let j=0;j<3;j++)for(let i=-2;i<=2;i++)p(v===1?gold:[aqua,red,ivory,gold][(i+2+j)%4],i*.528,1.996+j*.418,1.406,.264,.264,.246)
    b(gold,0,4.149,1.447,.102,.74,.099)
    for(const s of [-1,1])beam(ivory,[0,3.835,1.447],[s*.316,3.514,1.447],.068)
    b(steel,0,1.523,1.47,3.243,.31,.855)
    disk(red,.91,1.765,1.556,.215,.164);disk(dark,-.89,1.912,1.511,.059,.494);p(gold,-.89,2.171,1.511,.176,.176,.176)
    b(dark,0,.729,1.24,1.251,.627,.198)
    for(let i=-3;i<=3;i++)p(i%2?gold:ivory,.411*i,4.788,1.244,.105,.105,.093)
    if(v===2)for(const s of [-1,0,1])p(gold,s*.725,5.039,0,.536,s?.379:.656,.539)
  }else if(type==='loot'){
    if(v===0){
      b(c,0,.84,0,1.89,1.68,1.89);b(c,0,1.588,0,2,.32,2)
      b(gold,0,.896,0,.294,1.801,2.029);b(gold,0,.896,0,2.026,1.8,.297)
      for(const s of [-1,1])p(gold,s*.344,1.956,0,.443,.204,.228).rotation.z=.423*s
    }else if(v===1){
      for(let j=0;j<3;j++)for(let i=0;i<4-j;i++){
        const x=(i-(3-j)/2)*.942,y=.226+j*.451
        b(c,x,y,0,.909,.432,1.61);b(ivory,x,y,0,.258,.449,1.643)
      }
    }else{
      b(wood,0,.226,0,1.339,.452,1.339);b(gold,0,.244,.683,.734,.263,.045)
      disk(c,0,.842,0,.215,.834);p(c,0,1.671,0,.851,.83,.851)
      disk(c,0,2.145,0,.891,.351)
      for(const s of [-1,1]){beam(c,[s*.55,1.441,0],[s*1.144,2.077,0],.098);beam(c,[s*1.144,2.077,0],[s*.752,2.077,0],.098)}
    }
  }
}

const handKits={
  ubi:{scanner:'Pemindai',remote:'Remote UFO',specimen:'Spesimen'},
  mbah:{keris:'Keris',incense:'Dupa',elixir:'Ramuan'},
  jaka:{coin:'Koin hoki',ticket:'Kupon',clover:'Semanggi'}
}
Object.assign(lookLibrary.prop,...Object.values(handKits))
 // JOJO MART prop pack. Stable IDs are available to every actor, in the
 // generator, wardrobe, object transfers and the exported AI manifest.
 const jojoPropKit={
   rupiah500:'Koin Rp500',receiptSlip:'Struk belanja',qrisCard:'Kartu QRIS (fiktif)',
   shoppingBag:'Kantong belanja',snackPack:'Bungkus ciki',wrappedCandy:'Permen bungkus',
   miniGalon:'Galon berpegangan',umbrellaFolded:'Payung lipat',coffeeCup:'Kopi takeaway',
   waferBite:'Wafer cokelat',timeDriver:'Pengendali waktu',dimensionCase:'Koper dimensi',
   runeTalisman:'Jimat prismatik',chronalCell:'Inti temporal'
 };
 Object.assign(lookLibrary.prop,jojoPropKit);
 const jojoPropMeta={
   rupiah500:{grip:.205,action:'tossCatch',category:'warung'},
   receiptSlip:{grip:.20,action:'inspect',category:'warung'},
   qrisCard:{grip:.21,action:'inspect',category:'warung'},
   shoppingBag:{grip:.85,action:'give',category:'warung'},
   snackPack:{grip:.30,action:'give',category:'warung'},
   wrappedCandy:{grip:.19,action:'tossCatch',category:'warung'},
   miniGalon:{grip:.92,action:'give',category:'warung'},
   umbrellaFolded:{grip:.64,action:'inspect',category:'warung'},
   coffeeCup:{grip:.28,action:'sip',category:'warung'},
   waferBite:{grip:.18,action:'bite',category:'warung'},
   timeDriver:{grip:.26,action:'inspect',category:'multiverse'},
   dimensionCase:{grip:0,action:'give',category:'multiverse'},
   runeTalisman:{grip:.08,action:'float',category:'multiverse'},
   chronalCell:{grip:.27,action:'float',category:'multiverse'}
 };
 function buildJojoProps({items,box,ball,ring,cyl,hoop,group}){
   const T=THREE,pi=Math.PI,ink=0x25343e,cream=0xf7e8c8,green=0x438c64,red=0xd5544d,
     blue=0x397cae,steel=0x9ca9ae,gold=0xe6b84f,purple=0x7953b2,mint=0x63eedc,white=0xfff5e2;
   const {rupiah500:coin,receiptSlip:receipt,qrisCard:qris,shoppingBag:bag,snackPack:snack,
     wrappedCandy:candy,miniGalon:galon,umbrellaFolded:umbrella,coffeeCup:cup,waferBite:wafer,
     timeDriver:driver,dimensionCase:caseG,runeTalisman:rune,chronalCell:cell}=items;
   for(const [id,meta] of Object.entries(jojoPropMeta))items[id].userData.gripY=meta.grip; for(const id of ["rupiah500","wrappedCandy","receiptSlip"])items[id].userData.gripStyle="pinch";
   // Decal planes are flat mesh boxes; no external images or live payment code.
   const label=(g,lines,x,y,z,w,h,bg,fg)=>{
     const cv=document.createElement('canvas');cv.width=256;cv.height=256;
     const ctx=cv.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,256,256);
     ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';
     lines.forEach((line,i)=>{const fs=lines.length===1?96:Math.min(55,165/lines.length);
       ctx.font='bold '+fs+'px Arial';ctx.fillText(line,128,(i+.5)*256/lines.length,236)});
     const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;
     const m=box(g,new T.MeshStandardMaterial({map:tex,roughness:.8}),x,y,z,w,h,.008);
     return m;
   };
   // A silver coin, not an oversized fantasy lucky charm. Both sides are readable.
   cyl(coin,steel,.205,.207,.207,.040).rotation.x=pi/2;
   // cylinder helper pivots at the coin's center; use rim and a centered face.
   ring(coin,0xc9d2d4,0,.205,.027,.185,.014);
   ring(coin,0x869497,0,.205,-.027,.185,.014);
   label(coin,['500'],0,.205,.030,.267,.116,'#a4b2b6','#344048');
   for(let i=0;i<24;i++){const a=i*pi/12;ball(coin,0xdee5e2,.202*Math.cos(a),.205+.202*Math.sin(a),0,.012,.012,.024)}
   box(receipt,white,0,.29,0,.38,1.12,.022);
   label(receipt,['JOJO MART','02:13','TOTAL  3.500'],0,.46,.016,.34,.40,'#fff6df','#43514f');
   for(let i=0;i<5;i++)box(receipt,0x64736e,0,.18-i*.068,.015,.25-(i%3)*.035,.017,.006);
   for(let i=0;i<12;i++)box(receipt,ink,-.12+i*.022,-.19,.016,i%3?.012:.018,.105,.006);
   box(qris,cream,0,.36,0,.52,.76,.055);
   label(qris,['QRIS','JOJO'],0,.61,.033,.43,.19,'#fff5ea','#38605c');
   box(qris,white,0,.275,.034,.40,.39,.017);
   for(let y=0;y<9;y++)for(let x=0;x<9;x++){
     const corner=(x<3&&y<3)||(x>5&&y<3)||(x<3&&y>5);
     const dark=corner?((x%6)%3!==1||(y%6)%3!==1):((x*17+y*23+x*y*5)%11)<5;
     if(dark)box(qris,ink,(x-4)*.039,.275+(y-4)*.039,.047,.033,.033,.008);
   }
   box(qris,green,0,-.033,.032,.43,.052,.019);
   // Rounded bag with a high grip; handles and body are distinct geometry.
   ball(bag,0x80bc8e,0,.15,0,.41,.50,.258);
   ball(bag,0x6caa7a,0,.54,0,.36,.26,.22);
   for(const z of [-.135,.135]){const h=ring(bag,0x6fa986,0,.79,z,.224,.043);h.scale.set(.95,1.17,1)}
   label(bag,['JOJO'],0,.19,.254,.45,.24,'#77b98b','#325b48');
   // Actual individually packaged snacks with crimped seams.
   ball(snack,0xe49d40,0,.31,0,.31,.48,.14);
   for(const y of [-.13,.75])box(snack,0xb4662f,0,y,0,.58,.064,.164);
   label(snack,['CIKI','JAGUNG'],0,.34,.141,.43,.33,'#e6a63b','#7b3b20');
   for(let i=0;i<3;i++)ball(snack,cream,-.13+i*.13,.08,.134,.068,.047,.032);
   ball(candy,0xd64063,0,.19,0,.18,.138,.11);
   for(const x of [-.21,.21]){const w=ball(candy,0xf0b94e,x,.19,0,.12,.10,.064);w.rotation.z=x*.7}
   // Galon stays smaller than a full world water jug, with real carry grip.
   ball(galon,0x61a9c5,0,.33,0,.39,.52,.36);
   for(let i=0;i<3;i++)hoop(galon,0x4b91b1,.08+i*.23,.355,.025);
   cyl(galon,0x3c86a6,.86,.155,.155,.16);cyl(galon,blue,.966,.173,.173,.10);
   const gh=group(galon,0,.99,0);
   // Fix the handle above the cap; the adaptive solver fits the actual bar.
   box(gh,0x3d6a86,0,.08,0,.48,.08,.09);
   for(const x of [-.202,.202])box(galon,0x3d6a86,x,.92,0,.078,.24,.09);
   cyl(umbrella,ink,.43,.046,.047,1.53);
   cyl(umbrella,red,.48,.118,.155,1.07);for(let i=0;i<6;i++){const a=i*Math.PI/3;const seam=ball(umbrella,0xc44342,.134*Math.sin(a),.48,.134*Math.cos(a),.018,.49,.025);seam.rotation.z=.05*Math.sin(a)}hoop(umbrella,cream,.42,.151,.034);
   cyl(umbrella,steel,1.03,.034,.034,.19);ball(umbrella,ink,0,1.16,0,.06,.09,.06);
   ring(umbrella,ink,.097,-.34,0,.14,.044).scale.y=1.18;
   cyl(cup,cream,.30,.24,.185,.65);cyl(cup,0xa96d4b,.29,.249,.206,.24);
   cyl(cup,ink,.645,.258,.258,.078);ball(cup,ink,.105,.696,.02,.072,.028,.075);
   label(cup,['JOJO','KOPI'],0,.29,.246,.28,.19,'#b47b57','#fff2cf');
   // The top wafer segment can be removed independently at the bite.
   for(let i=0;i<3;i++){const part=group(wafer,0,.12+i*.19,0);part.name=i===2?'bite-piece':'wafer-piece';
     box(part,0x75492d,0,0,0,.25,.18,.128);
     for(let j=0;j<3;j++)box(part,0xbf854c,0,-.07+j*.065,.067,.238,.027,.008);}
   box(wafer,red,0,.052,0,.277,.19,.148);
   // Science-fiction objects have practical hand anchors and clear silhouettes.
   box(driver,ink,0,.28,0,.46,.86,.27);
   box(driver,steel,0,.60,0,.48,.14,.28);
   ball(driver,purple,0,.80,0,.26,.18,.18);
   ring(driver,mint,0,.445,.145,.145,.024);
   label(driver,['00:00'],0,.44,.152,.23,.093,'#213648','#7dfbe0');
   for(const x of [-.12,0,.12])ball(driver,x===0?red:gold,x,.19,.15,.045,.045,.025);
   const caseBody=group(caseG,0,-.33,0);
   box(caseBody,0x45436b,0,0,0,.76,.59,.38);
   for(const x of [-.28,.28])box(caseBody,steel,x,0,.0,.06,.61,.40);
   box(caseBody,ink,0,.055,.199,.54,.27,.015);
   ring(caseBody,mint,0,.055,.224,.107,.019);
   const handle=group(caseG,0,.10,0);handle.userData.horizontalGrip=true;
   box(handle,ink,0,0,0,.39,.075,.099);
   for(const x of [-.17,.17])box(caseG,steel,x,-.06,0,.065,.30,.08);
   cyl(rune,ink,.055,.071,.08,.26);
   const rc=group(rune,0,.45,0);ring(rc,gold,0,0,0,.31,.042);
   ring(rc,purple,0,0,.015,.251,.018);ball(rc,purple,0,0,0,.163,.27,.12);
   for(let i=0;i<6;i++)ball(rc,mint,.31*Math.sin(i*pi/3),.31*Math.cos(i*pi/3),.025,.035);
   cyl(cell,0x354e60,.09,.20,.20,.18);cyl(cell,0x486575,.74,.20,.20,.16);
   ball(cell,0x52d2c5,0,.418,0,.152,.33,.152);
   for(const a of [0,2.094,4.188]){const x=.188*Math.sin(a),z=.188*Math.cos(a);box(cell,steel,x,.41,z,.047,.58,.047)}
   hoop(cell,mint,.14,.20,.022);hoop(cell,mint,.68,.20,.022);
   return (id,t)=>{if(id==='runeTalisman'){rc.rotation.y=.22*Math.sin(2*t)}};
 }
function buildHandKit({items,box,ball,ring,cyl,hoop,group}){
  const animateJojo=buildJojoProps({items,box,ball,ring,cyl,hoop,group})
  const {scanner,remote,specimen,keris,incense,elixir,coin,ticket,clover}=items
  const dark=0x2c253b,aqua=0x32ffda,red=0xe23442,gold=0xffb434,white=0xfff2c3,wood=0x622b24,green=0x55af28
  cyl(scanner,dark,.234,.081,.091,.869)
  ring(scanner,0x6450c8,0,1.051,0,.453,.092)
  ring(scanner,aqua,0,1.051,.086,.418,.03)
  const scan=box(scanner,red,0,1.051,.089,.569,.029,.029)
  for(const s of [-1,1])box(scanner,white,s*.286,1.051,.089,.193,.031,.036)
  box(remote,dark,0,.291,.116,.639,1.118,.265)
  box(remote,aqua,0,.649,.267,.515,.275,.041)
  for(let i=-1;i<=1;i++)ball(remote,i?gold:red,i*.17,.368,.275,.067)
  for(let i=0;i<4;i++)box(remote,0x64638b,0,.21-.109*i,.25,.337,.044,.039)
  cyl(remote,dark,1.017,.037,.037,.442)
  const led=ball(remote,red,0,1.254,0,.088)
  cyl(specimen,0x3f9cbf,.483,.345,.345,1.088)
  for(const y of [0,1.02])cyl(specimen,dark,y,.413,.413,.182)
  ball(specimen,0x9dff62,0,.566,.239,.306,.234,.228)
  for(const s of [-1,1])ball(specimen,dark,s*.119,.574,.452,.064,.081,.036)
  cyl(keris,wood,.036,.089,.102,.742)
  ball(keris,wood,-.084,-.306,0,.184,.108,.121)
  ball(keris,gold,0,.342,0,.379,.093,.123)
  for(let i=0;i<14;i++){
    const w=.177*(1-i/15),x=Math.sin(i*1.26)*w*.41
    const a=-Math.cos(i*1.26)*w*3.7
    box(keris,0xc7ceda,x,.417+i*.117,0,w*1.83,.168,.062).rotation.z=a
    box(keris,0x5d5973,x,.417+i*.117,.035,w*.41,.167,.024).rotation.z=a
  }
  for(let i=-1;i<=1;i++){
    const stem=group(incense);stem.rotation.z=i*.192
    cyl(stem,wood,.578,.032,.03,1.763)
    cyl(stem,red,1.457,.038,.038,.134);ball(stem,gold,0,1.549,0,.036)
  }
  cyl(incense,gold,.244,.109,.091,.128)
  ball(elixir,0x7735b8,0,.363,.129,.42,.408,.422)
  cyl(elixir,0x9f57ec,.769,.155,.178,.361)
  cyl(elixir,gold,.922,.21,.21,.079);cyl(elixir,wood,1.054,.132,.13,.198)
  ball(elixir,white,0,.385,.531,.211,.21,.031)
  ball(elixir,dark,0,.385,.562,.058,.149,.026)
  ball(coin,gold,0,.406,.133,.541,.541,.099)
  ring(coin,white,0,.406,.215,.447,.033)
  for(const s of [-1,1])box(coin,0xbc661c,s*.066,.406,.239,.129,.436,.039).rotation.z=s*.64
  box(ticket,white,0,.393,.133,1.173,.58,.079)
  box(ticket,red,-.329,.393,.186,.432,.522,.032)
  for(let i=0;i<7;i++)box(ticket,dark,.116+.06*i,.398,.184,i%2?.047:.016,.311,.028)
  ball(ticket,gold,-.329,.393,.213,.147,.147,.032)
  cyl(clover,green,.303,.043,.036,1.057)
  for(const s of [-1,1])for(const t of [-1,1]){
    for(const q of [-1,1])ball(clover,green,s*(.22+.074*q),.907+t*(.22-.074*q),0,.176,.263,.107).rotation.z=-s*t*.787
  }
  ball(clover,gold,0,.907,.071,.101)
  const vapor=Array.from({length:7},()=>ball(incense,0xaba3c9,0,0,0,.052))
  return (prop,t)=>{
    animateJojo(prop,t)
    switch(prop){
      case 'scanner':scan.position.y=1.051+.241*Math.sin(5*t);break
      case 'remote':led.scale.setScalar(.091+.032*Math.cos(t*10));break
      case 'coin':coin.rotation.y=.48*Math.sin(t*5);break
      case 'clover':clover.rotation.z=.136*Math.sin(t*3);break
      case 'incense':
        vapor.forEach((wisp,i)=>{
          const phase=(i/7+t*.74)%1
          wisp.position.set(.103*Math.sin(phase*6+t*3),1.59+.793*phase,0)
          wisp.scale.setScalar(.094*Math.sin(phase*Math.PI))
        })
    }
  }
}
