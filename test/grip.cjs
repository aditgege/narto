// Run from the Studio folder or its parent with Playwright installed.
const {chromium}=require('playwright'),path=require('node:path')
const url=require('node:url').pathToFileURL(path.join(__dirname,'../index.html')).href
;(async()=>{
 const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1440,height:900}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(url)
  const assert=require('node:assert/strict')
  p.on('dialog',d=>d.accept())
  p.setDefaultTimeout(18000)
  const result=await p.evaluate(()=>{
  const root=stage.world.getObjectByName('Jojo Mart · Kasir')
  const hands=root.children.filter(o=>o.name.includes(' · ')&&!o.name.startsWith('Barang'))
  const V=THREE.Vector3,v=new V(),m=new THREE.Matrix4(),prev=new Map()
  const errors={},jumps={},fps=60
  let checked=0
  if(hands.length!==4)throw Error('Missing checkout hands')
  function record(table,key,d,t){
    const e=table[key]??=[0,0,t,t]
    if(d>e[0]){e[0]=+d.toFixed(5);e[1]=t}
    e[3]=t
  }
  const render=stage.renderer.render
  stage.renderer.render=()=>{}
  for(const pembeli of ['jaka','ubi']){
    const keeper=pembeli==='jaka'?'mat':'imah'
    const product=pembeli==='jaka'?'kopi':'ufo'
    const c=validate([{jojo:'transaksi',pembeli,penjaga:keeper,produk:product}]).clips[0]
    prev.clear()
    for(let i=0;i<=13*fps;i++){
      const t=i/fps,time=+t.toFixed(3)
      stage.pose(c,t,9/16)
      root.updateMatrixWorld(true)
      const props=['Barang · '+product,'Uang bayar','Kembalian'].map(n=>root.getObjectByName(n))
      // Hand, prop, first and last fully supported instant, including double holds.
      const expected=[[0,0,.82,3.59],[3,0,3.45,4.51],[2,1,5.2,6.44],[0,1,6.31,7.58],
        [0,2,8.34,9.65],[2,2,9.53,10.91],[3,0,11.41,13]]
      const held=new Set()
      for(const [k,h] of hands.entries()){
        const key=pembeli+k
        for(const [j,o] of h.children.entries()){
          if(!o.isMesh||o.geometry.type==='CylinderGeometry')continue
          v.setFromMatrixPosition(o.matrixWorld)
          if(prev.has(o)){
            const d=prev.get(o).distanceTo(v)
            if(d>9/fps)record(jumps,key+' '+Math.floor(t),d,time)
          }
          prev.set(o,v.clone())
        }
        for(const [n,obj] of props.entries()){
          if(!obj.visible||obj.position.distanceTo(h.position)>1.35)continue
          const x=n?.56:.327,y=n?.2645:.4325,z=n?.02:.185,f=n?.021:.189
          m.copy(obj.matrixWorld).invert().multiply(h.matrixWorld)
          // Compare capsule samples with the package, its two seals, or the note.
          const pads=[]
          for(const [j,o] of h.children.entries()){
            const link=o.geometry.type==='CylinderGeometry'
            const r=o.scale.x
            const count=link?12:1
            let gap=Infinity
            for(let idx=0;idx<count;idx++){
              if(link)v.set(0,(idx/count-.5)*o.scale.y,0).applyQuaternion(o.quaternion).add(o.position)
              else v.copy(o.position)
              v.applyMatrix4(m)
              const dx=Math.abs(v.x),dy=Math.abs(v.y),dz=Math.abs(v.z)
              let g=Math.hypot(Math.max(dx-x,0),Math.max(dy-y,0),Math.max(-v.z-z,v.z-f,0))-r
              if(!n)g=Math.min(g,Math.hypot(Math.max(dx-.341,0),Math.max(Math.abs(dy-.404)-.0275,0),Math.max(dz-.1935,0))-r)
              if(j<2){
                const e=m.elements,extent=a=>Math.hypot(e[a]*r,e[a+4]*o.scale.y,e[a+8]*o.scale.z)
                g=Math.max(dx-x-extent(0),dy-y-extent(1),Math.max(-v.z-z,v.z-f)-extent(2))
              }
              gap=Math.min(g,gap)
            }
            if(gap<-.00001)record(errors,key+' '+n+' '+(j<2?'palm':j>=23?'thumb':'finger'),-gap,time)
            if(o.name&&Math.abs(gap)<.001)pads.push(Math.sign(v.z))
          }
          const tube=root.children[root.children.indexOf(h)+1].geometry.attributes.position
          m.copy(obj.matrixWorld).invert()
          for(let j=0;j<tube.count;j++){
            v.fromBufferAttribute(tube,j).applyMatrix4(m)
            const depth=Math.min(x-Math.abs(v.x),y-Math.abs(v.y),v.z+z,f-v.z)
            if(depth>0)record(errors,key+' '+n+' sleeve',depth,time)
          }
          if(pads.length===4&&pads.slice(0,3).every(side=>side===-pads[3]))held.add(k+' '+n)
        }
      }
      for(const [hand,prop,from,to] of expected){
        if(t<from||t>to)continue
        if(!held.has(hand+' '+prop))throw Error('Lost grip '+pembeli+' '+hand+' '+prop+' at '+t)
        checked++
      }
    }
  }
  stage.renderer.render=render
  return {errors,jumps,checked,frames:2*(13*fps+1)}
})
  assert.deepEqual(errors,[])
  assert.deepEqual(result.errors,{})
  assert.deepEqual(result.jumps,{})
  console.log('PASS ·',result.frames,'poses,',result.checked,'opposed grips')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
