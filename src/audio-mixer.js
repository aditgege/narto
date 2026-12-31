// Native 48kHz stereo mixing, original JOJO MART design. Legacy mono export
// stays unchanged until a project explicitly uses a bus or mixer setting.
const audioMixerStandard={
 buses:{ambience:'Ambience / lingkungan',foley:'Foley / kontak',object:'Objek / interaksi',tension:'Tension / suspense',impact:'Impact / reveal',transition:'Transisi / whoosh',music:'Musik milik pengguna'},
 ducked:['ambience','tension','transition','music'],sampleRate:48000,pan:[-1,1],fadeMax:5,defaultDuck:.44,headroom:.96
};
const amClamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v));
const defaultAudioMix=()=>({buses:Object.fromEntries(Object.keys(audioMixerStandard.buses).map(k=>[k,1])),dialogueGain:1,master:1,duck:audioMixerStandard.defaultDuck});
function checkAudioMix(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).some(k=>!['buses','dialogueGain','master','duck'].includes(k)))throw Error('Pengaturan mixer tidak dikenal.');
 const out=defaultAudioMix();
 for(const k of ['dialogueGain','master','duck'])if(raw[k]!==undefined){if(!Number.isFinite(raw[k])||raw[k]<0||raw[k]>1)throw Error(k+' harus 0..1');out[k]=raw[k]}
 if(raw.buses!==undefined){if(!raw.buses||typeof raw.buses!=='object'||Array.isArray(raw.buses))throw Error('Bus mixer tidak valid.');for(const [id,g] of Object.entries(raw.buses)){if(!Object.hasOwn(out.buses,id)||!Number.isFinite(g)||g<0||g>1)throw Error('Bus mixer tidak valid: '+id);out.buses[id]=g}}
 return out;
}
function advancedMix(project){return !!project.audioMix||(project.audioFx||[]).some(v=>['bus','pan','fadeIn','fadeOut'].some(k=>v[k]!==undefined))}
function audioChannelCount(project){return advancedMix(project)?2:1}
function voiceWindows(project){let start=0,out=[];for(const c of project.clips){if(c.voice&&c.voice.offset<c.duration)out.push([start+c.voice.offset,start+Math.min(c.duration,c.voice.offset+c.voice.duration)]);start+=c.duration}return out}
function duckLevel(t,windows){
 let f=0;for(const [start,end] of windows){if(t>=start-.12&&t<=end+.24){const q=t<start?amClamp((t-(start-.12))/.12):t>end?amClamp(1-(t-end)/.24):1;f=Math.max(f,q*q*(3-2*q))}}return f;
}
function cueGainAt(v,t,mix,windows){
 const x=t-v.offset;if(x<0||x>=v.duration)return 0;
 const bus=v.bus||'foley',fadeIn=v.fadeIn||0,fadeOut=v.fadeOut||0;
 const a=fadeIn?amClamp(x/fadeIn):1,b=fadeOut?amClamp((v.duration-x)/fadeOut):1;
 const duck=audioMixerStandard.ducked.includes(bus)?1-mix.duck*duckLevel(t,windows):1;
 return v.gain*(mix.buses[bus]??1)*mix.master*a*b*duck;
}
function cueVolumeCurve(v,offset,duration,mix,windows){
 const n=Math.max(2,Math.ceil(duration*100)+1);return Float32Array.from({length:n},(_,i)=>cueGainAt(v,offset+Math.min(duration-.00001,i/(n-1)*duration),mix,windows))
}
if(typeof module!=='undefined')module.exports={audioMixerStandard,defaultAudioMix,checkAudioMix,advancedMix,audioChannelCount,voiceWindows,duckLevel,cueGainAt,cueVolumeCurve};
