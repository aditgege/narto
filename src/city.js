// Modular Indonesian streetscape. Same scale, pivot and +Z frontage as Jojo Mart.
// Every entry is an independently placeable model. No external textures.
const kotaTypes={
 kotaRuko:['Ruko','Apotek|Penatu|Pangkas rambut','189876 3571b2 bd4d43',[8,16,8],'▥'],
 kotaMakan:['Kedai','Nasi Padang|Kopi sore|Mi ayam','ad4140 c07943 158782',[8,10,8],'☕'],
 kotaBengkel:['Bengkel','Tambal ban|Servis motor|Cuci motor','c35334 286a95 307f89',[8,10,8],'⚙'],
 kotaHunian:['Hunian','Rumah teras|Kos balkon|Kontrakan','efbe83 b97965 689993',[8,14,8],'⌂'],
 kotaRusun:['Rusun','Blok A|Blok B bertangga|Rusun toko','cf846a 47948b 697fa0',[12,25,9],'▦'],
 kotaMenara:['Gedung','Perkantoran|Hotel|Menara antena','396885 a86458 496678',[12,35,9],'▤'],
 kotaLapak:['Lapak','Buah|Martabak|Bunga','e28536 228574 c5576e',[5,6,3],'◒'],
 kotaGang:['Mulut gang','Gapura RT|Pos ronda|Lorong gaib','c45145 467c70 704c8b',[8,8,4],'Π'],
 kotaJalan:['Aspal','Dua arah|Zebra cross|Simpang','464654 4c505d 41424f',[16,.04,14],'═'],
 kotaTrotoar:['Trotoar','Pemandu|Saluran air|Parkir','b9aa98 988989 9697aa',[16,.1,4],'▧'],
 kotaHalte:['Halte','Angkot|Bus kota|Pangkalan ojek','23789e c14939 279567',[8,7,3],'H'],
 kotaTiang:['Tiang','Listrik berkabel|Lampu lengkung|Trafo','645353 375766 545b71',[16,13.6,2.2],'ϟ'],
 kotaRambu:['Rambu','Petunjuk arah|Dilarang parkir|Penyeberangan','087660 bc403d 2e699b',[4,6,1],'↱'],
 kotaLalin:['Lalu lintas','Lampu merah|Pembatas|Kerucut jalan','e5a636 cf5040 f47725',[2,7,1],'▲'],
 kotaAngkot:['Angkutan','Angkot 04|Mikrobus|Mobil boks','30856e e49332 4785a9',[10,5,5],'▣'],
 kotaMobil:['Mobil','Hatchback|Taksi|Pikap','b94743 4b9eca 366e6d',[10,4,5],'◉'],
 kotaPohon:['Penghijauan','Ketapang|Palem kipas|Bougenvil','43845c 77a544 497445',[5,10,5],'♣'],
 kotaBangku:['Ruang publik','Bangku kayu|Parkir sepeda|Pot beton','ad6940 469898 7c8b86',[4,3,2],'∪'],
 kotaSampah:['Kebersihan','Sampah terpilah|Kontainer|Gerobak sampah','28976e 287279 d69436',[4,3,2],'♲'],
 kotaIklan:['Reklame','Iklan sirup|Papan bioskop|Paranormal','e35c3b 235787 663497',[8,10,2],'★']
}
for(const [key,[label,variants,palette,size]] of Object.entries(kotaTypes)){
  sceneTypes[key]={family:'kota',label,variants:variants.split('|'),size,colors:palette.split(' ').map(s=>'#'+s)}
}
const kotaSigns=new Map()
function kotaTexture(T,text,bg,fg,aspect){
  const key=[text,bg,fg,aspect].join('|')
  if(kotaSigns.has(key))return kotaSigns.get(key)
  const cv=document.createElement('canvas')
  cv.width=512;cv.height=Math.min(640,Math.max(72,Math.round(512/aspect)))
  const ctx=cv.getContext('2d'),w=cv.width,h=cv.height
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h)
  ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle'
  const lines=text.split('|')
  for(const [i,line] of lines.entries()){
    const f=h/(lines.length===1?1.4:i?4.4:2.16)
    ctx.font='900 '+f+'px Arial'
    ctx.fillText(line,w/2,h*(lines.length===1?.54:i?.779:.365),w*.92)
  }
  const texture=new T.CanvasTexture(cv);texture.colorSpace=T.SRGBColorSpace
  kotaSigns.set(key,texture)
  return texture
}
function buildKota({T,g,type,v,c,b,p,beam,column,mesh}){
  const dark='#242739',steel='#405365',glass='#25536a',light='#88bec3',cream='#fff0c9',
    red='#cd4439',gold='#ffc04a',white='#fffbec',wood='#9e5431',tile='#a94e35',green='#398058'
  const post=(col,x,y,z,r,h)=>column(g,col,x,y,z,r,h)
  const sign=(text,x,y,z,w,h,bg=c,fg=white)=>{
    const map=kotaTexture(T,text,bg,fg,w/h)
    return mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z)
  }
  const bar=(col,x,y,z,r,w)=>{const m=post(col,x,y,z,r,w);m.rotation.z=Math.PI/2;return m}
  const disk=(col,x,y,z,r,d=.12)=>{const m=post(col,x,y,z,r,d);m.rotation.x=Math.PI/2;return m}
  function windowPane(x,y,z,w,h,lit=false){
    b(cream,x,y,z,w+.18,h+.18,.18)
    b(lit?'#ffce77':glass,x,y,z+.11,w,h,.09)
    b(lit?'#ffeabc':light,x-w*.21,y+h*.18,z+.162,w*.36,h*.47,.025)
    b(steel,x,y,z+.17,.077,h,.054)
    b(steel,x,y+h*.26,z+.17,w,.071,.054)
    b(white,x,y-h/2-.08,z+.11,w+.28,.13,.49)
  }
  function awning(x,y,z,w,col){
    const n=13
    for(let j=0;j<n;j++){
      const u=x+(j-6)*w/n,cloth=j%2?cream:col
      b(cloth,u,y,z,w/n+.001,.14,1.64).rotation.x=.29
      b(cloth,u,y-.37,z+.755,w/n,.37,.12)
      p(cloth,u,y-.57,z+.755,w/n*.499,.158,.066)
    }
  }
  function rail(x,y,z,w){
    for(let j=0;j<=10;j++)b(steel,x+w*(j/10-.5),y+.72,z,.077,1.44,.088)
    for(const h of [.16,1.43])b(dark,x,y+h,z,w+.11,.11,.122)
  }
  function tank(x,y,z){
    post(dark,x,y+.18,z,1.14,.34)
    post('#e17a34',x,y+1.24,z,1,1.97)
    for(const dy of [.48,1.15,1.95])post('#b6582c',x,y+dy,z,1.04,.09)
    post(dark,x,y+2.26,z,.62,.18)
    beam(cream,[x+1.13,y,z],[x+1.13,y+1.86,z],.08)
  }
  function ac(x,y,z){
    b('#d2d1b8',x,y,z,1.79,1.14,.72)
    disk(steel,x+.29,y,z+.375,.463)
    for(let j=-2;j<=2;j++)b(white,x+.29,y+.143*j,z+.456,.69,.047,.04)
    for(let j=-1;j<=1;j++)b(steel,x-.56,y+.156*j,z+.38,.32,.067,.025)
  }
  function roof(y,w,d){
    for(const s of [-1,1]){
      b(tile,0,y+.72,s*d*.25,w,.25,d*.56).rotation.x=s*.37
      for(let j=-5;j<=5;j++)b('#c96745',j*w/11,y+.857,s*d*.25,.08,.08,d*.56).rotation.x=s*.37
    }
    b('#e48c55',0,y+1.55,0,w+.16,.28,.31)
  }
  if(['kotaRuko','kotaMakan','kotaBengkel','kotaHunian'].includes(type)){
    const home=type==='kotaHunian',food=type==='kotaMakan',garage=type==='kotaBengkel'
    const upper=type==='kotaRuko'||home&&v===1,h=upper?13.79:8.13
    b(dark,0,.12,0,7.99,.24,7.35)
    b(home?c:cream,0,h/2,-.36,7.8,h,6.37)
    for(const s of [-1,1]){
      b(c,s*3.71,h/2,3.21,.42,h,.93)
      for(let k=0;k<(upper?2:1);k++)for(const a of [-1,1]){
        b(steel,s*3.917,4+k*6.1,a*1.46,.098,2.38,1.92)
        b(light,s*3.984,4.19+k*6.1,a*1.46,.06,1.73,1.55)
        b(cream,s*4.01,4+k*6.1,a*1.46,.062,2.21,.108)
      }
    }
    if(home||food)roof(h,8.15,8)
    else{
      b(c,0,h,0,8,.43,7.45)
      b(cream,0,h+.25,0,8.03,.13,7.49)
      if(upper||v!==1)tank(2,h+.32,-1.12)
    }
    if(upper){
      b(c,0,10.94,2.875,7.66,5.81,.172)
      for(const s of [-1,1])windowPane(s*1.7,10.65,3,2.56,3.4,s===1&&v!==1)
      b(cream,0,8.49,3.54,7.95,.32,1.66)
      if(v!==0||home)rail(0,8.64,4.22,7.72)
      else for(let j=-3;j<=3;j++)b(white,j*.98,11.04,3.94,.136,5,1.02)
      if(v===1){
        beam(dark,[-3.47,11,4.07],[3.47,11,4.07],.024)
        for(let j=0;j<4;j++)b([white,red,gold,green][j],-2.4+j*1.21,10.3,4.08,.95,1.4,.047)
      }
      ac(-2.63,12.87,3.29)
    }
    if(home){
      const side=v===2?-1:1
      b(wood,side*1.84,3.14,2.93,2.22,5.88,.19)
      for(let j=0;j<3;j++)b('#713e2c',side*1.84,1.31+j*1.78,3.05,1.76,1.51,.1)
      p(gold,side*1.19,3,3.17,.13,.13,.14)
      windowPane(-side*1.42,3.74,2.93,2.95,3.59,v===1)
      b(c,0,6.44,3.88,7.82,.29,2.39).rotation.x=.115
      for(const s of [-1,1])b(cream,s*3.47,3.11,4.7,.23,6.22,.23)
      b('#d9c39d',0,.105,4,7.72,.21,1.86)
      b(c,-side*1.94,.71,4.74,3.3,1.42,.31)
      rail(-side*1.94,1.37,4.74,3.31)
      sign(['17','KOS PUTRI','A · 03'][v],-side*2,2,4.835,v===1?2.9:1.18,.8,steel)
    }else{
      const text=food?['NASI PADANG|MINANG JAYA','KOPI SORE|SEDANG DISEDUH','MIE AYAM|PAK TOTO'][v]:
        garage?['TAMBAL BAN|TUBLES • ANGIN','MOTOR JAYA|SERVIS & OLI','CUCI MOTOR|BUKA TIAP HARI'][v]:
        ['APOTEK|SEHAT SELALU','CUCI KILAT|LAUNDRY KILOAN','PANGKAS|RAMBUT PRIA'][v]
      b(dark,0,3.21,2.94,7.34,6.06,.17)
      b(c,0,7.28,3.47,7.85,1.85,.62)
      sign(text,0,7.29,3.798,7.54,1.63)
      if(garage){
        for(let j=0;j<5+v;j++)b(steel,0,6.13-j*.255,3.26,7.09,.222,.245)
        for(let j=0;j<3;j++){
          const x=-2.19+j*2.13
          if(v===0||v===1&&j===0){
            disk('#151825',x,1.32,3.39,.979,.69);disk(steel,x,1.32,3.776,.62)
            disk(dark,x,1.32,3.84,.43)
          }else{
            b(v===2?light:red,x,1.39,3.48,1.54,2.23,.89)
            b(white,x,1.72,3.942,1.14,.85,.05)
            for(let u=-1;u<=1;u++)b(dark,x+u*.31,.74,3.95,.12,.32,.05)
          }
        }
        if(v===2)for(let j=0;j<11;j++)p(white,-2.75+j*.56,.5,4.14,.39,.32,.28)
      }else{
        awning(0,6.19,3.9,7.96,c)
        if(food){
          b(wood,0,1.66,3.36,6.77,2.97,.77)
          b(cream,0,3.18,3.41,6.93,.16,1.2)
          for(let j=-2;j<=2;j++){
            post(cream,j*1.05,3.39,3.61,.43,.22)
            p([red,wood,gold][v],j*1.05,3.52,3.61,.36,.18,.33)
          }
          for(let s of [-1,1])post(gold,s*2.68,4.91,3.25,.31,.76)
          sign(['BUKA','KOPI','MIE AYAM'][v],0,1.71,3.764,3.91,1.15,dark,gold)
        }else{
          windowPane(-1.36,3.22,3.03,3.68,4.84,true)
          b(glass,2.12,3.17,3.04,2.54,5.83,.17)
          b(light,2.12,4.16,3.15,2.25,3.02,.11)
          b(white,1.31,2.96,3.23,.122,1.12,.09)
          if(v===0)for(const s of [-1,1])b(green,-1.36,3.65,3.32,1+s*.49,1-s*.49,.09)
          if(v===1)for(const x of [-2.3,-.57]){
            b(white,x,1.37,3.45,1.66,2.06,.86)
            disk(steel,x,1.33,3.91,.644);disk(light,x,1.33,4,.47)
          }
          if(v===2)for(let j=0;j<12;j++)post([red,cream,glass][j%3],-3.29,2.23+j*.239,3.83,.212,.245)
        }
      }
    }
  }
  if(type==='kotaRusun'||type==='kotaMenara'){
    const tower=type==='kotaMenara',floors=(tower?4:2)+v,yTop=6.15+floors*5.49
    const width=tower&&v===2?9:11.5
    b(c,0,yTop/2,0,width,yTop,7.55)
    b(dark,0,2.98,3.86,width,5.96,.25)
    for(let i=-2;i<=2;i++){
      b(i===0?light:glass,i*width/5,2.66,4,width/5-.16,5.26,.08)
      b(cream,i*width/5,5.11,4.1,width/5-.13,.13,.1)
    }
    b(steel,0,5.95,4.23,width+.26,.52,2.07)
    sign((tower?['ARUNA','HOTEL PURI','RADIO 88'][v]:['BLOK A','BLOK B','PASAR'][v]),0,5.62,5.29,5.15,1.19,dark,gold)
    for(let k=0;k<floors;k++){
      const y=8.94+k*5.49
      for(const s of [-1,1]){
        b(cream,0,y-2.59,s*3.89,width+.21,.21,.46)
        for(let i=-1;i<2;i++){
          const x=i*width*.31,lit=(i+k*7+v+4)%4===1
          b(lit?gold:glass,x,y,s*3.83,width*.24,3.76,.18)
          b(lit?cream:light,x-.44,y+.66,s*3.94,.7,1.8,.07)
          b(steel,x,y,s*3.97,.084,3.78,.11)
          b(steel,s*(width/2+.029),y,i*2.29,.127,3.76,1.68)
          b(lit?gold:glass,s*(width/2+.099),y,i*2.29,.08,2.89,1.26)
        }
      }
      if(tower){
        if(v===0)b(white,0,y,3.991,width,.18,.2)
        if(v===1)for(const s of [-1,1])b(cream,s*4.14,y,4.03,.28,5.49,.37)
      }else{
        b(cream,0,y-2.09,4.19,width,.29,1.24)
        rail(0,y-1.96,4.79,width-.11)
        ac(k%2?-4.44:4.44,y+1.54,4.17)
        if(v===1)b(steel,0,y,5.13,8.04,.32,.82).rotation.z=(k%2?1:-1)*.75
      }
    }
    b(steel,0,yTop+.18,0,width+.45,.45,8)
    if(!tower){tank(-3,yTop+.4,0);tank(3,yTop+.4,0)}
    else{
      b(c,0,yTop+1.26,0,width*.64,2.11,5)
      if(v===2){
        post(cream,0,yTop+4.61,0,.136,6.04)
        for(let j=0;j<3;j++)bar(red,0,yTop+5+j,0,.093,3-j*.54)
        p(red,0,yTop+7.72,0,.25,.24,.25)
      }
    }
  }
  if(type==='kotaLapak'){
    for(const s of [-1,1])post(wood,s*2.07,2.78,-.83,.089,5.55)
    b(c,0,5.58,-.59,4.86,.28,1.61)
    awning(0,5.46,.76,4.86,c)
    b(wood,0,1.37,0,4.38,2.68,2.1)
    b(cream,0,2.71,0,4.57,.16,2.36)
    sign(['BUAH SEGAR','MARTABAK','KEMBANG'][v],0,1.69,1.06,4.18,1.06)
    if(v===1){
      post(steel,-.72,2.92,0,.92,.22)
      post(gold,-.72,3.068,0,.79,.074)
      for(let j=0;j<3;j++)post([red,green,cream][j],.72+j*.46,3.14,.45,.19,.69)
    }else for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++){
      const x=i*.58,z=j*.63
      if(v===2)post(green,x,3.16,z,.056,.81)
      p((v===0?[gold,red,green]:['#ff8fab','#c664aa',white])[j+1],x,(v?3.7:3.08)+.1*Math.cos(i),z,.31,.32,.3)
    }
  }
  if(type==='kotaGang'){
    if(v===1){
      for(const s of [-1,1])for(const j of [-1,1])b(wood,3.27*s,2.89,j*1.59,.27,5.78,.27)
      b(c,0,2.81,-1.59,6.44,5.62,.23)
      b(wood,0,.78,0,6.97,1.56,3.7)
      b(cream,0,1.61,0,7.21,.16,3.77)
      roof(5.75,7.84,5)
      sign('POS RONDA',0,5.54,2.1,5.4,1.13)
      post(gold,2.5,3.87,1.43,.26,2.04)
    }else{
      for(const s of [-1,1]){
        b(c,s*3.43,3.37,0,.89,6.74,1.21)
        for(const y of [.46,5.54,6.8])b(cream,s*3.43,y,0,1.33,.56,1.54)
        p(v?0x77ffd2:gold,s*3.43,7.42,0,.37,.5,.37)
      }
      b(c,0,6.65,0,6.4,1.3,.66)
      sign(v?'GANG 404':'RT 04  •  RW 02',0,6.65,.35,6.06,1.12,c,v?'#a7ffe6':white)
    }
  }
  if(type==='kotaJalan'){
    b(c,0,-.042,0,16,.088,14)
    for(const s of [-1,1])if(v!==2)b(cream,0,.011,6.37*s,16,.009,.123)
    if(v!==2)for(let j=-3;j<=3;j++)if(!v||Math.abs(j)>1)b(white,j*2.4,.011,0,1.31,.009,.106)
    if(v===1){
      for(let j=-6;j<=6;j++)b(white,0,.012,j*.913,4.6,.012,.433)
      for(const s of [-1,1])b(white,s*3.29,.012,3.22*s,.23,.01,5.86)
    }
    if(v===2)for(const s of [-1,1])for(const j of [-1,1])for(let k=0;k<=3;k++){
      b(gold,s*(6.17+k*.45),.012,j*5.6,.25,.013,.18)
      b(gold,s*6.17,.012,j*(5.6+k*.35),.18,.013,.19)
    }
  }
  if(type==='kotaTrotoar'){
    for(let j=0;j<16;j++){
      const x=j-7.5
      b(c,x,.008,0,.989,.057,3.98)
      b(j%2?white:steel,x,.079,1.876,1,.149,.249)
      if(v===0){
        b(gold,x,.047,-.4,.984,.025,.68)
        for(let k=-1;k<=1;k++)b('#d08e27',x,.065,-.4+k*.16,.82,.016,.05)
      }else if(v===1){
        b(dark,x,.047,1.26,.97,.024,.78)
        for(let k=0;k<4;k++)b(steel,x-.36+k*.24,.066,1.26,.123,.022,.83)
      }else if(j%3===0)b(white,x,.055,0,.13,.04,3.17).rotation.y=.34
    }
  }
  if(type==='kotaHalte'){
    for(const s of [-1,1]){
      post(steel,s*3.52,3.18,-.98,.127,6.36)
      b(c,s*3.51,3.73,0,.182,4.91,2.19)
      b(light,s*3.51,3.92,0,.192,3.09,1.86)
    }
    b(glass,0,3.48,-1.17,7.16,5.44,.14)
    b(light,-.42,4,-1.05,5.89,3.54,.09)
    b(c,0,6.47,0,7.86,.33,3.25).rotation.x=-.075
    b(c,0,6.2,1.56,7.76,.91,.23)
    sign(['HALTE  •  04','TERMINAL KOTA','OJEK 24 JAM'][v],0,6.2,1.69,7.44,.812)
    for(let j=-1;j<=1;j++){
      post(steel,j*1.71,.74,.13,.093,1.48)
      b(cream,j*1.71,1.52,.13,1.64,.172,1.09)
      b(c,j*1.71,2.26,-.47,1.64,1.3,.143)
    }
    sign(['04 → PASAR','01 → KOTA','PANGKALAN'][v],1.65,4.35,-.968,3.25,1.26,white,dark)
  }
  if(type==='kotaTiang'){
    post(c,0,v===1?5.62:6.82,0,.165,v===1?11.24:13.64)
    for(let j=0;j<4;j++)post(j%2?red:cream,0,.63+j*.55,0,.183,.55)
    if(v===1){
      beam(steel,[0,10.9,0],[0,11.4,2.39],.12)
      b(steel,0,11.38,2.83,.7,.33,1.69)
      b('#fff1a6',0,11.15,2.83,.579,.17,1.48)
    }else{
      b(steel,0,13.01,0,.24,.24,2.2)
      for(const z of [-.87,0,.87]){
        post(cream,0,13.32,z,.101,.48)
        if(v===0)for(let j=0;j<8;j++){
          const at=i=>[i*2,13.52-.93*Math.sin(Math.PI*i/8),z]
          beam(dark,at(j),at(j+1),.03)
        }
      }
      if(v===2){
        post(steel,0,8.27,.75,.62,1.82)
        for(let j=0;j<4;j++)post(light,0,7.76+j*.33,.75,.65,.095)
      }
    }
  }
  if(type==='kotaRambu'||type==='kotaLalin'){
    const signal=type==='kotaLalin'
    if(signal&&v===2){
      b(dark,0,.11,0,1.49,.22,1.49)
      for(let i=0;i<9;i++)post(i===4||i===7?white:c,0,.32+i*.212,0,.573-i*.06,.219)
    }else if(signal&&v===1){
      b(c,0,.74,0,4.65,1.48,1.12)
      b(c,0,1.71,0,4.44,.68,.72)
      for(let j=-2;j<=2;j++)b(white,j*.825,1.01,.584,.41,.8,.079).rotation.z=-.46
    }else{
      post(steel,0,2.87,0,.121,5.74)
      if(signal){
        b(dark,0,5.82,0,1.36,3.39,.91)
        for(let j=-1;j<=1;j++)disk(['#24664e','#b07d36','#ff5443'][j+1],0,5.82+j,.47,.431)
        b(c,0,7.57,0,1.74,.15,1.23)
      }else if(v===1){
        disk(c,0,5.22,0,1.11)
        disk(white,0,5.22,.09,.94)
        sign('P',0,5.22,.169,1.15,1.63,white,dark)
        b(red,0,5.22,.207,.162,2.076,.05).rotation.z=.68
      }else{
        b(c,0,5.56,0,4.23,1.95,.16)
        sign(v?'ZONA SEKOLAH|PELAN • 20':'← PASAR|KOTA  →',0,5.56,.093,4.15,1.88)
      }
    }
  }
  if(type==='kotaAngkot'||type==='kotaMobil'){
    const van=type==='kotaAngkot',cargo=v===2,high=van?4.94:3.85
    b(dark,0,.94,0,9.39,.65,4.15)
    b(c,0,1.86,0,9.73,1.86,4.28)
    const len=cargo?3.52:van?8.87:6.36,ctr=cargo?2.64:van?-.21:-.43
    b(glass,ctr,(high+2.69)/2,0,len,high-2.69,4.07)
    b(c,ctr,high,0,len+.13,.243,4.24)
    for(const s of [-1,1]){
      for(const j of [-1,1]){
        disk('#17202a',j*3.24,.897,s*2.096,.897,.53)
        disk(steel,j*3.24,.897,s*2.385,.548,.093)
        disk(cream,j*3.24,.897,s*2.45,.282,.082)
        b(dark,j*4.866,1.174,s*1.09,.25,.296,2.19)
        b(j>0?cream:red,j*4.88,2.18,s*1.52,.155,.538,.832)
      }
      const n=cargo?1:van?4:2
      for(let j=0;j<=n;j++)b(c,ctr+len*(j/n-.5),(high+2.69)/2,2.058*s,.15,high-2.69,.126)
      for(let j=0;j<n;j++)b(light,ctr+len*((j+.5)/n-.5),high-.399,2.054*s,len/n-.27,.343,.042)
      b(van?gold:steel,0,2.087,2.152*s,9.66,.183,.04)
      b(c,3.69,2.84,s*2.27,.45,.406,.51)
      b(dark,s*4.91,1.87,0,.107,.67,1.53)
      b(cream,s*4.999,1.346,0,.087,.335,1.18)
    }
    if(cargo){
      b(van?cream:steel,-1.93,van?3.76:2.49,0,5.68,van?3.42:.91,4.47)
      if(van)sign('KIRIM KILAT',-1.91,3.83,2.25,5.08,1.28,c)
      else for(let j=0;j<4;j++)b(wood,-3.77+j*1.26,3.12,0,1.16,.86,2.71)
    }else if(van){
      sign(v?'KOTA • 01':'04  PASAR',0,2.16,2.191,3.48,.791,dark,gold)
      b(cream,0,5.23,0,4.29,.315,2.27)
    }else if(v===1){
      b(gold,0,4.196,0,1.98,.59,1.013)
      sign('TAKSI',0,4.19,.517,1.93,.584,gold,dark)
    }else b(red,-3.51,3.51,0,.156,.67,4.091)
  }
  if(type==='kotaPohon'){
    const palm=v===1
    post(wood,0,palm?4.36:2.75,0,.24,palm?8.72:5.5)
    post(steel,0,.5,0,1.19,1)
    post(cream,0,.98,0,1.25,.18)
    post(wood,0,1.071,0,1.08,.095)
    if(palm){
      for(let j=0;j<11;j++){
        const a=j*2.4
        p(j%2?green:c,1.46*Math.sin(a),8.72+.55*Math.cos(j*3),1.46*Math.cos(a),.71,.21,1.85).rotation.set(j%2?.37:-.33,a,0,'YXZ')
      }
      for(let j=0;j<9;j++)post('#b78049',0,2+j*.68,0,.259,.07)
    }else{
      for(let j=0;j<8;j++){
        const a=j*2.4,x=Math.sin(a)*1.36,z=Math.cos(a)*1.36,y=5.53+j*.38
        beam(wood,[0,3.33,0],[x,y,z],.119)
        p(j%2?c:green,x,y,z,1.91,1.09,1.93)
        if(v===2)for(let k=-1;k<=1;k++)p(k===0?'#d4528f':'#ed89ad',x*1.75+.53*k,y+.45,z*1.75,.612,.666,.682)
      }
      p(c,0,8.57,0,1.72,1.32,1.72)
    }
  }
  if(type==='kotaBangku'){
    if(v===1){
      for(let i=-1;i<=1;i++){
        const x=i*1.68
        for(const s of [-1,1])post(c,x,.92,s*.73,.101,1.84)
        b(c,x,1.84,0,.21,.215,1.66)
      }
    }else if(v===2){
      b(c,0,.65,0,4.66,1.3,1.78)
      for(let j=-3;j<=3;j++)p(j%2?green:'#7daa50',j*.59,1.44,0,.623,.78,.653)
    }else{
      for(const s of [-1,1])for(const j of [-1,1])post(steel,s*1.86,.74,j*.54,.103,1.48)
      for(let i=-1;i<=1;i++)b(c,0,1.51,i*.46,4.47,.145,.42)
      for(const s of [-1,1])b(steel,s*1.86,2.12,-.57,.188,1.45,.18)
      for(let i=0;i<2;i++)b(c,0,2.13+i*.51,-.63,4.47,.44,.147)
    }
  }
  if(type==='kotaSampah'){
    if(v===0)for(let i=-1;i<=1;i++){
      post([gold,c,red][i+1],i*1.376,1,0,.636,2)
      post(steel,i*1.376,2.05,0,.689,.224)
      b(cream,i*1.376,1.37,.622,.7,.52,.04)
    }else{
      b(c,0,1.52,0,4.24,1.98,2.23)
      for(const s of [-1,1]){
        disk(dark,0,.672,s*1.166,.669,.167)
        if(v===2)b(steel,2.556,1.79,s*.92,2.4,.153,.147)
      }
      if(v===1)b(steel,0,2.61,0,4.47,.253,2.41)
      else for(let i=-1;i<=1;i++)p(dark,i*1.24,2.45,0,.81,.65,.88)
    }
  }
  if(type==='kotaIklan'){
    for(const s of [-1,1])post(steel,s*2.35,4.67,0,.124,9.34)
    b(dark,0,8.75,0,7.8,3.91,.38)
    sign(['SIRUP SARI|MANISNYA KOTA','BIOSKOP|MALAM INI  •  19.30','TERAWANG|BAYAR JIKA COCOK'][v],0,8.75,.2,7.51,3.59,c,cream)
    for(let j=-3;j<=3;j++)p(gold,j*1.14,10.72,.13,.128,.128,.128)
  }
}

