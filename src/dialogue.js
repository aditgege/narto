// Absolute-time dialogue samples, independent of the preview frame rate.
// Cache by voice object. No PCM, cues or renderer state enter the saved JSON.
const speechTracks=new WeakMap()
function measureDialogue(voice,buffer){
  const rate=100, n=Math.ceil(Math.min(15,buffer.duration)*rate)
  const rms=new Float32Array(n), level=new Float32Array(n), clock=new Float32Array(n)
  const channels=Array.from({length:buffer.numberOfChannels},(_,i)=>buffer.getChannelData(i))
  const stride=buffer.sampleRate/rate
  for(let i=0;i<n;i++){
    const start=Math.floor(i*stride),end=Math.min(buffer.length,Math.floor((i+1)*stride))
    let sum=0
    for(const pcm of channels)for(let j=start;j<end;j++)sum+=pcm[j]*pcm[j]
    rms[i]=Math.sqrt(sum/(Math.max(1,end-start)*channels.length))
  }
  // Relative threshold keeps soft voices usable while closing the lips in gaps.
  const reference=Math.max(.0001,rms.slice().sort()[Math.floor(.95*n)],Math.max(...rms)*.18)
  let total=0
  for(let i=0;i<n;i++){
    let sum=0
    for(let k=-3;k<=3;k++)sum+=(rms[i+k]||0)*(4-Math.abs(k))
    const power=Math.min(1,Math.max(0,(sum/(16*reference)-.035)*1.16))
    level[i]=power**.64
    if(level[i]>.035)total+=.55+.45*level[i]
    clock[i]=total
  }
  for(let i=0;i<n;i++)clock[i]/=total||1
  // The arm follows phrases, not every vibration of the jaw. Look ahead
  // slightly for the preparation, then let the wrist settle after each stress.
  const gestures=new Float32Array(n),accents=new Float32Array(n)
  for(let i=0;i<n;i++){
    let avg=0,weight=0,beat=0,local=0
    for(let k=-24;k<=16;k++){
      const power=level[i+k]||0
      const w=Math.max(0,1-Math.abs(k)/(k<0?25:17))
      const sharp=Math.max(0,1-Math.abs(k+3)/10)
      avg+=power*w;weight+=w
      beat+=power*sharp;local+=sharp
    }
    gestures[i]=Math.min(1,Math.max(0,(avg/weight-.018)*1.91))
    accents[i]=Math.min(1,beat/local*1.35)
  }
  const result={rate,clock,level,gestures,accents}
  speechTracks.set(voice,result)
  return result
}
function prepareDialogue(c){
  const v=c?.voice
  if(!v||c.speaker==='none')return
  if(speechTracks.has(v))return speechTracks.get(v)
  const pending=(async()=>{
    try{
      const bytes=await (await fetch(v.data)).arrayBuffer()
      const ctx=new OfflineAudioContext(1,1,48000)
      return measureDialogue(v,await ctx.decodeAudioData(bytes))
    }catch{
      speechTracks.set(v,null)
      return null
    }
  })()
  speechTracks.set(v,pending)
  return pending
}
function dialogueEnvelope(v,time){
  const track=speechTracks.get(v)
  if(!track?.level)return null
  const t=Math.max(0,(time-v.offset)*track.rate-.5),i=Math.floor(t)
  const read=src=>(src[i]||0)*(1-(t-i))+(src[i+1]||0)*(t-i)
  return {volume:read(track.level),progress:read(track.clock),gesture:read(track.gestures),accent:read(track.accents)}
}
const speechPhrases=new Map()
function speechPhrase(text,pauses){
  const key=pauses+'|'+text
  if(speechPhrases.has(key))return speechPhrases.get(key)
  const cues=[]
  let length=0,seal=false
  function add(vowel,weight,closure){
    cues.push({vowel,at:length,weight,seal:closure})
    length+=weight
  }
  for(const ch of text.toLowerCase()){
    if('bmp'.includes(ch))seal=true
    if('aiueo'.includes(ch)){
      add(ch,seal?1.16:1,seal)
      seal=false
    }else if(pauses&&cues.length&&',.?!;'.includes(ch))add('-',.76,false)
  }
  if(!cues.some(k=>k.vowel!=='-'))add('a',1,false)
  const phrase={length,cues}
  if(speechPhrases.size>=64)speechPhrases.clear()
  speechPhrases.set(key,phrase)
  return phrase
}
function sampleSpeech(c,time,action,who){
  const silentDemo=action==='talk'&&!c.text.trim()&&!c.voice
  const speaking=(c.speaker===who&&(c.text.trim()||c.voice))||silentDemo
  const rest={open:0,round:0,spread:0,press:0,stress:0,speaking:0,gesture:0,accent:0,question:0}
  if(!speaking||!voiceBeat(c,time))return rest
  const audio=c.voice?dialogueEnvelope(c.voice,time):null
  const duration=c.voice?.duration??c.duration*.88
  const sec=time-(c.voice?.offset??c.duration*.05)
  const fade=Math.max(0,Math.min(1,sec/.065,(duration-sec)/.09))
  const phrase=speechPhrase(c.text.trim()||'a pu i e ma o bi a',!audio)
  const u=audio?audio.progress:sec/duration
  const position=c.text.trim()?Math.min(.999999,u)*phrase.length:(sec*4.6*c.speed)%phrase.length
  const idx=phrase.cues.findIndex(k=>position<k.at+k.weight)
  const cue=phrase.cues[Math.max(0,idx)]
  const f=Math.min(1,Math.max(0,(position-cue.at)/cue.weight))
  const smooth=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x))
  const blend=smooth((f-.68)/.32)
  const next=phrase.cues[idx+1]||(c.text.trim()?cue:phrase.cues[0])
  const mix=fn=>fn(cue)*(1-blend)+fn(next)*blend
  const squeeze=cue.seal?1-smooth((f-.11)/.26):0
  const press=Math.max(squeeze,next.seal?blend:0)
  const pulse=smooth(f/.39)*(1-smooth((f-.49)/.51))
  const strength=(audio?audio.volume**.78:1)*fade
  const articulation=audio ? .66+.34*pulse : .13+.87*pulse
  const aperture=mix(k=>({a:1,i:.49,u:.67,e:.72,o:.92,'-':0})[k.vowel])
  const open=aperture*strength*articulation*(1-press)
  const active=Math.min(1,strength*3.25)
  const phraseFade=smooth(sec/.24)*smooth((duration-sec)/.27)
  const emphasis=c.text.trim().endsWith('!')?1.18:1
  const voiced=mix(k=>k.vowel==='-'?0:1)
  const gesture=phraseFade*(audio?audio.gesture:voiced*(.76+.18*Math.sin(sec*5.4)))
  const accent=phraseFade*emphasis*(audio?audio.accent:voiced*(.46+.28*Math.cos(position*2.6-.9)+.23*pulse))
  const question=c.text.trim().endsWith('?')?smooth((u-.56)/.31)*gesture:0
  return {open,speaking:fade,gesture,accent,question,round:active*mix(k=>k.vowel==='u'?1:k.vowel==='o'?.87:0)*(1-press),
    spread:active*mix(k=>'ie'.includes(k.vowel)?1:0),press:press*fade,
    stress:strength*(.25+.75*pulse)*aperture}
}


