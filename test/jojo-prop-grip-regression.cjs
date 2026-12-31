// Run with Node + Playwright from the Studio or project directory.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.SCENE_BROWSER,args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:1440,height:900}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
  const stats=await p.evaluate(()=>{
    const T=THREE,V=()=>new T.Vector3(),world=stage.world
    const props=Object.keys(lookLibrary.prop).filter(k=>k!=='none')
    let count=0,contacts=0,maxGap=0,views=0
    const draw=stage.renderer.render
    stage.renderer.render=()=>{}
    const failures=[]
    for(const id of ['jaka','ubi','mbah','custom']){
      for(const prop of props)for(const propSize of [70,100,135]){
        const rig={prop,propSize}
        const input=id==='custom'?{cam:'custom',extras:[{preset:'imah',rig}]}:{cam:id,rig:{[id]:rig}}
        const c=validate([{...input,pov:'detail'}]).clips[0]
        stage.pose(c,.73,.5625)
        let hand
        world.traverseVisible(m=>{if(m.name==='Genggaman otomatis')hand=m})
        if(!hand)throw Error('Missing hand '+id+' '+prop)
        const holder=hand.parent
        holder.updateWorldMatrix(true,true)
        const grip=holder.children[0],item=grip.children.find(o=>o.visible)
        if(!item||Math.abs(grip.scale.x-propSize/100)>1e-6)throw Error('Scale mismatch '+id+prop)
        const inverse=hand.matrixWorld.clone().invert()
        const digits=hand.children.filter(o=>o.isGroup)
        if(digits.length!==4)throw Error('Missing fingers')
        count++
        // Each joint is a sphere. Check closest point on the actual prop
        // triangles, independently of the support line algorithm.
        if(!['glass','bottle','broom','phone'].includes(prop))continue
        const pads=[]
        for(const [i,d] of digits.entries()){
          const spheres=d.children.filter(m=>m.visible&&m.geometry.type==='SphereGeometry')
          for(const [k,s] of spheres.entries()){
            pads.push({i,k,r:s.scale.x,p:s.position.clone(),gap:Infinity})
          }
        }
        const tri=new T.Triangle(),nearest=V()
        item.traverseVisible(o=>{
          if(!o.isMesh)return
          const transform=inverse.clone().multiply(o.matrixWorld)
          const {index,attributes:{position}}=o.geometry
          const vertices=Array.from({length:position.count},(_,i)=>V().fromBufferAttribute(position,i).applyMatrix4(transform))
          const at=i=>vertices[index?index.getX(i):i]
          for(let j=0;j<(index?.count??position.count);j+=3){
            tri.set(at(j),at(j+1),at(j+2))
            for(const pad of pads){
              tri.closestPointToPoint(pad.p,nearest)
              pad.gap=Math.min(pad.gap,nearest.distanceTo(pad.p)-pad.r)
            }
          }
        })
        for(let i=0;i<4;i++){
          const gap=Math.min(...pads.filter(o=>o.i===i).map(o=>o.gap))
          maxGap=Math.max(maxGap,gap)
          if(gap<-.0001||gap>.012)failures.push({id,prop,propSize,i,gap})
          contacts++
        }
      }
    }
    for(const pov of manifest.pov)for(const povActor of ['jaka','guest0']){
      const c=validate([{jojo:'transaksi',pov,povActor}]).clips[0]
      for(const t of [.85,3.51,6.36,9.6,12.67]){
        stage.pose(c,t,9/16)
        if(!stage.lens.projectionMatrix.elements.every(Number.isFinite)||!stage.lens.position.toArray().every(Number.isFinite))throw Error('Bad lens')
        views++
      }
    }
    stage.pose(defaultClip(),0,1)
    world.traverseVisible(o=>{if(o.name==='Genggaman otomatis')throw Error('Hand leaked')})
    stage.renderer.render=draw
    return {count,contacts,maxGap,views,failures:failures.slice(0,6)}
  })
  console.log(JSON.stringify(stats))
  assert.deepEqual(stats.failures,[])
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
