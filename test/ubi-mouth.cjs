// Run with Playwright Chromium. No network, microphone or audio output needed.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
;(async()=>{
  const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
  try{
    const p=await browser.newPage()
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
    const root=path.resolve(__dirname,'..')
    await p.goto(pathToFileURL(path.join(root,'index.html')).href)
    await p.waitForSelector('#moves img')
    const result=await p.evaluate(()=>{
      const c={...defaultClip('talk',3),cam:'ubi',voice:{duration:2,offset:.5}}
      const buffer=new AudioBuffer({length:96000,sampleRate:48000,numberOfChannels:1})
      buffer.getChannelData(0).fill(.44,4800,36000)
      buffer.getChannelData(0).fill(.14,60000,84000)
      measureDialogue(c.voice,buffer)
      const open=t=>ubiSpeech(c,t,c.move).open
      const amplitudes=[.2,.89,1.53,1.97,2.7].map(open)
      const sheet=imageCanvas(320,320)
      const frame=(angle,t)=>{
        draw(sheet,{...c,angle,zoom:1.52,lift:.4},t)
        return sheet.toDataURL()
      }
      const first=frame(0,.89)
      for(const yaw of [-120,-90,-60,-30,30,60,90,120])frame(yaw,1.97)
      const repeatable=frame(0,.89)===first
      const ignored=ubiSpeech({...c,speaker:'mbah'},.89,'talk').open
      const cues=Array.from({length:160},(_,i)=>ubiSpeech({...c,voice:null,text:'Bima mau beli ubi.'},3*i/160,'talk'))
      const peaks=['round','spread','press','open'].map(k=>Math.max(...cues.map(v=>v[k])))
      const height=i=>stage.sceneBounds(sceneAsset('chair',i)).size[1]/3.3
      return {amplitudes,repeatable,ignored,peaks,stool:height(1),chair:height(0)}
    })
    const [a,b,gap,d,e]=result.amplitudes
    assert.equal(a+gap+e,0)
    assert.ok(b>d&&d>.05)
    assert.ok(result.peaks.every(n=>n>.8))
    assert.equal(result.ignored,0)
    assert.equal(result.repeatable,true)
    assert.ok(result.stool<.46&&result.chair>.95)
    await p.setInputFiles('#import',path.join(root,'Yang Ngikutin Ubi - Sound Design.json'))
    await p.waitForFunction(()=>doc.name==='Yang Ngikutin Ubi - Sound Design')
    const ranges=await p.evaluate(async()=>{
      const ranges=[]
      for(const c of doc.clips.filter(c=>c.speaker==='ubi'&&c.voice)){
        await prepareDialogue(c)
        const samples=Array.from({length:100},(_,i)=>ubiSpeech(c,c.duration*i/100,c.move).open)
        ranges.push([Math.min(...samples),Math.max(...samples)])
      }
      return ranges
    })
    assert.ok(ranges.length>=3&&ranges.every(([lo,hi])=>lo===0&&hi>.48))
    assert.deepEqual(errors,[])
    console.log('OK: audio level, silence, timing, voice without subtitle, speaker, vowel and lip shapes, seeking, scene scale, saved project',result,ranges)
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
