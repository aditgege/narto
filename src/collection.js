// Extra parts for the shared human skeleton. All pieces are local geometry.
Object.assign(humanOptions.hair,{pompadour:'Jambul',waves:'Ombak',braids:'Kepang',afro:'Afro',bowl:'Mangkok',punk:'Duri',locs:'Gimbal',ponytail:'Ekor kuda',buns:'Dua cepol',sage:'Pertapa',tentacle:'Tentakel',sprout:'Tunas'})
Object.assign(humanOptions.outfit,{suit:'Jas mafia',gi:'Pesilat',lab:'Jas lab',armor:'Baja',batik:'Batik',sailor:'Pelaut',chef:'Koki',jersey:'Jersey',cape:'Penyihir',bones:'Kerangka',space:'Astronaut',clown:'Badut'})
Object.assign(humanOptions.detail,{scar:'Bekas luka',goatee:'Janggut tipis',mole:'Tahi lalat',curly:'Kumis lentik',paint:'Cat wajah',bandage:'Plester',third:'Mata ketiga'})
Object.assign(lookLibrary.glasses,{visor:'Visor',patch:'Bajak laut',mono:'Monokel',pixel:'Piksel',hypno:'Hipnotis'})
Object.assign(lookLibrary.gear,{chain:'Rantai emas',wings:'Sayap',bat:'Kelelawar',bow:'Dasi kupu',tank:'Roket',tentacles:'Gurita',float:'Pelampung',ruff:'Kerah sirkus'})
lookLibrary.hat={none:'Tanpa',fedora:'Fedora',crown:'Mahkota',peci:'Peci',cap:'Topi bisbol',witch:'Penyihir',horns:'Tanduk',halo:'Halo',rabbit:'Kelinci',pot:'Panci',ufo:'UFO',fish:'Ikan',mushroom:'Jamur',toilet:'Sedot WC'}
Object.assign(lookLibrary.prop,{case:'Koper',cash:'Uang',mic:'Mikrofon',rose:'Mawar',scepter:'Tongkat mata',duck:'Bebek',plunger:'Sedot WC',noodles:'Mi instan',fish:'Ikan',pan:'Wajan',hammer:'Palu',orb:'Bola ramal'})
const stylesPack={
  mafia:['Bos Mafia','part','suit','stache','#282338','#141526',{hat:'fedora',glasses:'sun',prop:'case',gear:'chain'}, {build:126,shape:'square',brows:'mad',hairColor:'#201c27'}],
  petir:['Jawara Petir','punk','gi','paint','#167b89','#411b50',{fx:'surge',tone:'gold',eyes:'round'},{brows:'mad',hairColor:'#332350'}],
  plasma:['Pendekar Plasma','braids','armor','scar','#38296c','#20324b',{fx:'beam',tone:'azure',eyes:'round'},{hairColor:'#ef7551',brows:'mad'}],
  sultan:['Sultan Receh','pompadour','batik','curly','#9b293e','#412737',{hat:'crown',prop:'cash',glasses:'mono',fx:'money'},{build:131,hairColor:'#221627'}],
  mistik:['Dukun Dimensi','sage','cape','third','#4c315e','#241430',{hat:'horns',prop:'scepter',fx:'seal',tone:'violet'},{hairColor:'#efeee4',shape:'long'}],
  badut:['Badut Galaksi','afro','clown','blush','#ec3b57','#443d91',{gear:'ruff',prop:'duck',manpu:'dizzy'},{nose:'big',height:82,hairColor:'#419fc3'}],
  koki:['Koki Nyasar','bowl','chef','mole','#ede9d8','#363647',{hat:'pot',prop:'pan',manpu:'hunger'},{build:141,height:85}],
  mutan:['Profesor Mutan','tentacle','lab','third','#dde5ef','#192844',{glasses:'hypno',prop:'orb',skin:'#77bb86',fx:'toxic'},{hairColor:'#7039a4'}],
  pilot:['Pilot Kosmik','bald','space','none','#ebdfe1','#223657',{hat:'ufo',gear:'tank',glasses:'visor',prop:'phone'},{height:111}],
  vampir:['Ratu Malam','buns','cape','mole','#96254b','#2b143a',{gear:'bat',prop:'rose',skin:'#dfbcd2',fx:'dread'},{hairColor:'#271535',shape:'oval'}],
  jamur:['Jamur Hidup','bob','bib','spots','#fcab45','#325d54',{hat:'mushroom',gear:'wings',manpu:'love'},{height:78,head:112,hairColor:'#ece5c9'}],
  ajaib:['Tukang Ajaib','bald','stripes','curly','#268567','#312b4a',{hat:'fish',prop:'plunger',gear:'float',manpu:'panic'},{nose:'big',shape:'long'}]
}
function stylePreset(id){
  const [name,hair,outfit,detail,shirt,accent,rig,params]=stylesPack[id]
  return checkExtras([{name,hair,outfit,detail,...params,rig:{shirt,accent,...rig}}])[0]
}
function dressHuman({T,ball,group,tube,styles,details,outfits,shirt,pants,hair,cream,band}){
  const gold=0xffb932,red=0xc4263c,dark=0x282235,blue=0x32bed6
  const tuft=(g,x,y,z,w,h,d,a=0,col=hair)=>{const m=ball(g,col,x,y,z,w,h,d);m.rotation.z=a;return m}
  const cord=(g,col,r,...pts)=>tube(g,col,r,pts,10)
  const {pompadour,waves,braids,afro,bowl,punk,locs,ponytail,buns,sage,tentacle,sprout}=styles
  for(const g of [pompadour,waves,braids,bowl,punk,locs,ponytail,buns,tentacle,sprout]){
    tuft(g,0,.581,-.08,1.115,.696,.99)
    tuft(g,0,.177,-.465,1.046,.845,.632)
  }
  tuft(bowl,0,.601,.036,1.194,.64,1.02)
  for(let i=-5;i<=5;i++)tuft(bowl,i*.176,.446,.896-.015*i*i,.224,.21,.14)
  for(let i=0;i<15;i++){
    const a=i*2*Math.PI/15,x=Math.sin(a),z=Math.cos(a)
    tuft(afro,x*1.064,.69+.1*Math.cos(a*5),z*.87,.544,.59,.531)
    if(i%2===0)tuft(afro,x*.69,1.29,z*.6,.626,.576,.6)
    if(z<.68){
      const X=x*1.039,Z=.94*z
      cord(locs,hair,.148,[X*.72,.82,Z*.69],[X*1.26,.01,Z*1.22],[X,-.8+.23*x,Z])
      tuft(locs,X,-.65+.23*x,Z,.16,.084,.16,0,gold)
    }
    if(i%2===0){
      const X=x*1.54,Z=z*1.23
      cord(tentacle,hair,t=>.251-.2*t,[x*.49,.78,z*.47],[X,1.83,Z],[X,.16,Z],[X*1.09,.69,Z*1.06])
      tuft(tentacle,X*1.09,.69,Z*1.06,.102,.102,.102,0,0x64eed8)
    }
  }
  tuft(afro,0,1.24,0,1,.73,1)
  tuft(pompadour,0,1.072,.493,1.05,.629,.679,.23)
  tuft(pompadour,.486,1.33,.506,.61,.57,.53,.5)
  tuft(ponytail,0,.64,-.98,.313,.27,.31,0,red)
  tuft(ponytail,0,-.056,-1.237,.486,1.026,.464).rotation.x=.27
  for(let i=-3;i<=3;i++){
    const x=i*.31
    tuft(waves,x,.73-.05*i*i,.725-.04*i*i,.371,.375,.266,.52)
    cord(punk,hair,t=>.301*(1-t)+.006,[x*.824,.68,.49-Math.abs(x)*.36],[x*1.26,1.347,.476],[x*1.54,1.82-.29*x*x+.16*(i%2),-.139])
  }
  for(const s of [-1,1]){
    tuft(buns,s*.834,1.137,-.132,.587,.576,.53)
    for(let i=0;i<5;i++){
      tuft(braids,s*(1.034+.048*Math.sin(i*3)),.22-.294*i,.245,.263,.258,.262,s*.43)
      tuft(sage,s*.997,.469-.18*i,.037,.216,.351,.403,s*.35)
    }
    tuft(braids,s*1.02,-1.045,.27,.214,.093,.231,0,red)
    tuft(waves,s*.96,-.346,-.208,.43,.929,.56,s*.155)
    tuft(sprout,s*.259,1.55,.06,.192,.472,.148,-s*.96,0x75bf32)
    cord(details.curly,hair,t=>.105-.084*t,[s*.045,-.441,.951],[s*.39,-.536,.982],[s*.736,-.51,.662],[s*.599,-.284,.791])
    for(let i=0;i<2;i++)tuft(details.paint,s*.604,-.34-i*.107,.732-i*.04,.179,.031,.023,s*.17,red).rotation.y=s*.66
  }
  tuft(details.mole,.47,-.46,.734,.054,.053,.053,0,dark)
  tuft(details.goatee,0,-.926,.574,.186,.35,.171)
  tuft(details.third,0,.332,.843,.194,.151,.096,0,cream)
  tuft(details.third,0,.331,.939,.078,.114,.029,0,dark)
  cord(details.scar,red,.023,[-.68,.235,.67],[-.499,-.17,1.03],[-.38,-.442,.826])
  tuft(details.bandage,.54,-.39,.748,.211,.077,.032,.28,cream).rotation.y=.507
  const {suit,gi,lab,armor,batik,sailor,chef,jersey,cape,bones,space,clown}=outfits
  // Narrow overlapping lapels are fitted to the existing tapered torso.
  for(const g of [suit,lab,gi,sailor]){
    tuft(g,0,2.374,.521,.28,.423,.067,0,g===lab?blue:cream)
    for(const s of [-1,1]){
      tuft(g,s*.231,2.405,.56,.105,.538,.07,-s*.45,g===suit?0x47475a:pants)
      tuft(g,s*.331,2.636,.5,.137,.221,.093,s*.76,g===suit?0x424052:pants)
    }
  }
  for(const g of [suit,lab,chef])for(let i=0;i<3;i++){
    tuft(g,0,1.587+i*.22,.598,.044,.044,.04,0,g===suit?gold:dark)
    if(g===chef)for(const s of [-1,1])tuft(g,s*.279,1.92+i*.261,.537,.041,.041,.041,0,dark)
  }
  tuft(suit,0,2.396,.636,.083,.32,.05,0,red)
  tuft(suit,0,2.64,.613,.108,.089,.071,0,red)
  tuft(suit,-.434,2.268,.506,.085,.084,.083,0,red)
  band(gi,pants,1.596,1.837,.793,.779)
  tuft(gi,.089,1.718,.626,.157,.121,.124,0,gold)
  band(chef,red,2.595,2.745,.709,.622)
  for(const s of [-1,1]){
    tuft(sailor,.103*s,2.298,.626,.083,.272,.071,s*.513,red)
    tuft(armor,.709*s,2.47,0,.447,.31,.442,s*-.25,gold)
    tuft(space,s*.711,2.515,.045,.324,.225,.327,0,pants)
    tuft(cape,s*.443,2.658,-.093,.555,.304,.715,.54*s,pants)
    for(let j=0;j<4;j++)tuft(bones,s*.225,2.41-j*.157,.575,.267,.044,.039,s*.137,cream)
  }
  for(let i=0;i<4;i++)band(armor,i%2?pants:0x748596,1.49+i*.235,1.703+i*.235,.799-i*.018,.785-i*.018)
  tuft(armor,0,2.412,.521,.465,.349,.156,0,pants)
  tuft(armor,0,2.396,.693,.136,.18,.071,0,blue)
  for(let j=0;j<5;j++)for(let i=0;i<11;i++){
    const a=i*.571+j*.282,w=.781-.019*j
    const m=tuft(batik,w*Math.sin(a),1.607+.216*j,w*.783*Math.cos(a),.054,.13,.025,.63,(i+j)%2?gold:cream)
    m.rotation.order='YXZ';m.rotation.y=a
  }
  for(const y of [1.57,2.5])band(jersey,cream,y,y+.087,y<2?.789:.711,y<2?.782:.702)
  cord(jersey,cream,.052,[-.178,2.266,.581],[0,2.266,.616],[.166,2.266,.581])
  cord(jersey,cream,.054,[.166,2.266,.581],[.02,2.04,.611],[-.07,1.833,.609])
  tuft(cape,0,1.68,-.63,1.054,1.263,.286,0,pants)
  tuft(cape,0,2.49,.53,.159,.207,.115,0,gold)
  tuft(cape,0,2.49,.613,.114,.15,.067,0,red)
  tuft(bones,0,2.089,.596,.051,.488,.041,0,cream)
  tuft(space,0,2.185,.537,.438,.312,.103,0,pants)
  for(let i=-1;i<=1;i++)tuft(space,i*.175,2.18,.641,.059,.059,.035,0,[red,blue,gold][i+1])
  for(let i=0;i<3;i++)tuft(clown,0,1.66+i*.352,.604,.121,.119,.093,0,[gold,blue,cream][i])
}

