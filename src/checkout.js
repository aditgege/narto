// Checkout clips use a shared clock, in seconds, including the standalone actions.
const saleBeats={
  semua:['Transaksi lengkap',0,13],
  ambil:['Ambil & pindai',0,2.5],
  serahkan:['Serahkan barang',2.5,5],
  bayar:['Bayar tunai',5,8],
  kembali:['Beri kembalian',8,11],
  bawa:['Bawa belanjaan',11,13]
}
const saleGoods={
  kopi:['Kopi',0,0xbe3924],mi:['Mi instan',1,0xe99e29],teh:['Teh',2,0x139969],
  susu:['Susu',5,0x905538],ufo:['Camilan UFO',4,0x8c59c6]
}
const saleAmounts=[[8000,10000],[3000,5000],[5000,10000],[15000,20000],[40000,50000],[80000,100000]]
const formatCash=n=>n.toLocaleString('id-ID')
function checkSale(raw){
  if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).some(k=>!['phase','product','price','paid'].includes(k)))throw Error('Periksa data transaksi.')
  const {phase='semua',product='kopi'}=raw
  if(typeof phase!=='string'||!Object.hasOwn(saleBeats,phase)||typeof product!=='string'||!Object.hasOwn(saleGoods,product))throw Error('Aksi atau barang tidak dikenal.')
  const {price=8000,paid=10000}=raw
  if(!saleAmounts.some(([a,b])=>a===price&&b===paid))throw Error('Pilih pasangan harga dan pembayaran yang tersedia di Aktivitas kasir.')
  return {phase,product,price,paid}
}
function saleClip(phase='semua',product='kopi',buyer='jaka',keeper='mat',ground='warungMalam',price,paid){
  const sale=checkSale({phase,product,price,paid})
  if(!['jaka','ubi'].includes(buyer)||!Object.hasOwn(shiftNames,ground))throw Error('Pilih pembeli dan suasana Jojo Mart.')
  if(typeof keeper==='string'&&!Object.hasOwn(stylesPack,keeper))throw Error('Penjaga tidak dikenal.')
  const clerk=typeof keeper==='string'?stylePreset(keeper):checkExtras([keeper])[0]
  clerk.action='idle'
  clerk.rig={...Object.fromEntries(Object.entries(clerk.rig).filter(([k])=>actorKeys.includes(k)||k==='eyes')),x:.57,z:-1.35,yaw:-18}
  const scenery=warungSet(ground)
  scenery.items=scenery.items.filter(o=>!['stoples','renceng','penunggu','censer','mat'].includes(o.type))
  const desk=scenery.items.find(o=>o.type==='etalase')
  desk.x=0;desk.z=0
  const customer=buyer==='ubi'?{x:-1.61,z:1.68,yaw:95}:{x:-1.39,z:1.47,yaw:110}
  const [,a,b]=saleBeats[phase]
  return {cam:buyer,extras:[clerk],set:'customworld',scenery,sale,rig:{[buyer]:customer},speaker:'guest0',angle:12,pitch:13,duration:b-a}
}
function saleTime(sale,p){
  const [,a,b]=saleBeats[sale.phase]
  // Quantize at sub-frame precision so a cut on a contact cue selects the same side.
  return Math.round((a+(b-a)*Math.max(0,Math.min(1,p)))*1e9)/1e9
}
function buildCheckout({world,T,group,mesh,ball,V,tube}){
  const root=group(world)
  root.name='Jojo Mart · Kasir'
  const boxGeo=new T.BoxGeometry(1,1,1),flat=new T.PlaneGeometry(1,1)
  const ink=0x252135,cream=0xffebbf,teal=0x137262,red=0xe53b3a
  function box(parent,col,x,y,z,w,h,d){
    const o=mesh(parent,boxGeo,col,x,y,z);o.scale.set(w,h,d);return o
  }
  function print(parent,map,x,y,z,w,h){
    const face=mesh(parent,flat,new T.MeshBasicMaterial({map}),x,y,z)
    face.scale.set(w,h,1);return face
  }
  function label(text,color,bg){
    const cv=document.createElement('canvas');cv.width=320;cv.height=112
    const ctx=cv.getContext('2d')
    ctx.fillStyle=bg;ctx.fillRect(0,0,320,112)
    ctx.font='bold 76px Arial';ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.fillStyle=color;ctx.fillText(text,160,59,305)
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
    return map
  }
  function pack(parent,k,col){
    const item=group(parent)
    box(item,col,0,0,0,.654,.865,.366)
    const art=shopMap(T,'pack'+k)
    print(item,art,0,0,.189,.642,.849)
    print(item,art,0,0,-.185,.642,.849).rotation.y=Math.PI
    for(const s of [-1,1])box(item,cream,0,.404*s,0,.682,.055,.387)
    return item
  }
  // A low, open-sided pickup bay beside the cashier. The front item itself moves.
  box(root,ink,.69,.244,-1.53,2.47,.49,1.532)
  const shelf=group(root,2.57,0,-2.31)
  shelf.rotation.y=-.26
  for(const x of [-.84,.84])box(shelf,ink,x,2.39,-.54,.105,4.78,.104)
  for(const y of [.28,1.49,2.7,3.97]){
    box(shelf,teal,0,y,0,1.83,.122,1.183)
    box(shelf,cream,0,y,.594,1.85,.067,.035)
    for(const x of [-.391,.391]){
      if(y===2.7)continue
      const [,k,col]=Object.values(saleGoods)[(Math.floor(y*4)+(x>0?1:0))%5]
      const spare=pack(shelf,k,col)
      spare.position.set(x,y+.493,.116)
    }
  }
  const active={}
  for(const [id,[,k,col]] of Object.entries(saleGoods)){
    active[id]=pack(root,k,col);active[id].name='Barang · '+id
  }
  const stock=shelf.localToWorld(V(-.288,3.197,.178))
  const register=group(root,1.948,2.39,-.148)
  box(register,ink,0,.144,0,1.343,.288,1.147)
  box(register,teal,0,.327,0,1.36,.116,1.158)
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)box(register,i===2?red:cream,-.342+.343*i,.418,-.429+j*.19,.277,.075,.156)
  box(register,ink,0,.596,.324,1.421,.573,.22)
  const screens=new Map()
  function display(value){
    if(!screens.has(value))screens.set(value,label(typeof value==='string'?value:formatCash(value),'#bdfa80','#192433'))
    return screens.get(value)
  }
  const lcd=print(register,display('KASIR'),0,.605,.443,1.238,.417)
  const drawer=group(register)
  box(drawer,ink,0,.135,-.201,1.24,.227,.778)
  for(const x of [-.288,.288])box(drawer,x<0?0x32a675:0xffb43a,x,.254,-.329,.503,.027,.457)
  const laser=mesh(root,boxGeo,new T.MeshBasicMaterial({color:0x5fffe7}),.524,2.446,.168)
  laser.scale.set(.906,.056,.156)
  function note(base,trim,fg){
    const g=group(root)
    box(g,base,0,0,0,1.12,.529,.036)
    const face=print(g,null,0,0,.021,.906,.418)
    const rear=print(g,null,0,0,-.02,.906,.418)
    rear.rotation.y=Math.PI
    const maps=new Map()
    g.setAmount=amount=>{
      if(!maps.has(amount))maps.set(amount,label(formatCash(amount),fg,trim))
      face.material.map=rear.material.map=maps.get(amount)
    }
    return g
  }
  const cash=note('#236248','#88f0aa','#134f31')
  const change=note('#c17722','#ffe97a','#a0451d')
  cash.name='Uang bayar';change.name='Kembalian'
  const hands=buildCheckoutHands({T,V,root,group,mesh,ball,tube})
  return function update(c,p,clerk,jaka,alien){
    root.visible=!!(c.sale&&clerk&&['ubi','jaka'].includes(c.cam)&&c.set==='customworld')
    if(!root.visible)return
    const t=saleTime(c.sale,p),ubi=c.cam==='ubi'
    const smooth=(a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
    const window=(a,b,c,d)=>smooth(a,b)*(1-smooth(c,d))
    const path=(...keys)=>{
      let pt=keys[0][1].clone()
      for(let i=1;i<keys.length;i++){
        const [at,pos,lift=0]=keys[i],f=smooth(keys[i-1][0],at)
        pt.lerp(pos,f);pt.y+=4*f*(1-f)*lift
        if(t<=at)break
      }
      return pt
    }
    const turn=window(.04,.7,1.06,2.12),offer=window(2.55,3.37,3.73,4.52)
    const till=window(6.41,7.31,8.59,9.26)
    const receive=window(5.67,6.24,6.55,7.02),refund=window(8.59,9.43,9.74,10.23)
    const watch=window(2.71,3.52,4.2,4.96)+window(5.12,5.74,6.42,7.03)+window(8.73,9.37,10,10.46)
    const nod=window(10.32,10.61,10.66,11)
    clerk.torso.rotation.y+=.949*turn+.51*till-.328*offer-.37*refund
    clerk.torso.position.x+=.211*turn+.132*till-.141*(offer+receive+refund)
    clerk.face.rotation.y+=.408*window(0,.35,1.11,1.79)+.38*window(6.28,6.89,8.56,9.13)-.24
    clerk.face.rotation.x+=.067+.225*(till+watch)+.272*nod
    if(ubi){
      alien.H.rotation.y-=.419-.131*turn
      alien.H.rotation.x+=.11*watch+.23*nod
    }else{
      jaka.face.rotation.y-=.172-.18*turn
      jaka.face.rotation.x+=.133+.18*watch+.226*nod
      jaka.torso.rotation.y-=.117*watch
    }
    const item=active[c.sale.product]
    for(const obj of Object.values(active))obj.visible=obj===item
    const desk=V(-.74,2.83,-.047)
    const exchange=V(.019,3.106,.274)
    const buyerPocket=V(-.4,1.71,2.46)
    const carrier=ubi?alien.U:jaka.K
    // Keep the wrist between the shoulder and the product throughout the turn.
    const stride=smooth(12.19,12.5)*(1-smooth(12.82,13))
    const end=carrier.localToWorld(V(1.12,(ubi?1.63:1.99)+.036*stride*Math.cos(t*11),1.08+.057*stride*Math.sin(t*11)))
    item.position.copy(path([0,stock],[.86,stock],[1.29,V(2.12,3.43,-1.224),.07],[1.6,V(1.44,3.37,-.902),.065],
      [2.08,V(.526,2.949,.036),.15],[2.37,V(.526,2.949,.244)],[2.63,V(.511,3.084,.247)],
      [3.39,exchange,.173],[3.79,exchange],[4.49,desk,.129],[11.44,desk],
      [11.925,V(-.356,3.028,1.014),.147],[12.51,end,.046]))
    item.rotation.y=.91-.82*smooth(.91,2.05)+.32*smooth(2.39,3.3)-.51*smooth(3.79,4.48)+smooth(11.84,12.44)*(carrier.rotation.y-1.14)
    item.rotation.z=.122*window(1.16,1.58,1.6,2.11)-.091*window(2.55,3.37,3.79,4.48)+.181*window(11.46,12,12.2,12.87)
    const payAt=V(.237,3.054,.693),inTill=V(1.89,2.815,-.961)
    const bill=path([5.21,buyerPocket],[5.61,V(-.38,2.972,1.42),.126],[6.23,payAt,.144],[6.62,payAt],
      [7.09,V(.95,3.21,-.508),.069],[7.56,inTill])
    cash.position.copy(bill);cash.visible=t>=5.17&&t<7.68
    cash.rotation.set(1.53*smooth(7.02,7.56),.39*(1-smooth(6.67,7.56)),(-.23+.34*smooth(5.26,6.23))*(1-smooth(6.67,7.56)))
    change.position.copy(path([8.35,inTill],[8.89,V(1.13,3.35,-.291),.101],[9.44,payAt,.073],[9.85,payAt],
      [10.23,V(-.38,2.892,1.42),.053],[10.884,buyerPocket]))
    change.visible=t>=8.25&&t<10.96
    change.rotation.set(1.53*(1-smooth(8.35,8.88)),.39*smooth(8.35,9.1),.11*smooth(8.35,9.1)-.34*smooth(9.85,10.61))
    const {price,paid}=c.sale
    cash.setAmount(paid)
    change.setAmount(paid-price)
    lcd.material.map=display(t<2.16?'KASIR':t<6.47?price:t<8.38?paid:t<9.9?paid-price:'LUNAS')
    drawer.position.z=-.54*window(6.72,7.18,8.69,9.11)
    laser.visible=t>1.93&&t<2.48
    laser.position.y=2.56+.733*smooth(1.98,2.435)
    laser.position.z=item.position.z+.237
    return hands(t,smooth,clerk,ubi?alien:jaka,ubi,item,cash,change)
  }
}
