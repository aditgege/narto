// Costume collection: fitted to the native torso coordinates, no skinning/geometry creation per frame.
// Each item is independently selectable, with editable primary and accent pigments.
const costumePack={
 denim:{name:'Denim jacket',cat:'daily',shirt:'#537796',accent:'#d6b08a',hair:'shortWork',hat:'none'},
 pajamas:{name:'Pajama set',cat:'daily',shirt:'#ada4dc',accent:'#f5e5bc',hair:'messy',hat:'none'},
 raincoat:{name:'Raincoat',cat:'daily',shirt:'#e8b535',accent:'#47566a',hair:'bald',hat:'cap'},
 sporty:{name:'Track jacket',cat:'daily',shirt:'#496b87',accent:'#e9d5b8',hair:'part',hat:'cap'},
 warungApron:{name:'Warung apron',cat:'work',shirt:'#d09b66',accent:'#497c63',hair:'shortWork',hat:'peci'},
 mechanic:{name:'Mechanic coveralls',cat:'work',shirt:'#596b83',accent:'#e5a449',hair:'shortWork',hat:'cap'},
 courier:{name:'Delivery vest',cat:'work',shirt:'#268d73',accent:'#e0d3ac',hair:'shortWork',hat:'cap'},
 medic:{name:'Medic scrubs',cat:'work',shirt:'#63b6be',accent:'#f5ead9',hair:'part',hat:'none'},
 guardUniform:{name:'Security uniform',cat:'work',shirt:'#334c64',accent:'#dcb765',hair:'shortWork',hat:'cap'},
 royalGuard:{name:'Royal guard',cat:'fantasy',shirt:'#904b4b',accent:'#e2b66e',hair:'part',hat:'crown'},
 merchantRobe:{name:'Wandering merchant',cat:'fantasy',shirt:'#967344',accent:'#5c8579',hair:'sage',hat:'none'},
 wanderer:{name:'Desert wanderer',cat:'fantasy',shirt:'#d0b58c',accent:'#795879',hair:'bald',hat:'none'},
 ronin:{name:'Ronin traveller',cat:'fantasy',shirt:'#5d6985',accent:'#a65b4a',hair:'ponytail',hat:'none'},
 mysticRobe:{name:'Ritual robe',cat:'fantasy',shirt:'#59466d',accent:'#d7b76b',hair:'sage',hat:'witch'},
 retroPilot:{name:'Retro space pilot',cat:'future',shirt:'#bd765b',accent:'#e2d6ab',hair:'bald',hat:'none'},
 quantumSuit:{name:'Quantum suit',cat:'future',shirt:'#343953',accent:'#69d8ca',hair:'bald',hat:'none'},
 salvageSuit:{name:'Scrap collector',cat:'future',shirt:'#94966d',accent:'#dfaa64',hair:'shortWork',hat:'none'},
 bioSuit:{name:'Alien bio-suit',cat:'future',shirt:'#557e76',accent:'#ecc0db',hair:'bald',hat:'none'},
 noodleCup:{name:'Cup mi berjalan',cat:'absurd',shirt:'#de6942',accent:'#fae3a1',hair:'bald',hat:'none'},
 chipPacket:{name:'Bungkus ciki',cat:'absurd',shirt:'#df9f3e',accent:'#8f463b',hair:'bald',hat:'none'},
 waterJug:{name:'Galon berjalan',cat:'absurd',shirt:'#67b9c9',accent:'#29759d',hair:'bald',hat:'none'},
 riceCooker:{name:'Rice cooker',cat:'absurd',shirt:'#f0dfc7',accent:'#d66c77',hair:'bald',hat:'none'},
 crtSuit:{name:'TV tabung',cat:'absurd',shirt:'#766a55',accent:'#9ad5b0',hair:'bald',hat:'none'},
 parcelBox:{name:'Kardus paket',cat:'absurd',shirt:'#be9665',accent:'#f0d59a',hair:'bald',hat:'none'},
 durianSuit:{name:'Durian hidup',cat:'absurd',shirt:'#829b4a',accent:'#c1ca68',hair:'bald',hat:'none'},
 saucerSuit:{name:'Piring terbang',cat:'absurd',shirt:'#778ca9',accent:'#78d9e4',hair:'bald',hat:'none'}
};
const outfitCategories={
 daily:{label:'Sehari-hari',ids:['hoodie','polo','stripes','jacket','bib','tee','workShirt','fatherShirt','batik','jersey']},
 work:{label:'Profesi',ids:['suit','lab','chef','sailor']},
 fantasy:{label:'Fantasi',ids:['gi','armor','cape','bones','clown']},
 future:{label:'Antariksa',ids:['space']},
 absurd:{label:'Nyeleneh',ids:[]}
};
for(const [id,p] of Object.entries(costumePack)){
 humanOptions.outfit[id]=p.name;outfitCategories[p.cat].ids.push(id);
 // Complete human looks are convenient; any of these garments is available independently for alien species.
 stylesPack['costume_'+id]=[p.name,p.hair,id,'none',p.shirt,p.accent,{hat:p.hat,glasses:'none',gear:'none',prop:'none'},{height:100,build:98,head:101}];
}
function buildCostumePack({T,ball,group,tube,lathe,mat,torso,outfits}){
 const main=new T.MeshStandardMaterial({color:0x8f9d9d,roughness:.78});
 const trim=new T.MeshStandardMaterial({color:0xc6b481,roughness:.7});
 const dark=new T.MeshStandardMaterial({color:0x263640,roughness:.82});
 const pale=0xf3e3c3,steel=0xabb9c1,black=0x27313d,red=0xc85448,glow=0x78eee0;
 const B=(g,c,x,y,z,w,h,d,rot=0)=>{const m=ball(g,c,x,y,z,w,h,d);m.rotation.z=rot;return m};
 const C=(g,c,r,...points)=>{if(points.length===2)points.splice(1,0,points[0].map((n,i)=>(n+points[1][i])/2));return tube(g,c,r,points,10)};
 const panel=(g,c,points,z=.61)=>{
  // A thick rounded-edge fabric patch; convex outer seam, opaque and readable.
  const sh=new T.Shape();points.forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));sh.closePath();
  const geo=new T.ExtrudeGeometry(sh,{depth:.027,bevelEnabled:true,bevelThickness:.015,bevelSize:.015,bevelSegments:1,steps:1});
  const a=geo.attributes.position;
  for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),cz=a.getZ(i);
    // Follow the broad torso's taper while pulling the seam above the outer shell.
    const radius=y<1.75?.72:y<2.46?.65:.58;
    const fitted=radius-.10*Math.min(1,Math.abs(x)/.70)**2;
    a.setZ(i,cz+Math.max(z,fitted)+.018);
  }a.needsUpdate=true;geo.computeVertexNormals();
  const m=new T.Mesh(geo,mat(c));g.add(m);return m;
 };
 const shell=(g,c,hem=1.38,base=.73,upper=.71)=>lathe(g,c,[[0,hem],[base,hem],[base+.10,1.65],[upper+.04,2.37],[upper,2.68],[.49,2.80],[0,2.80]],.79);
 const belt=(g,c,y=1.67)=>lathe(g,c,[[.75,y],[.80,y+.03],[.80,y+.16],[.75,y+.19]],.80);
 const lapel=(g,c1,c2)=>{
  for(const s of [-1,1]){
   panel(g,c1,[[s*.06,2.59],[s*.30,2.76],[s*.51,2.51],[s*.23,2.13]],.57);
   C(g,c2,.022,[s*.31,2.72,.51],[s*.49,2.50,.57],[s*.23,2.13,.62]);
  }
 };
 const zip=(g,c=steel,y0=1.53,y1=2.61)=>{C(g,dark,.027,[0,y0,.73],[0,2.06,.68],[0,y1,.61]);B(g,c,.01,y1-.10,.66,.046,.078,.035)};
 const pocket=(g,c,s,y=2.12,b=.18)=>{panel(g,c,[[s*.10,y+b],[s*.50,y+b],[s*.49,y-.15],[s*.30,y-.23],[s*.11,y-.15]],.585);C(g,dark,.020,[s*.13,y+b,.62],[s*.48,y+b,.60]);};
 const buckle=(g,c=steel,y=1.76)=>{B(g,c,0,y,.735,.18,.11,.065);B(g,dark,0,y,.796,.095,.055,.02)};
 const badge=(g,c=steel,x=-.34,y=2.30)=>{B(g,c,x,y,.61,.13,.15,.044);B(g,trim,x,y-.01,.66,.076,.083,.026)};
 const bars=(g,c,y)=>{for(let i=0;i<3;i++)B(g,c,(i-1)*.16,y,.655,.055,.035,.025)};
 const buttons=(g,c=steel,top=2.43,num=4)=>{for(let i=0;i<num;i++)B(g,c,0,top-i*.22,.63,.043,.043,.035)};
 const sash=(g,c,left=true)=>panel(g,c,[[left?-.61:.61,2.66],[left?-.40:.40,2.77],[left?.62:-.62,1.56],[left?.44:-.44,1.48]],.60);
 function backPack(g,c,wide=.48){B(g,c,0,2.11,-.61,wide,.49,.28);B(g,trim,0,2.40,-.79,wide*.89,.12,.14);for(const s of [-1,1])C(g,dark,.065,[s*.43,2.68,-.12],[s*.50,2.41,-.59],[s*.44,1.83,-.55]);}
 function shoulders(g,c,width=.34){for(const s of [-1,1])B(g,c,s*.655,2.59,-.015,width,.17,.32,s*-.18)}
 // Daily.
 let g=outfits.denim;shell(g,main);lapel(g,trim,dark);zip(g);pocket(g,main,-1,2.16);pocket(g,main,1,2.16);belt(g,main,1.40);buttons(g,steel,2.37,3);
 g=outfits.pajamas;shell(g,main,1.39,.69);lapel(g,trim,main);buttons(g,pale,2.38,4);pocket(g,trim,-1,2.10,.13);
 for(let i=0;i<8;i++){const a=i*Math.PI/4;B(g,trim,.73*Math.sin(a),1.74+.12*(i%2),.58*Math.cos(a),.063,.061,.029)}
 g=outfits.raincoat;shell(g,main,1.16,.87,.68);B(g,main,0,2.77,-.22,.76,.43,.53);lapel(g,trim,main);zip(g,steel,1.26,2.60);pocket(g,trim,-1,1.80);pocket(g,trim,1,1.80);belt(g,trim,1.37);shoulders(g,main,.29);
 g=outfits.sporty;shell(g,main);zip(g,pale);for(const s of [-1,1]){C(g,trim,.045,[s*.40,2.68,.43],[s*.60,2.45,.38],[s*.69,2.03,.43]);C(g,trim,.045,[s*.30,2.72,.45],[s*.49,2.50,.39],[s*.59,2.07,.48]);}belt(g,trim,1.4);badge(g,pale,.34,2.27);
 // Everyday workwear. Shapes, material contrast and tools distinguish professions.
 g=outfits.warungApron;panel(g,trim,[[-.38,2.55],[.38,2.55],[.63,1.23],[-.63,1.23]],.63);
 for(const s of [-1,1])C(g,trim,.087,[s*.29,2.52,.62],[s*.44,2.79,.22],[s*.40,2.58,-.39]);belt(g,dark,1.73);panel(g,main,[[-.44,1.72],[.44,1.72],[.40,1.38],[-.40,1.38]],.69);C(g,dark,.018,[0,1.70,.73],[0,1.40,.73]);
 g=outfits.mechanic;shell(g,main);zip(g,trim);pocket(g,trim,-1);pocket(g,trim,1);belt(g,dark);buckle(g,trim);
 for(const s of [-1,1]){B(g,steel,s*.52,1.62,.58,.10,.21,.07);B(g,dark,s*.59,1.83,.38,.16,.25,.15)}shoulders(g,trim,.26);
 g=outfits.courier;shell(g,main);panel(g,dark,[[-.53,2.62],[.53,2.62],[.71,1.47],[-.71,1.47]],.585);zip(g,pale);belt(g,trim,1.53);shoulders(g,trim,.26);backPack(g,main,.57);badge(g,trim,.34,2.35);
 g=outfits.medic;shell(g,main,1.4,.69);lapel(g,trim,main);pocket(g,main,-1,2.12);pocket(g,main,1,1.75);B(g,pale,.37,2.33,.62,.132,.13,.04);B(g,red,.37,2.33,.67,.031,.092,.024);B(g,red,.37,2.33,.67,.092,.031,.024);C(g,dark,.035,[-.24,2.74,.45],[-.28,2.34,.64],[.0,2.16,.66],[.28,2.36,.64],[.22,2.74,.45]);B(g,steel,0,2.16,.70,.09,.09,.043);
 g=outfits.guardUniform;shell(g,main);lapel(g,trim,main);pocket(g,main,-1);pocket(g,main,1);belt(g,dark);buckle(g,trim);shoulders(g,trim,.27);badge(g,trim,-.34,2.36);bars(g,trim,2.12);B(g,dark,.58,1.79,.46,.17,.24,.15);
 // Fantasy. Robes end at the hips so they do not lock feet or crouch animation.
 g=outfits.royalGuard;shell(g,main,1.25,.79);lapel(g,trim,main);shoulders(g,trim,.40);B(g,trim,0,2.27,.55,.50,.41,.16);B(g,main,0,2.28,.69,.35,.29,.05);badge(g,pale,0,2.27);belt(g,dark);buckle(g,trim);B(g,main,0,2.0,-.66,.79,.72,.18);
 g=outfits.merchantRobe;shell(g,main,1.19,.83);lapel(g,trim,main);sash(g,trim);belt(g,dark);buckle(g,trim);for(const s of [-1,1])B(g,trim,s*.60,1.74,.39,.22,.24,.18);B(g,trim,0,1.98,-.59,.54,.52,.24);
 g=outfits.wanderer;shell(g,main,1.20,.80);for(let i=0;i<3;i++)lathe(g,trim,[[.68,2.59+i*.071],[.73,2.62+i*.071],[.68,2.69+i*.071]],.81);sash(g,trim,false);belt(g,dark);B(g,trim,.51,1.70,.53,.23,.30,.16);backPack(g,main,.40);
 g=outfits.ronin;shell(g,main,1.22,.80);lapel(g,pale,trim);sash(g,trim);belt(g,trim,1.57);B(g,dark,0,1.68,.65,.16,.12,.055);
 for(const s of [-1,1]){B(g,main,s*.65,2.51,-.04,.40,.30,.37,s*-.18);C(g,trim,.035,[s*.51,1.38,.49],[s*.68,1.65,.47],[s*.65,2.08,.42]);}
 g=outfits.mysticRobe;shell(g,main,1.18,.83);B(g,main,0,2.06,-.59,.87,.87,.22);lapel(g,trim,main);B(g,trim,0,2.45,.66,.17,.17,.068);B(g,0x8bc7df,0,2.45,.724,.089,.104,.027);belt(g,trim,1.47);for(let i=0;i<5;i++)B(g,trim,(i-2)*.21,1.39,.59,.047,.06,.02);
 // Alien: intentionally different silhouettes and technology, not recolored tees.
 g=outfits.retroPilot;shell(g,main,1.32,.76);shoulders(g,trim,.37);belt(g,trim);buckle(g,steel);B(g,dark,0,2.20,.60,.45,.32,.10);bars(g,trim,2.20);B(g,red,0,2.40,.70,.08,.06,.032);backPack(g,steel,.42);C(g,trim,.068,[-.49,2.5,.44],[-.65,2.13,.54],[-.46,1.74,.58]);
 g=outfits.quantumSuit;shell(g,main,1.37,.74,.67);panel(g,dark,[[-.5,2.57],[0,2.77],[.5,2.57],[.66,1.76],[0,1.49],[-.66,1.76]],.61);
 for(const s of [-1,1])C(g,trim,.042,[s*.42,2.59,.65],[s*.23,2.31,.69],[s*.43,1.92,.67],[s*.16,1.66,.67]);B(g,trim,0,2.25,.69,.17,.18,.045);B(g,glow,0,2.25,.735,.084,.094,.028);shoulders(g,dark,.31);belt(g,trim,1.45);
 g=outfits.salvageSuit;shell(g,main,1.28,.79);B(g,trim,-.67,2.54,0,.39,.25,.36);B(g,dark,.62,2.45,0,.29,.16,.29);pocket(g,trim,-1);B(g,steel,.34,2.13,.60,.20,.26,.09);bars(g,dark,2.12);belt(g,dark);buckle(g,trim);backPack(g,trim,.56);for(let i=0;i<3;i++)B(g,steel,-.45+i*.24,1.70,.67,.05,.13,.04);
 g=outfits.bioSuit;shell(g,main,1.34,.79,.69);for(const s of [-1,1]){B(g,trim,s*.57,2.50,-.04,.39,.28,.37,s*-.30);for(let i=0;i<3;i++)B(g,trim,s*.36,2.39-i*.25,.61,.29,.105,.085,-s*.25);C(g,trim,.055,[s*.60,2.51,.10],[s*.74,1.98,-.04],[s*.58,1.63,.18]);}B(g,dark,0,2.16,.62,.22,.30,.10);B(g,trim,0,2.16,.73,.13,.22,.058);B(g,main,0,2.05,-.59,.66,.56,.29);
 // Absurd mascot suits: object silhouettes, fully articulated arms and legs, with local prop labels.
 const solid=(g,geo,c,x,y,z)=>{const m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);g.add(m);return m};
 const cube=(g,c,x,y,z,w,h,d)=>solid(g,new T.BoxGeometry(w,h,d),c,x,y,z);
 const sign=(g,text,sub,x,y,z,w,h,fg='#fff7d5',bg='#7f3933')=>{
   const cv=document.createElement('canvas');cv.width=384;cv.height=256;const ctx=cv.getContext('2d');
   ctx.fillStyle=bg;ctx.fillRect(0,0,384,256);ctx.strokeStyle='#fff4d6';ctx.lineWidth=8;ctx.strokeRect(10,10,364,236);
   ctx.font='bold 66px Arial';ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,192,102,350);
   ctx.font='bold 37px Arial';ctx.fillText(sub,192,174,350);
   const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
   const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));m.position.set(x,y,z);g.add(m);
 };
 const circum=(g,c,y,r,depth=.78)=>lathe(g,c,[[r-.06,y-.04],[r+.03,y-.02],[r+.03,y+.04],[r-.06,y+.06]],depth);
 g=outfits.noodleCup;
 lathe(g,main,[[0,1.28],[.60,1.28],[.65,1.38],[.99,2.66],[.99,2.76],[.45,2.76],[0,2.76]],.77);
 circum(g,trim,2.72,1.02);circum(g,pale,1.36,.65);
 sign(g,'MI','PORTAL',0,2.08,.77,.95,.56);
 for(let i=0;i<7;i++){const th=i*Math.PI*2/7;B(g,trim,Math.cos(th)*.60,2.77,Math.sin(th)*.48,.23,.06,.12);}
 C(g,0x855c3c,.045,[-.53,2.78,-.2],[-.15,2.92,-.12],[.32,3.08,-.02]);C(g,0x855c3c,.045,[-.38,2.77,-.23],[.09,2.92,-.18],[.51,3.07,-.10]);
 g=outfits.chipPacket;B(g,main,0,2.02,0,.86,.83,.66);cube(g,main,0,2.05,.02,1.43,1.26,.91);
 for(const y of [1.33,2.76]){cube(g,trim,0,y,0,1.71,.16,.94);for(let i=0;i<11;i++)cube(g,main,(i-5)*.14,y,.49,.032,.13,.038)}
 sign(g,'KRIUK','NOL',0,2.07,.71,1.15,.82,'#ffefd0','#a34a35');
 for(const s of [-1,1])B(g,trim,s*.63,2.17,.61,.105,.25,.06,s*-.23);
 g=outfits.waterJug;
 const water=new T.MeshStandardMaterial({color:0x6ec7d9,roughness:.28,metalness:.11});
 lathe(g,water,[[0,1.18],[.78,1.18],[.95,1.40],[.97,2.35],[.82,2.58],[.42,2.70],[.38,2.84],[0,2.84]],.80);
 for(const y of [1.52,1.78,2.34])circum(g,main,y,.96,.80);circum(g,trim,2.79,.42,.80);
 sign(g,'AIR','ANTARPLANET',0,2.05,.799,.99,.43,'#edfaff','#286c93');B(g,pale,-.53,2.35,.71,.085,.20,.028);
 g=outfits.riceCooker;B(g,main,0,1.99,0,.99,.73,.77);B(g,trim,0,2.59,0,.98,.18,.77);B(g,main,0,2.68,0,.84,.13,.69);
 for(const s of [-1,1])B(g,trim,s*.94,2.25,-.05,.16,.13,.24);
 B(g,trim,0,1.88,.71,.34,.29,.11);B(g,steel,0,1.85,.819,.19,.10,.035);B(g,red,0,2.07,.814,.069,.056,.031);
 sign(g,'COOK','MODE',0,1.57,.73,.38,.27,'#372e2b','#f4e4c9');B(g,trim,0,2.80,-.26,.34,.09,.16);
 g=outfits.crtSuit;cube(g,main,0,2.06,0,1.80,1.45,1.22);B(g,black,-.12,2.08,.65,.73,.54,.13);B(g,trim,-.13,2.08,.755,.63,.43,.077);B(g,black,.75,1.85,.68,.09,.09,.055);B(g,pale,.75,2.12,.68,.09,.09,.057);
 for(let i=0;i<3;i++)cube(g,dark,.67,1.58+i*.055,.65,.22,.028,.04);
 sign(g,'404','NO SIGNAL',-.13,2.08,.839,.87,.48,'#d9f8df','#3d7770');
 for(const s of [-1,1])C(g,steel,.035,[s*.27,2.78,-.22],[s*.41,2.97,-.20],[s*.53,3.11,-.26]);
 g=outfits.parcelBox;cube(g,main,0,2.02,0,1.66,1.47,1.20);cube(g,trim,0,2.77,0,.25,.035,1.23);cube(g,trim,0,2.05,.615,.24,1.48,.025);
 sign(g,'FRAGILE','MARS POST',.38,2.13,.648,.56,.35,'#603b2d','#efddb5');for(let i=0;i<7;i++)cube(g,dark,-.60+i*.06,1.59,.646,.025,.19,.025);
 g=outfits.durianSuit;B(g,main,0,2.04,0,.91,.81,.71);
 for(let i=0;i<24;i++){const th=i*2.3999632297,y=.85-1.70*(i+.5)/24,rad=Math.sqrt(1-y*y);const dir=new T.Vector3(rad*Math.cos(th),y,rad*Math.sin(th));
   const m=solid(g,new T.ConeGeometry(.16,.30,7),i%3===0?trim:main,dir.x*.93,2.04+dir.y*.83,dir.z*.74);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir);
 }
 B(g,trim,0,2.80,-.20,.16,.19,.14);
 g=outfits.saucerSuit;B(g,main,0,1.81,0,1.36,.31,.99);B(g,trim,0,1.87,0,1.16,.20,.84);B(g,dark,0,1.68,0,.69,.17,.48);
 for(let i=0;i<10;i++){const th=i*Math.PI/5;B(g,i%2===0?trim:glow,Math.cos(th)*1.20,1.77,Math.sin(th)*.87,.12,.090,.12)}
 B(g,main,0,2.26,.02,.72,.52,.60);B(g,trim,0,2.28,.59,.32,.24,.09);bars(g,pale,2.27);
 return v=>{main.color.set(v.rig.shirt);trim.color.set(v.rig.accent);water.color.set(v.rig.shirt);if(costumePack[v.outfit])dark.color.set(v.rig.shirt).multiplyScalar(.32)};
}
