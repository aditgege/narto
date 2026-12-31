const {chromium}=require('playwright')
const path=require('node:path'),fs=require('node:fs')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:1440,height:900}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('dialog',dialog=>dialog.accept())
  await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
  const example=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../Kota Jojo Mart.json'),'utf8'))
  const stats=await p.evaluate(data=>{
    const ex=validate(data)
    let props=0,sets=0
    for(const type of Object.keys(kotaTypes)){
      for(let v=0;v<3;v++){
        const obj=sceneAsset(type,v)
        checkScenery({items:[obj],ground:'paving'})
        const {size}=stage.sceneBounds(obj)
        if(!size.every(n=>n>0&&Number.isFinite(n)))throw Error('Empty asset '+type+' '+v)
        props++
      }
    }
    for(const ground of Object.keys(shiftNames))for(const area of Object.keys(kotaDistricts)){
      const sc=checkScenery(kotaSet(area,ground))
      if(sc.items.filter(o=>o.type==='kios').length!==1)throw Error('Missing kiosk')
      if(JSON.stringify(sc)!==JSON.stringify(kotaSet(area,ground)))throw Error('Set changed on replay')
      sets++
    }
    for(const c of ex.clips)stage.pose(c,.4,16/9)
    return {props,sets,clips:ex.clips.length}
  },example)
  assert.deepEqual(stats,{props:60,sets:9,clips:3})
  await p.click('#sceneryBtn')
  await p.click('[data-owner=kota]')
  await p.selectOption('#kotaDistrict','transit')
  await p.click('#sceneKit')
  await p.click('[data-type=kotaMobil]')
  await p.selectOption('#sceneNewVariant','2')
  await p.click('#sceneAdd')
  await p.click('#sceneApply')
  await p.reload()
  assert.deepEqual(await p.evaluate(()=>{const item=clip().scenery.items.at(-1);return [item.type,item.variant]}),['kotaMobil',2])
  await p.click('#propActionsOpen')
  await p.click('[data-prop-mode=give]')
  await p.selectOption('#propActionsObject','bottle')
  await p.selectOption('#propSource','kulkas')
  await p.check('#propWalk')
  await p.click('#propActionsInsert')
  await p.click('#sceneryBtn')
  await p.click('[data-owner=kota]')
  await p.selectOption('#kotaDistrict','kampung')
  await p.click('#sceneKit')
  await p.click('#sceneApply')
  const transfer=await p.evaluate(()=>{
    const c=validate(doc).clips[index]
    for(const t of [0,.14,.42,.61,.84,1,.51])stage.pose(c,c.duration*t,9/16)
    return [c.transfer.walk,c.scenery.items[c.transfer.source].type,c.scenery.items.some(o=>o.type==='kotaGang')]
  })
  assert.deepEqual(transfer,[true,'kulkas',true])
  assert.deepEqual(errors,[])
  console.log('PASS',stats,'editor, reload, custom city + handoff')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
