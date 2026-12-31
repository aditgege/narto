const {chromium}=require('playwright')
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:1440,height:900}}),errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  p.on('dialog',d=>d.accept())
  await p.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
  await p.waitForSelector('#moves img')
  for(const file of ['Tes aksi V7.json','Tes properti V7.json','Set kampung V6.json','Tes generator.json','Dunia 3D.json','Tes karakter.json','Mulai kosong.json']){
    const input=JSON.parse(fs.readFileSync(path.join(__dirname,'..',file),'utf8'))
    assert.ok(await p.evaluate(input=>validate(input).clips.length,input))
  }
  const counts=await p.evaluate(()=>{
    validate([{tags:'village mbah.rise',duration:1.5},{tags:'village mbah.run follow.mbah',duration:2.5,rig:{mbah:{endX:10,fx:'speed'}}}])
    for(const id of ['ubi','mbah','jaka'])checkScenery(characterSet(id,true))
    const cv=imageCanvas(220,150)
    let n=0
    for(const [id,types] of Object.entries(propSets)){
      for(const type of Object.keys(types))for(let v=0;v<3;v++){
        const o=sceneAsset(type,v)
        if(!stage.sceneBounds(o).size.every(x=>Number.isFinite(x)&&x>0))throw Error(type)
        n++
      }
      for(const [i,prop] of Object.keys(handKits[id]).entries()){
        const scenery=characterSet(id)
        scenery.items=scenery.items.map(a=>({...a,variant:i}))
        const c=validate([{cam:id,set:'customworld',scenery,rig:{[id]:{prop}}}]).clips[0]
        draw(cv,c,.71)
      }
    }
    for(const id of Object.keys(stylesPack)){
      const c=validate([{cam:'custom',extras:[{preset:id,rig:{x:1}}]}]).clips[0]
      if(c.extras[0].rig.x!==1||c.extras[0].hair!==stylesPack[id][1])throw Error(id)
      draw(cv,c,.72)
    }
    for(const fx of Object.keys(lookLibrary.fx)){
      const c=validate([{cam:'mbah',mbah:'stand',rig:{mbah:{fx,tone:'acid',enter:.2,exit:.8}}}]).clips[0]
      draw(cv,c,1.55)
    }
    for(const manpu of Object.keys(lookLibrary.manpu)){
      draw(cv,validate([{cam:'ubi',rig:{ubi:{manpu}}}]).clips[0],1.23)
    }
    for(const id of Object.keys(actors)){
      for(const motion of ['walk','run','jump','crouch']){
        const c=validate([{cam:id,[channel(id)]:motion}]).clips[0]
        for(const t of [0,.55,1.38,3])stage.pose(c,t,1)
      }
    }
    const r={fx:'beam',enter:.2,exit:.8}
    if(fxCue(r,.11).strength||fxCue(r,.88).strength||fxCue(r,.53).fire<.99)throw Error('timing')
    doc=validate([{cam:'mbah',mbah:'idle'}]);index=0;time=0;refresh()
    return [n,Object.keys(lookLibrary.manpu).length-1,Object.keys(lookLibrary.fx).length-1]
  })
  assert.deepEqual(counts,[36,28,13])
  await p.click('#preset-rise')
  await p.evaluate(()=>mutate('add'))
  assert.equal(await p.evaluate(()=>clip().rig.mbah.stance),'stand')
  await p.click('#preset-run');await p.click('#routeBtn')
  assert.equal(await p.inputValue('#routeGait'),'run')
  await p.locator('#routeMap').click({position:{x:93,y:150}})
  await p.click('#usePath')
  assert.equal(await p.evaluate(()=>clip().follow==='mbah'&&clip().rig.mbah.gait==='run'&&routeFor(clip().rig.mbah).length>.1),true)
  await p.click('#preset-sitDown')
  assert.equal(await p.evaluate(()=>routeFor(clip().rig.mbah).length),0)
  await p.click('#sceneryBtn')
  for(const id of ['ubi','jaka','mbah']){
    await p.click('[data-owner='+id+']')
    assert.equal(await p.locator('#sceneTypes button:visible').count(),4)
    await p.click('#sceneKit')
    assert.equal(await p.locator('#sceneList button').count(),4)
  }
  await p.click('#sceneShot')
  await p.waitForTimeout(280)
  await p.screenshot({path:path.join(__dirname,'set-v7.png')})
  await p.click('#sceneApply')
  await p.click('#character')
  await p.click('[data-pane=props]')
  await p.click('[data-field=prop][data-value=keris]')
  await p.click('[data-pane=powers]')
  await p.click('[data-field=fx][data-value=beam]')
  await p.click('[data-field=tone][data-value=azure]')
  await p.click('#applyLook')
  assert.equal(await p.evaluate(()=>clip().rig.mbah.prop==='keris'&&clip().rig.mbah.fx==='beam'&&clip().scenery.items[0].type==='altar'),true)
  await p.click('#generator')
  const tab=name=>p.locator('#genTabs').getByText(name,{exact:true}).click()
  await tab('Gaya')
  await p.click('[data-style=mafia]')
  assert.equal(await p.inputValue('#genName'),'Bos Mafia')
  await p.screenshot({path:path.join(__dirname,'gaya-v7.png')})
  await tab('Efek')
  await p.click('[data-fx=money]')
  await p.fill('#gen-enter','18')
  await p.selectOption('#genTarget','new')
  await p.click('#genApply')
  assert.deepEqual(await p.evaluate(()=>{let r=clip().extras[0].rig;return [r.fx,r.hat,r.enter]}),['money','fedora',.18])
  await p.reload();await p.waitForSelector('#moves img')
  assert.equal(await p.evaluate(()=>doc.clips.some(c=>c.scenery.items.some(i=>i.type==='altar'))),true)
  assert.deepEqual(errors,[])
  console.log('PASS V7 · 36 objects, 9 hand models, 12 presets, 28 symbols, 13 FX, locomotion, routes, previous projects, persistence')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
