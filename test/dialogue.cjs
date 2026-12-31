// Validate future dialogue with an isolated test signal, without opening any saved script.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
;(async()=>{
  const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
  try{
    const p=await browser.newPage({viewport:{width:1440,height:900}})
    const errors=[]
    p.on('pageerror',err=>errors.push(err.message))
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    await p.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
    await p.waitForSelector('#moves img')
    for(const id of ['mbah','jaka']){
      await p.click('[data-actor='+id+']')
      await p.click('#preset-talk')
      assert.equal(await p.evaluate(()=>clip().speaker),id)
      const result=await p.evaluate(async id=>{
        const test=validate([{tags:id+'.talk',duration:3}]).clips[0]
        const cv=imageCanvas(320,320)
        const buffer=new AudioBuffer({length:96000,sampleRate:48000,numberOfChannels:1})
        buffer.getChannelData(0).fill(.52,2400,32000)
        buffer.getChannelData(0).fill(.13,57600,84000)
        test.voice={duration:2,offset:.3}
        measureDialogue(test.voice,buffer)
        const cue=t=>sampleSpeech(test,t,'talk',id)
        const signal=[.1,.66,1.22,1.74,2.6].map(t=>cue(t).gesture)
        const frame=t=>{draw(cv,test,t);return cv.toDataURL()}
        const shot=frame(.68)
        const root=stage.roots[id]
        const matrices=()=>{const a=[];root.traverse(obj=>{if(obj.isGroup)a.push(obj.matrixWorld.toArray())});return JSON.stringify(a)}
        const pose=matrices()
        test.speaker='none'
        const muted=frame(.68)
        const changed=pose!==matrices()
        test.speaker=id
        frame(1.97)
        const restored=shot===frame(.68)
        const override=validate([{tags:id+'.talk',speaker:'none',text:'...'}]).clips[0].speaker
        test.rig[id]={hand:'peace',prop:'phone',eyes:'round'}
        if(id==='jaka')Object.assign(test.rig[id],{x:-2,endX:2})
        for(const angle of [-65,0,65]){
          test.angle=angle
          frame(.71)
          frame(1.86)
        }
        const mix=validate([{cam:'pair',speaker:id,text:'A, i, u?',extras:[{name:'Tes'}]}]).clips[0]
        draw(cv,mix,1.9)
        const q=sampleSpeech(mix,2.04,'idle',id)
        return {speaker:test.speaker,signal,changed,restored,visible:muted!==shot,override,question:q.question}
      },id)
      console.log(id,result)
      assert.equal(result.speaker,id)
      assert.equal(result.override,'none')
      assert.ok(result.changed&&result.visible&&result.restored)
      const [pre,strong,pause,soft,end]=result.signal
      assert.ok(strong>soft&&soft>0&&pre+pause+end===0)
      assert.ok(result.question>0)
    }
    assert.deepEqual(errors,[])
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

