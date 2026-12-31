// Facial acting is independent of body actions and dialogue visemes.
// Presets describe muscles, not animation overrides. They are sampled by absolute clip time.
const faceEmotions={
 auto:'Otomatis (aksi lama)',neutral:'Netral',fear:'Takut / cemas',shock:'Kaget',serious:'Serius / fokus',
 smug:'Licik / puas',skeptical:'Skeptis',joy:'Senang',sad:'Sedih',angry:'Marah',confused:'Bingung',relieved:'Lega / terharu',devastated:'Hancur / kecewa'
}
const faceValues={
 // smile, jaw, round, lid angle, eye aperture, pupil, inner brow, outer brow, asymmetry, pitch, tilt, tremor
 neutral:[0,.008,0,-.26,1.0,1,0,0,0,0,0,0],
 fear:[-.82,.28,.21,-.93,1.30,.72,.23,.095,0,-.09,.025,.055],
 shock:[-.12,.69,.88,-1.12,1.36,.68,.21,.21,0,-.15,0,0],
 serious:[-.38,.012,0,.29,.85,.91,-.13,.04,0,.09,0,0],
 smug:[.87,.02,0,.28,.79,.98,-.02,.02,.11,.025,.10,0],
 skeptical:[-.21,.005,0,.14,.93,.96,.03,-.01,.18,.035,-.09,0],
 joy:[1,.13,.05,-.17,.78,1,.07,.10,0,-.07,.055,0],
 sad:[-1,.032,.10,-.05,.87,.90,.18,-.045,0,.16,-.025,0],
 angry:[-.88,.13,.03,.30,.97,.88,-.20,.11,0,.09,0,.025],
 confused:[-.30,.075,.31,-.38,1.04,.94,.10,.055,.16,.015,.13,0],
 relieved:[.82,.045,.05,-.03,.76,.96,.20,-.02,0,.035,-.07,.016],
 devastated:[-.96,.055,.10,-.12,.73,.87,.24,-.10,0,.20,.075,.026]
}
function sampleFace(rig,p){
 if(!rig.emotion||rig.emotion==='auto')return null
 const n=faceValues.neutral,target=faceValues[rig.emotion]||n
 const transition=Boolean(rig.emotionFrom&&rig.emotionFrom!=='auto')||rig.emotionStart!==undefined||rig.emotionEnd!==undefined
 const from=faceValues[rig.emotionFrom]||n
 let u=transition?Math.max(0,Math.min(1,(p-(rig.emotionStart??0))/((rig.emotionEnd??.35)-(rig.emotionStart??0)))):1
 u=u*u*(3-2*u)
 const weight=rig.emotionStrength??1
 const v=target.map((a,i)=>n[i]+(from[i]+(a-from[i])*u-n[i])*weight)
 const [smile,open,round,lid,eye,pupil,inner,outer,asym,pitch,tilt,tremor]=v
 return {smile,open,round,lid,eye,pupil,inner,outer,asym,pitch,tilt,tremor}
}
