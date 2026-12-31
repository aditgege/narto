// JOJO MART Cinema & Acting V3 — original lightweight animation design.
// No external skill code, dependencies, or downloaded assets.
const cinemaLooks={
 classic:{label:'Original',hemi:1,key:1,rim:1,fill:1,vignette:0},
 warm:{label:'Warung hangat',hemi:1.02,key:1.12,rim:.92,fill:1.12,keyColor:0xffdfab,rimColor:0xffc984,fillColor:0xd6e8fa,vignette:.10},
 suspense:{label:'Malam misterius',hemi:.72,key:.90,rim:1.28,fill:.78,keyColor:0xffd6a3,rimColor:0x81aadb,fillColor:0x98b7d8,fog:0x24394b,fogDensity:.010,vignette:.27},
 cosmic:{label:'Cahaya dimensi',hemi:.85,key:1.05,rim:1.38,fill:1.18,keyColor:0xc4edff,rimColor:0xad83e7,fillColor:0x8ddfdf,fog:0x384d69,fogDensity:.008,vignette:.16},
 dramatic:{label:'Drama / fokus',hemi:.68,key:1.26,rim:1.32,fill:.66,keyColor:0xffd69d,rimColor:0x86b9f2,fillColor:0xffe0bb,vignette:.23}
};
const actingCues={
 none:{label:'Tanpa cue',anticipation:0,settle:0,lift:0,head:0,roll:0,lean:0,turn:0,stretch:0},
 notice:{label:'Melirik lalu sadar',anticipation:.16,settle:.42,lift:.07,head:-.11,roll:.09,lean:-.035,turn:.14,stretch:.016},
 present:{label:'Menunjukkan / menegaskan',anticipation:.20,settle:.48,lift:.26,head:-.07,roll:.045,lean:-.055,turn:.06,stretch:.012},
 flinch:{label:'Terkejut / mundur sedikit',anticipation:.12,settle:.52,lift:.18,head:-.18,roll:.055,lean:-.14,turn:.035,stretch:.035},
 resolve:{label:'Meyakinkan / tekad',anticipation:.20,settle:.48,lift:.20,head:.13,roll:.025,lean:.09,turn:.035,stretch:.018},
 doubleTake:{label:'Reaksi melihat dua kali',anticipation:.14,settle:.62,lift:.06,head:-.10,roll:.105,lean:-.045,turn:.28,stretch:.022}
};
const cinemaV3={version:3,actingCues,looks:cinemaLooks,defaultCue:'none',defaultLook:'classic',defaultStrength:.75,actionAnchor:'motionAt is fraction of clip; anticipation/settle in seconds. Human/Jaka and generator extras only, no automatic edits to old shots.'};
const c3clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const c3smooth=u=>{u=c3clamp(u);return u*u*(3-2*u)};
function actingSample(r,time,duration){
 const m=actingCues[r?.motionCue||'none']||actingCues.none;
 if(!r?.motionCue||r.motionCue==='none')return null;
 const anchor=c3clamp(r.motionAt??.5)*duration,delta=time-anchor,strength=c3clamp(r.motionStrength??.75);
 // Absolute time, compact anticipation + decisive action + bounded damped settle.
 let drive=0,follow=0;
 if(delta<0&&delta>=-m.anticipation)drive=-.24*Math.sin(Math.PI*(delta+m.anticipation)/m.anticipation);
 else if(delta>=0&&delta<.12)drive=c3smooth(delta/.12);
 else if(delta>=.12&&delta<.12+m.settle){
   const u=(delta-.12)/m.settle;drive=(1-c3smooth(u))*Math.cos(Math.PI*1.15*u);
   follow=Math.sin(Math.PI*u)*(.14*(1-u));
 }
 if(r.motionCue==='doubleTake'&&delta>.23&&delta<.52)drive+=.50*Math.sin(Math.PI*(delta-.23)/.29);
 drive*=strength;follow*=strength;
 const side=r.motionSide==='left'?-1:1;
 return {drive,follow,head:m.head*drive,roll:m.roll*drive*side,lean:m.lean*drive,turn:m.turn*(drive+follow)*side,lift:m.lift*drive,stretch:m.stretch*drive,side,anchor};
}
function applyCinemaLights(c,T,world,hemi,stageLights,fog){
 const look=cinemaLooks[c.cinemaLook||'classic']||cinemaLooks.classic;
 const strength=c3clamp(c.cinemaStrength??.75);
 if(look===cinemaLooks.classic||strength<=0)return;
 const mix=(a,b)=>1+(b-1)*strength;
 hemi.intensity*=mix(1,look.hemi);
 [look.key,look.rim,look.fill].forEach((v,i)=>{stageLights[i].intensity*=mix(1,v)});
 [look.keyColor,look.rimColor,look.fillColor].forEach((v,i)=>{if(v!==undefined)stageLights[i].color.lerp(new T.Color(v),strength)});
 // Optional light haze on outdoor sets, never a heavy volume shader.
 if(look.fog!==undefined&&c.set==='customworld'&&c.scenery?.ground!=='storyRoom'){
   fog.color.set(look.fog);fog.density=look.fogDensity*strength;world.fog=fog;
 }
}
function applyCinemaGrade(ctx,w,h,c){
 const look=cinemaLooks[c.cinemaLook||'classic']||cinemaLooks.classic;
 const v=look.vignette*c3clamp(c.cinemaStrength??.75);if(v<=0)return;
 const r=Math.hypot(w,h)*.52;const g=ctx.createRadialGradient(w*.5,h*.47,r*.32,w*.5,h*.47,r);
 g.addColorStop(0,'rgba(10,14,23,0)');g.addColorStop(.7,'rgba(10,14,23,'+(v*.35)+')');g.addColorStop(1,'rgba(10,14,23,'+v+')');
 ctx.save();ctx.fillStyle=g;ctx.fillRect(0,0,w,h);ctx.restore();
}
if(typeof module!=='undefined')module.exports={cinemaLooks,actingCues,cinemaV3,actingSample};
