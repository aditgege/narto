const fs=require('fs'),path=require('path'),{auditPacing}=require('../src/pacing.js')
const base=path.resolve(__dirname,'..','naskah'),final=path.join(base,'Final')
const files=process.argv.slice(2).filter(s=>s!=='--save')
const projects=files.length?files:fs.readdirSync(final).filter(n=>n.endsWith('.mp4')).map(n=>path.join(base,n.replace(/\.mp4$/i,'.json')))
const rows=[]
for(const file of projects){
 const doc=JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''))
 rows.push({name:doc.name||path.basename(file),file:path.basename(file),...auditPacing(doc)})
}
const summary=rows.map(r=>({file:r.file,duration:+r.duration.toFixed(2),shots:r.shotCount,medianShot:r.median,shots3Plus:r.shots3Plus,voiceShots:r.voiced,tailOver06:r.bigTailCount,medianTail:r.voiceTailMedian,tailTotal:+r.tailTotal.toFixed(2),flags:r.findings.length}))
console.log(JSON.stringify(summary,null,2))
if(process.argv.includes('--save')){
 const out=path.join(base,'pacing-v2-qc');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'final-timeline-audit.json'),JSON.stringify(rows,null,2));
}