function addCostumes({T,mesh,ball,tube,group,box,ring,head,body,items,specs,wear,hats,grip,u,m}){
  const black=0x241e2e,red=0xd72340,gold=0xffb632,white=0xffefd1,mint=0x4bfdef,blue=0x318bcb
  const pi=Math.PI
  const cyl=(g,c,y,a,b,h)=>mesh(g,new T.CylinderGeometry(a,b,h,24),c,0,y,0)
  const hoop=(g,c,y,r,w)=>{const h=ring(g,c,0,y,0,r,w);h.rotation.x=pi/2;return h}
  const rows=(map,key,parent)=>{for(const id of Object.keys(lookLibrary[key]))if(id!=='none'&&!map[id])map[id]=group(parent)}
  const mount=group(head,0,u?.746:m?1.048:.89,0)
  mount.scale.set(u?1.38:m?1.055:1,1,1)
  rows(hats,'hat',mount);rows(items,'prop',grip)
  const animateProp=buildHandKit({items,box,ball,ring,cyl,hoop,group})
  if(typeof makeJojoPlasticChair==='function'&&hats.chairCrown){const chair=group(hats.chairCrown,0,.12,0);chair.scale.setScalar(.83);makeJojoPlasticChair(T,chair);}
  if(typeof buildPromoNoodleCrates==='function'&&items.noodleCrates)buildPromoNoodleCrates(T,items.noodleCrates);
  const neck=group(body,0,u?.45:m?1.952:2.39,0)
  if(u)neck.scale.setScalar(.7)
  rows(wear,'gear',neck)
  const nose=group(head,0,u?.085:m?.079:-.089,u?1.018:m?1.149:1.046)
  nose.scale.setScalar(u?1.7:m?1.16:1)
  rows(specs,'glasses',nose)
  const {fedora,crown,peci,cap,witch,horns,halo,rabbit,pot,ufo,mushroom,toilet}=hats
  cyl(fedora,black,.035,1.374,1.397,.088);cyl(fedora,0x352a3b,.412,.866,1.008,.741)
  cyl(fedora,0x992634,.233,.995,1.037,.172)
  box(fedora,gold,.415,.239,.924,.192,.137,.058)
  cyl(crown,gold,.379,.909,.875,.614)
  for(let i=0;i<8;i++){
    const a=i*pi/4,g=group(crown,.727*Math.sin(a),.729,.727*Math.cos(a))
    cyl(g,gold,.041,.03,.331,.583)
    ball(g,red,0,.363,0,.102)
  }
  hoop(crown,white,.126,.886,.077)
  cyl(peci,black,.328,.928,1.067,.699).scale.z=.93
  hoop(peci,gold,.131,1.01,.033).scale.y=.93
  ball(cap,red,0,.156,0,1.12,.656,1)
  ball(cap,red,0,.017,.971,.897,.067,.624)
  ball(cap,white,0,.375,.933,.172,.177,.045)
  cyl(witch,0x432458,.055,1.348,1.382,.095)
  tube(witch,0x553072,t=>.99*(1-t)+.015,[[0,.033,0],[0,.912,0],[-.265,1.708,0],[.711,1.438,-.148]])
  hoop(witch,gold,.278,.871,.106)
  for(const s of [-1,1]){
    tube(horns,red,t=>.311*(1-t)+.01,[[s*.693,-.325,.137],[s*1.308,.105,.144],[s*1.201,.769,0]])
    const ear=group(rabbit,s*.574,.368,0);ear.rotation.z=-s*.285
    ball(ear,white,0,.169,0,.272,.843,.175)
    ball(ear,0xf47495,0,.213,.103,.155,.69,.095)
    box(pot,black,s*1.113,.32,0,.449,.134,.285)
  }
  hoop(halo,0xffcf39,1.025,.813,.082)
  cyl(pot,0x9caabd,.378,.914,1.078,.754);hoop(pot,white,.048,1.053,.045)
  ball(ufo,0x5e5876,0,.788,0,1.255,.222,1.058)
  ball(ufo,mint,0,.925,0,.642,.424,.599)
  for(let j=0;j<10;j++)ball(ufo,j%2?gold:mint,1.161*Math.sin(j*pi/5),.791,.984*Math.cos(j*pi/5),.087)
  ball(mushroom,white,0,.053,0,1.364,.334,1.218)
  ball(mushroom,red,0,.334,0,1.437,.792,1.279)
  for(let i=0;i<7;i++)ball(mushroom,white,1.16*Math.sin(i*.898),.708,1.025*Math.cos(i*.898),.223,.127,.211)
  ball(mushroom,white,0,1.035,0,.371,.151,.336)
  function suction(g){
    ball(g,red,0,0,0,.44,.332,.44);hoop(g,red,-.124,.482,.078)
    cyl(g,0x995031,.823,.073,.08,1.27)
  }
  suction(group(toilet,0,.363,0))
  const {chain,wings,bat,bow,tank,tentacles,float,ruff}=wear
  for(let j=0;j<15;j++){
    const x=(j-7)/10
    const link=ring(chain,gold,x,-.364+.822*x*x,.674-.56*x*x,.081,.026)
    link.scale.y=j%2?.71:1
    ball(ruff,j%2?white:0x7de1f3,.711*Math.cos(j*.419),.23,.683*Math.sin(j*.419),.209,.19,.214)
  }
  cyl(group(chain,0,-.57,.743),gold,0,.186,.186,.089).rotation.x=pi/2
  ball(chain,red,0,-.573,.805,.108,.11,.036)
  for(const s of [-1,1]){
    for(let i=0;i<4;i++)ball(wings,white,s*(1.142+i*.107),-.37+i*.311,-.551,.902,.245,.213).rotation.z=s*(.06+.185*i)
    for(let i=0;i<3;i++)tube(bat,i%2?0x422158:0x6c2767,t=>.406*(1-t)+.022,[[s*.414,0,-.484],[s*1.53,1.244,-.65],[s*(1.139+i*.558),-.653+.44*i,-.722]])
    ball(bow,red,s*.216,.044,.657,.244,.162,.092).rotation.z=s*.2
    const engine=group(tank,s*.621,-.254,-.754)
    cyl(engine,0x7e8fa1,0,.288,.288,1.35)
    cyl(engine,red,.844,.009,.287,.438)
    cyl(engine,gold,-.822,.225,.03,.543)
    for(let i=0;i<3;i++)tube(tentacles,0x7e3c97,t=>.177*(1-t)+.047,[[s*.392,0,-.416],[s*(1.09+i*.219),-1.03,-.726],[s*2.39,i*.84-.52,-.619],[s*(1.656+i*.196),i*.78-.391,-.396]])
  }
  ball(bow,gold,0,.044,.714,.105)
  hoop(float,0xff9835,-.512,.916,.219)
  ball(float,gold,-.494,-.123,.893,.334)
  ball(float,red,-.493,-.165,1.164,.221,.099,.175)
  const {visor,mono,pixel,patch,hypno}=specs
  box(visor,black,0,0,.039,1.609,.398,.156)
  box(visor,mint,0,.031,.132,1.481,.109,.038)
  ring(mono,gold,.421,0,0,.336,.041)
  tube(mono,gold,.019,[[.727,0,0],[.957,-.961,0],[1.066,-.467,-.34]])
  ball(patch,black,-.423,0,.032,.357,.286,.081)
  tube(patch,black,.039,[[-.878,.193,-.286],[-.467,-.352,.342],[.838,.454,-.119]])
  box(pixel,black,0,.155,.128,1.712,.094,.061)
  for(const s of [-1,1]){
    for(let i=0;i<3;i++)box(pixel,black,s*.446,.071-i*.091,.131,.74-.128*i,.095,.061)
    for(let i=0;i<2;i++)box(pixel,white,s*.442-.147+.087*i,.081-.09*i,.172,.087,.087,.018)
    ball(hypno,white,s*.424,0,.022,.367,.37,.097)
    ring(hypno,black,s*.424,0,.067,.36,.037)
    for(let j=0;j<35;j++){
      const a=j*.426,r=.009*j
      ball(hypno,0x70339c,s*.424+r*Math.sin(a),r*Math.cos(a),.129,.036,.036,.024)
    }
  }
  const {cash,mic,rose,scepter,duck,plunger,noodles,pan,hammer,orb}=items,brief=items.case
  box(brief,0x3b2b26,0,-.513,.169,1.157,.764,.443)
  box(brief,0x784432,0,-.375,.402,1.173,.346,.042)
  for(const s of [-1,1]){
    box(brief,gold,s*.31,-.524,.434,.135,.159,.062)
    box(brief,black,s*.226,-.009,.161,.072,.266,.092)
  }
  box(brief,black,0,.127,.167,.495,.086,.116).userData.horizontalGrip=true
  for(let j=-2;j<=2;j++){
    const bill=group(cash,j*.126,.453,.132-j*.032);bill.rotation.z=-.29*j
    box(bill,0x409457,0,0,0,.492,.981,.036)
    box(bill,0xb6df8d,0,.108,.022,.382,.621,.018)
    ball(bill,0x3f844e,0,.21,.046,.146,.159,.029)
  }
  cyl(mic,black,.257,.121,.074,.774);ball(mic,0x96a3b2,0,.75,0,.237)
  hoop(mic,black,.748,.234,.022)
  cyl(rose,0x45863b,.243,.035,.035,1.129)
  for(let i=0;i<6;i++)ball(rose,i%2?red:0xff4b69,.141*Math.sin(i),.789,.143*Math.cos(i),.171,.221,.172)
  ball(rose,0x45863b,.142,.405,0,.207,.077,.092).rotation.z=.45
  cyl(scepter,black,.277,.081,.064,2.046)
  ring(scepter,gold,0,1.289,0,.419,.046)
  ball(scepter,white,0,1.289,0,.328,.237,.192)
  ball(scepter,red,0,1.289,.163,.149,.148,.066)
  ball(scepter,black,0,1.289,.218,.054,.107,.031)
  ball(duck,gold,0,.327,.135,.441,.321,.379)
  ball(duck,gold,0,.692,.234,.253,.251,.246)
  ball(duck,0xef6222,0,.654,.448,.197,.083,.141)
  for(const s of [-1,1])ball(duck,black,s*.131,.758,.437,.036)
  const pl=group(plunger,0,.925,0);pl.rotation.z=pi;suction(pl)
  cyl(noodles,red,.309,.408,.279,.679)
  hoop(noodles,white,.635,.395,.041)
  for(let i=0;i<7;i++)ball(noodles,gold,.218*Math.sin(i),.681,.218*Math.cos(i),.154,.115,.145)
  for(const s of [-1,1])box(noodles,0x8f4727,.226+s*.077,.941,0,.037,.77,.038).rotation.z=-.313
  for(const g of [hats.fish,items.fish]){
    const fish=group(g,0,g===hats.fish?.488:.481,0)
    fish.scale.setScalar(g===hats.fish?1.414:.828)
    ball(fish,0x49b6b0,0,0,0,.747,.349,.316)
    for(const s of [-1,1]){
      ball(fish,white,-.467,.069,s*.215,.124)
      ball(fish,black,-.505,.081,s*.305,.069)
      ball(fish,blue,.76,s*.14,0,.299,.121,.141).rotation.z=s*.6
    }
    ball(fish,blue,0,.32,0,.274,.127,.091)
  }
  cyl(pan,black,.204,.068,.075,.89)
  cyl(pan,0x394059,.958,.515,.463,.212).rotation.x=pi/2
  ball(pan,white,0,.991,.11,.318,.33,.039);ball(pan,gold,0,1.02,.148,.144,.144,.061)
  cyl(hammer,0x794628,.274,.075,.083,1.396)
  box(hammer,0x687489,0,.931,0,.967,.485,.461)
  box(hammer,gold,0,.93,.008,.332,.509,.47)
  ball(orb,0x7746c6,0,.414,0,.382)
  ball(orb,mint,-.137,.53,.312,.087,.13,.046)
  hoop(orb,gold,.166,.309,.051)
  const flame=group(mount)
  const hot=new T.MeshBasicMaterial({color:0xffde55}),core=new T.MeshBasicMaterial({color:0xfff4a4})
  for(let i=0;i<13;i++){
    const a=i*pi*2/13,x=Math.sin(a),z=Math.cos(a)
    tube(flame,i%2?hot:core,t=>.267*(1-t)+.007,[[x*.82,-.213,z*.728],[x*1.316,.53,z*1.123],[x*.88,1.134+.31*Math.sin(a*3),z*.85]])
  }
  return (r,t,p)=>{
    animateProp(r.prop,t)
    halo.position.y=.077*Math.sin(3*t);ufo.rotation.y=t*1.9
    wings.rotation.z=.06*Math.sin(t*4.2)
    const cue=fxCue(r,p)
    flame.visible=cue.power>0
    if(flame.visible){
      hot.color.set(effectColors[r.tone][0]);core.color.set(effectColors[r.tone][1])
      flame.scale.y=cue.power*(1+.077*Math.sin(16*t))
    }
  }
}

