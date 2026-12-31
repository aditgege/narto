// Run from the Studio folder or its parent with Playwright installed.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path')
const url=require('node:url').pathToFileURL(path.join(__dirname,'../index.html')).href
;(async()=>{
 const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1440,height:900}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(url)
  const root=path.join(__dirname,'..')
  const assert=require('node:assert/strict')
  p.on('dialog',d=>d.accept())
  p.setDefaultTimeout(18000)
  const check=await p.evaluate(()=>{
    // These samples read transforms only. Avoid queuing 100 GPU draws before the UI test.
    const draw=stage.renderer.render
    stage.renderer.render=()=>{}
    const sale=stage.world.getObjectByName('Jojo Mart · Kasir')
    const sample=(c,t)=>{
      stage.pose(c,t,9/16)
      stage.world.updateMatrixWorld(true)
      const thing=sale.getObjectByName('Barang · kopi'),bill=sale.getObjectByName('Uang bayar'),balance=sale.getObjectByName('Kembalian')
      return [thing.position.toArray(),bill.visible,balance.visible,bill.position.toArray(),balance.position.toArray()]
    }
    let result=0
    for(const pembeli of ['jaka','ubi']){
      const full=validate([{jojo:'transaksi',pembeli}]).clips[0]
      const clips=Object.keys(saleBeats).slice(1).map(aktivitas=>validate([{jojo:'transaksi',pembeli,aktivitas}]).clips[0])
      const point=sample(full,6.37)
      sample(full,12.98)
      if(JSON.stringify(point)!==JSON.stringify(sample(full,6.37)))throw Error('Non-reproducible seek')
      for(const clip of clips){
        const a=saleBeats[clip.sale.phase][1]
        for(const u of [0,.25,.5,.75,1]){
          const first=sample(clip,u*clip.duration)
          const second=sample(full,a+u*clip.duration)
          if(JSON.stringify(first)!==JSON.stringify(second))throw Error('Mismatch at '+a+' + '+u)
          result++
        }
      }
      if(sample(full,0)[0][0]<2||sample(full,4.6)[0][0]>=0)throw Error('Pickup and delivery')
      if(!point[1]||point[2]||sample(full,9.56)[1]||!sample(full,9.56)[2])throw Error('Bill timing')
      if(sample(full,13)[0][2]<3)throw Error('Missing item on exit')
    }
    for(const raw of [{aktivitas:'bad'},{produk:'bad'},{pembeli:'mbah'},{harga:9000,tunai:2000}]){
      let invalid=false
      try{validate([{jojo:'transaksi',...raw}])}catch{invalid=true}
      if(!invalid)throw Error('Expected invalid sale')
    }
    stage.pose(defaultClip(),0,1)
    if(sale.visible)throw Error('Props left in non-sale')
    stage.renderer.render=draw
    return result
  })
  assert.equal(check,50)
  await p.click('#saleOpen')
  await p.selectOption('#saleBuyer','ubi')
  await p.selectOption('#saleKeeper',{label:'Mbak Imah'})
  await p.selectOption('#saleProduct','ufo')
  await p.selectOption('#saleAmount','3')
  await p.fill('#saleScrub','6.38')
  assert.equal(await p.innerText('#saleChange'),'Rp5.000')
  await p.check('#saleSplit')
  await p.click('#saleAdd')
  assert.equal(await p.evaluate(()=>doc.clips.length),9)
  await p.click('#undo')
  assert.equal(await p.evaluate(()=>doc.clips.length),4)
  await p.click('#redo')
  await p.reload()
  assert.deepEqual(await p.evaluate(()=>validate(doc).clips.slice(1,6).map(c=>c.sale.phase)),['ambil','serahkan','bayar','kembali','bawa'])
  await p.evaluate(()=>seek(4))
  await p.click('#saleOpen')
  await p.click('[data-phase=bayar]')
  await p.click('#saleReplace')
  assert.deepEqual(await p.evaluate(()=>[clip().sale.phase,clip().sale.price,clip().extras[0].name,clip().cam]),['bayar',15000,'Mbak Imah','ubi'])
  assert.deepEqual(errors,[])
  console.log('PASS · checkout, cash, change, split, rewind, persistence, replace')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
