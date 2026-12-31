// Run from the Studio folder or its parent with Playwright installed.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path')
const url=require('node:url').pathToFileURL(path.join(__dirname,'../index.html')).href
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.SCENE_BROWSER,args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1440,height:900}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(url)
  const root=path.join(__dirname,'..')
  const assert=require('node:assert/strict')
  p.on('dialog',d=>d.accept())
  p.setDefaultTimeout(18000)
  const files=fs.readdirSync(root).filter(f=>f.endsWith('.json')&&!f.includes('manifest'))
  for(const file of files){
   const data=JSON.parse(fs.readFileSync(path.join(root,file),'utf8'))
   if(!Array.isArray(data)&&!data.clips)continue
   const loaded=await p.evaluate(d=>{try{return validate(d).clips.length}catch(e){return e.message}},data)
   assert.equal(typeof loaded,'number',file+' · '+loaded)
  }
  assert.equal(await p.evaluate(()=>doc.name),'Jojo Mart')
  const before=await p.evaluate(()=>{
   const raw=JSON.stringify(example())
   localStorage.setItem('klenik404.3',raw)
   localStorage.setItem('klenik404.designs.1',JSON.stringify([{...stylePreset('mafia'),name:'Pak Asli'}]))
   return raw
  })
  await p.click('#shopOpen')
  await p.selectOption('#shopShift','warungGaib')
  await p.click('[data-shot=kasir]')
  await p.selectOption('#shopKeeper',{label:'Pak Asli'})
  await p.click('#shopInsert')
  assert.deepEqual(await p.evaluate(()=>[clip().extras[0].name,clip().scenery.ground,doc.clips.length]),['Pak Asli','warungGaib',5])
  await p.selectOption('#extraList select','talk')
  assert.equal(await p.evaluate(()=>clip().speaker),'guest0')
  await p.reload()
  assert.equal(await p.evaluate(()=>doc.clips[1].extras[0].action),'talk')
  await p.click('#newProject')
  await p.click('#shopOld')
  assert.equal(await p.evaluate(()=>doc.name),'Uji dunia 3D')
  await p.click('#undo')
  assert.equal(await p.evaluate(()=>doc.name),'Jojo Mart')
  await p.click('#sceneryBtn')
  await p.click('[data-owner=warung]')
  await p.click('#sceneKit')
  await p.click('#sceneApply')
  assert.equal(await p.evaluate(()=>clip().scenery.items[0].type),'kios')
  const count=await p.evaluate(()=>{
   let n=0
   const cv=imageCanvas(180,320)
   for(const [jojo] of Object.entries(shopShots))for(const suasana of Object.keys(shiftNames)){
    const c=validate([{jojo,suasana}]).clips[0]
    draw(cv,c,2)
    n++
   }
   for(const type of Object.keys(warungTypes))for(let i=0;i<3;i++)if(!stage.sceneBounds(sceneAsset(type,i)).size.every(v=>v>0&&Number.isFinite(v)))throw Error(type)
   return n
  })
  assert.equal(count,await p.evaluate(()=>Object.keys(shopShots).length*Object.keys(shiftNames).length))
  assert.equal(await p.evaluate(()=>localStorage.getItem('klenik404.3')),before)
  assert.deepEqual(errors,[])
  console.log('PASS Jojo Mart · all shots, old draft, user design, persistence, edits, 30 variants')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