const kotaDistricts={kampung:'Gang permukiman',niaga:'Jalan niaga',transit:'Koridor transit'}
function kotaSet(area='niaga',ground='warungSiang'){
  if(!Object.hasOwn(kotaDistricts,area)||!Object.hasOwn(shiftNames,ground))throw Error('Pilih kawasan dan suasana Jojo Mart.')
  const set=warungSet(ground)
  set.items=set.items.filter(o=>!['house','shop','tree','light','scooter'].includes(o.type)&&!(o.type==='pelataran'&&o.variant===1))
  const add=(type,v,x,z,yaw=0,scale=1)=>set.items.push({...sceneAsset(type,v),x,z,yaw,scale})
  const town=area==='kampung',hub=area==='transit'
  const shops=town?[['kotaHunian',0],['kotaHunian',1],['kotaGang',0],['kotaMakan',2]]:
    hub?[['kotaBengkel',1],['kotaRuko',1],['kotaRuko',0],['kotaRuko',2]]:
    [['kotaRuko',0],['kotaMakan',0],['kotaRuko',2],['kotaBengkel',0]]
  for(const [i,[type,v]] of shops.entries())add(type,v,[-20,-11.78,11.78,20][i],type==='kotaGang'?-.21:-4.15)
  for(let i=-2;i<=2;i++){
    if(town)add(i===0?'kotaRusun':'kotaHunian',(i+2)%3,i*10,-14,0,i===0?.76:1)
    else add(i%2?'kotaRusun':'kotaMenara',(i+3+(hub?1:0))%3,i*10.2,-16-Math.abs(i)*1.4,0,[.76,.9,.73,.83,.72][i+2])
  }
  for(let i=-1;i<=1;i++){
    add('kotaJalan',i===0?(town?0:1):0,i*16,12.42)
    add('kotaTrotoar',i===0?0:hub?1:2,i*16,3.42)
    add('kotaTrotoar',1,i*16,21.42,180)
  }
  add('kotaPohon',town?2:0,-16.07,2.41,0,.86)
  add('kotaPohon',1,16.09,2.51,0,.93)
  add('kotaPohon',town?0:1,22,21.3,0,.87)
  add('kotaPohon',1,-22,21.3)
  add('kotaTiang',0,-23.56,4.42)
  add('kotaTiang',0,-7.56,4.42)
  add('kotaTiang',0,8.44,4.42)
  add('kotaTiang',2,24,4.42)
  add('kotaBangku',town?0:2,-7.7,21.33,180)
  if(town){
    add('kotaGang',1,-16.75,22.14,180)
    add('kotaLapak',2,-11.37,3)
    add('kotaSampah',2,19.62,3.33)
    add('kotaMobil',2,15.94,8.48,180,.95)
    add('scooter',0,-5.86,3.13,-57,.87)
    add('kotaRambu',2,-19,4.41)
  }else{
    add('kotaHalte',hub?1:0,-11.74,21.76,180)
    add('kotaLapak',hub?0:1,11.76,3.47)
    add('kotaIklan',hub?1:2,19.71,21.9,180)
    add('kotaRambu',hub?0:1,-9.51,4.52,13,.88)
    add('kotaAngkot',hub?1:0,-14.61,8.81)
    add('kotaMobil',hub?1:0,13.48,15.89,180)
    add('kotaSampah',0,-20.68,3.34,0,.78)
    if(hub){
      add('kotaHalte',2,11.2,21.92,180)
      add('kotaLalin',0,4.26,4.87)
      add('kotaAngkot',0,17.18,8.66)
      add('kotaLalin',1,-17.8,18.39)
    }else{
      add('kotaBangku',0,-12.48,2.53)
      add('kotaTiang',1,12.55,20.73,180)
    }
  }
  return set
}
