const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('url');
const root=path.resolve(__dirname,'..'),out=path.join(__dirname,'costume-qc');fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({executablePath:process.env.SCENE_BROWSER,args:['--enable-unsafe-swiftshader']});try{
const p=await browser.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('ERR',e.message)});
await p.goto(pathToFileURL(path.join(root,'index.html')).href);await p.waitForSelector('#moves img',{timeout:120000});
const data=await p.evaluate(()=>{
 pause();const ids=Object.keys(costumePack),bases=['human@1',...Object.keys(alienBaseDefaults)],renders={},clips=[];let cases=0;
 function person(id,base='human@1',action='idle',yaw=0){const spec=costumePack[id],person=base==='human@1'?{...humanDefault,hair:'shortWork'}:{...humanDefault,...alienBaseDefaults[base]};return checkExtras([{...person,name:spec.name.slice(0,28),outfit:id,action,rig:{...person.rig,shirt:spec.shirt,accent:spec.accent,hat:'none',prop:action==='wave'?'phone':'none',x:0,z:0,yaw}}])[0]}
 function frame(extra,view='body',w=380,h=460,at=.85){let c={...defaultClip('idle',3),cam:'custom',bg:'#c3ded5',extras:[extra],modelPreview:view,zoom:.84};let cv=imageCanvas(w,h);draw(cv,c,at);draw(cv,c,at);return cv.toDataURL().split(',')[1]}
 const baseline=frame(humanDefault);
 for(const id of ids){const h=person(id);renders[id]=frame(h);renders[id+'-back']=frame(person(id,'human@1','idle',155));clips.push({duration:3,cam:'custom',extras:[{...h,action:'wave'}]});
 for(const base of bases){const e=person(id,base,'walk');const c=validate({aspect:'9:16',clips:[{duration:3,cam:'custom',extras:[{...e,rig:{...e.rig,x:-1,z:0,endX:1,endZ:0}}]}]}).clips[0];const cv=imageCanvas(220,330);draw(cv,c,.6);draw(cv,c,1.6);cases++;}
 for(const action of ['talk','wave','run','jump','crouch']){const e=person(id,'human@1',action);let c=validate({aspect:'9:16',clips:[{duration:3,cam:'custom',extras:[e],speaker:action==='talk'?'guest0':'none',text:action==='talk'?'Sudah buka?':''}]}).clips[0];const cv=imageCanvas(220,330);draw(cv,c,.8);draw(cv,c,1.9);cases++;}
 }
 if(frame(humanDefault)!==baseline)throw Error('Old human visual regression');
 for(const [id,base] of [['quantumSuit','alien@bumkin'],['merchantRobe','alien@cyclops'],['warungApron','alien@cephalid'],['retroPilot','alien@insectoid'],['raincoat','alien@gelatin']]){renders[base.split('@')[1]+'-'+id]=frame(person(id,base,'wave',25));}
 for(const id of ids){const a=stylePreset('costume_'+id);if(a.outfit!==id)throw Error(id+' preset mismatch')}
 const json=validate({name:'Costume Pack Studio',aspect:'9:16',clips});
 const rec=validate(JSON.parse(JSON.stringify(json)));if(rec.clips.length!==ids.length)throw Error('Roundtrip');
 return {renders,cases,all:Object.keys(humanOptions.outfit).length,ids,json};
});
for(const [name,b64] of Object.entries(data.renders))fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(b64,'base64'));
fs.writeFileSync(path.join(root,'Costume Pack Test.json'),JSON.stringify(data.json,null,2));
await p.click('#generator');await p.click('#genPlay');await p.locator('#genTabs button').filter({hasText:'Baju'}).click();await p.click('[data-costume-category="future"]');assert.equal(await p.locator('[data-part="outfit"]').count(),5);await p.click('[data-part="outfit"][data-choice="quantumSuit"]');await p.screenshot({path:path.join(out,'generator.png')});await p.fill('#genName','Costume QA');await p.click('#genSave');await p.selectOption('#genTarget','new');await p.click('#genApply');assert.equal(await p.evaluate(()=>clip().extras[0].outfit),'quantumSuit');const saved=await p.evaluate(()=>JSON.stringify(doc));await p.reload();await p.waitForSelector('#moves img');assert.equal(await p.evaluate(()=>JSON.stringify(doc)),saved);
assert.deepEqual(errs,[]);console.log('COSTUME_PACK_OK',data.ids.length,'new of',data.all,'outfits;',data.cases,'motion/species tests; palette UI, preset, save and reload');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