// Use one face-space mask across the overlapping cheek, jaw and chin meshes.
// The visible surface carries the lips from every camera angle, even on a turn.
function buildHumanMouth(T,surfaces,elder=false){
  const speech=new T.Vector4(),mood=new T.Vector4()
  const layers=surfaces.map(mesh=>{
    const base=mesh.material
    const mat=mesh.material=base.clone()
    mat.customProgramCacheKey=()=> 'human-mouth-v1'
    mat.onBeforeCompile=shader=>{
      shader.uniforms.speechPose={value:speech}
      shader.uniforms.faceMood={value:mood}
      shader.uniforms.faceOffset={value:mesh.position}
      shader.uniforms.faceScale={value:mesh.scale}
      const common='varying vec3 facePoint;\nuniform vec4 speechPose;\nuniform vec4 faceMood;\n'
      shader.vertexShader=common+'uniform vec3 faceOffset;\nuniform vec3 faceScale;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        facePoint=position*faceScale+faceOffset;
        float chin=smoothstep(.29,.99,-facePoint.y)*smoothstep(-.36,.47,facePoint.z);
        transformed.y-=chin*speechPose.x*.077/faceScale.y;
        transformed.z+=chin*(speechPose.y*.046-.019*speechPose.x)/faceScale.z;
      `)
      shader.fragmentShader=common+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        float jaw=speechPose.x, roundness=speechPose.y, spread=speechPose.z, press=speechPose.w;
        float age=faceMood.x, smile=faceMood.y, tilt=faceMood.z, speaking=faceMood.w;
        float halfWidth=mix(.163,.255,age)+.086*speaking+.107*spread+.068*jaw+.095*max(smile,0.)-.07*press;
        halfWidth=mix(halfWidth,.102+.058*jaw,roundness);
        float x=(facePoint.x-.023*tilt)/halfWidth;
        float arc=max(0.,1.-x*x);
        float curve=mix(pow(arc,.74),sqrt(arc),roundness);
        float off=mix(-.59,-.799,age);
        float bend=smile*mix(.074,.092,age)*(1.-roundness);
        float center=off+.053*jaw+.016*spread-.012*tilt;
        float crest=center+bend*(.5-arc)+.049*tilt*clamp(x,-1.,1.)-.139*jaw*roundness*(1.-curve);
        float gap=(.012*(1.-press)+(.279+.048*age)*jaw+.029*spread)*curve;
        float y=crest-facePoint.y;
        float aa=clamp(.55*fwidth(y),.002,.026);
        float dist=length(vec2(max(0.,abs(x)-1.)*halfWidth,max(0.,max(-y,y-gap))));
        float edge=.017+.01*arc+.004*age;
        float mask=(1.-smoothstep(edge-aa,edge+aa,dist))*smoothstep(.41,.57,facePoint.z);
        vec3 lip=vec3(.106,.025,.018);
        vec3 inside=mix(vec3(.044,.004,.009),vec3(.216,.023,.033),smoothstep(.01,.31,y));
        float tongue=length(vec2((x+.04)/.71,(gap-y+.016)/.115));
        inside=mix(inside,vec3(.94,.146,.125),(1.-smoothstep(.91,1.09,tongue))*smoothstep(.11,.225,gap));
        float enamel=(1.-smoothstep(.05-aa,.05+aa,y))*smoothstep(.087,.158,gap)*(1.-roundness);
        float notch=1.-smoothstep(.054,.105,abs(x+.13));
        inside=mix(inside,vec3(1.13,1.,.81),enamel*(1.-age*notch));
        float border=smoothstep(-aa,aa,min(y,gap-y))*smoothstep(.011,.048,gap);
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(lip,inside,border),mask);
      `)
    }
    return {mat,base}
  })
  const update=(cue,smile,tilt,restOpen=0,restRound=0)=>{
    for(const {mat,base} of layers)mat.color.copy(base.color)
    const idle=1-cue.speaking
    speech.set(Math.min(1,cue.open+idle*restOpen),Math.min(1,cue.round+idle*restRound),cue.spread,cue.press)
    mood.set(elder?1:0,smile,tilt,cue.speaking)
  }
  update.syncColors=()=>{for(const {mat,base} of layers)mat.color.copy(base.color)};
  return update
}
