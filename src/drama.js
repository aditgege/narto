// Manpu are drawn in camera space. Release points come from the posed 3D hands.
Object.assign(lookLibrary.manpu,{
  panic:'Panik',idea:'Ide',rage:'Murka',broken:'Patah hati',dizzy:'Pusing',hunger:'Lapar',sob:'Menangis',skull:'K.O.',curse:'Terkutuk',greed:'Cuan',laugh:'Ngakak',music:'Bersenandung',shock:'Tersambar',freeze:'Beku',quiet:'Hening',sick:'Mual',soul:'Roh lepas',poop:'Apes',target:'Fokus',clock:'Menunggu'
})
lookLibrary.fx={none:'Tanpa',surge:'Bangkit',beam:'Sinar plasma',bolt:'Petir',nova:'Ledakan',seal:'Rajah',void:'Pusaran',speed:'Kecepatan',impact:'Hantaman',money:'Hujan uang',toxic:'Asap racun',dread:'Intimidasi',petal:'Bunga',storm:'Hujan',timeRewind:'Putar balik waktu',timeFreeze:'Waktu berhenti',portalPulse:'Retakan dimensi',gravityFlip:'Gravitasi terbalik',sizePulse:'Pulse perubahan skala'}
lookLibrary.tone={gold:'Emas',azure:'Biru es',violet:'Ungu',ruby:'Merah',acid:'Lumut',pink:'Merah muda'}
lookLibrary.aim={auto:'Otomatis',right:'Kanan',left:'Kiri',up:'Atas'}
const effectColors={
  gold:['#ff9521','#fff46a'],azure:['#147aff','#55fff7'],violet:['#7942fb','#f997ff'],ruby:['#e11e38','#ffa048'],acid:['#39a136','#ccff43'],pink:['#fe398f','#ffbbcb']
}
function fxCue(r,p){
  const u=(p-(r.enter??0))/((r.exit??1)-(r.enter??0))
  const smooth=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x))
  const strength=r.fx&&r.fx!=='none'&&u>0&&u<1?smooth(u/.105)*smooth((1-u)/.135):0
  const blast=r.fx==='beam'||r.fx==='bolt'
  return {u,strength,power:r.fx==='surge'||r.fx==='beam'?strength*smooth(u/.32):0,
    cast:blast?strength:0,fire:blast?smooth((u-.396)/.103)*strength:0}
}
function extraSymbol(ctx,type,t,shape,line,path){
  const hot='#fd5344',sun='#ffd13c',ice='#56dfff',purple='#9e82fb',ink='#2a203a',green='#a5e94a'
  const dot=(x,y,r,col=ink)=>{ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
  const stroke=(d,c=ink,w=2)=>path(d,null,c,w)
  switch(type){
    case 'panic':for(let i=-1;i<2;i++){ctx.save();ctx.rotate(i*.68);shape('M0 -21 Q10 -9 0 1 Q-10 -9 0 -21',ice);ctx.restore()}break
    case 'idea':shape('M-6 9 C-6 0 -14 0 -14 -8 A14 13 0 0 1 14 -8 C14 0 6 0 6 9Z',sun);line('M-5 14H5M-3 19H3',sun,2.5);stroke('M-5 -6L0 0 5 -6M0 0V8');break
    case 'rage':shape('M-16 0 Q-8 4 -12 -13 L-6 -9 Q1 -14 1 -24 Q13 -10 8 -5 L17 -11 Q23 22 0 21 Q-22 21 -16 0Z',hot);path('M-8 9L0 -5 5 6 10 4 Q5 26 -8 9',sun);break
    case 'broken':shape('M-4 18 Q-28 0 -19 -13 Q-12 -22 -2 -12 L-8 0 -2 4Z M2 20 L6 2 -1 -2 5 -13 Q19 -23 21 -7 Q22 5 2 20',hot);break
    case 'dizzy':ctx.rotate(t*3);line('M0 0 C4 -6 12 3 4 8 S-14 6 -12 -4 S5 -20 14 -9 S18 12 2 19',purple,4);break
    case 'hunger':shape('M-22 0Q0 -5 22 0Q18 17 0 17 Q-17 18 -22 0',hot);line('M-9 -7Q-14 -11 -9 -17M0 -8Q5 -13 0 -21 M10 -7Q6 -12 11 -16',sun,2.7);break
    case 'sob':for(const s of [-1,1]){ctx.save();ctx.scale(s,1);shape('M2 -10Q10 -14 20 1L11 19 4 13Q14 0 2 -10',ice);ctx.restore()}break
    case 'skull':shape('M-9 18V11C-27 4 -19 -19 0 -19S27 4 9 11V18Z','#fff1ce');dot(-7,-3,5);dot(7,-3,5);stroke('M-4 14V18M4 14V18M0 4V7');break
    case 'curse':shape('M-22 0Q0 -27 22 0Q0 26 -22 0',purple);dot(0,0,8);dot(2,-3,3,'white');line('M0 -17V-22M0 17V22',hot,2.5);break
    case 'greed':shape('M0 -19a19 19 0 1 1 0 38a19 19 0 1 1 0 -38',sun);stroke('M7 -8C-6 -14 -11 -3 0 0S9 13 -8 9M0 -14V14',ink,3);break
    case 'laugh':line('M-21 -15L-6 -10 -20 -3M20 -15L6 -10 20 -3',sun,3.5);shape('M-14 4Q0 8 14 4Q0 36 -14 4',hot);break
    case 'music':shape('M-10 5V-13L17 -20V8Q9 21 4 10Q2 3 12 3V-10L-5 -6V12Q-13 26 -20 14Q-22 6 -10 5',purple);break
    case 'shock':shape('M0 -21H16L4 -4H16L-9 22 -4 4H-17Z',sun);break
    case 'freeze':for(let i=0;i<3;i++){ctx.rotate(Math.PI/3);line('M0 -20V20M-5 -16L0 -10 5 -16M-5 16L0 10 5 16',ice,2.5)}break
    case 'quiet':for(let i=-1;i<=1;i++){const y=2.4*Math.sin(t*5+i);dot(i*14,y,6,'white');dot(i*14,y,4)}break
    case 'sick':shape('M-19 5Q-22 -15 -3 -14Q12 -27 16 -7 Q25 10 9 13L0 20 -2 11Q-16 19 -19 5',green);stroke('M-12 -6L-6 0M-6 -6L-12 0 M5 -6L11 0M11 -6L5 0M-4 6Q0 3 4 6');break
    case 'soul':ctx.translate(0,Math.sin(t*4)*3);shape('M-13 5C-26 -19 8 -27 12 -11Q15 -3 7 5Q2 11 18 15Q-5 23 -13 5','#aff1ff');dot(-8,-6,2);dot(3,-6,2);break
    case 'poop':shape('M-17 17Q-27 10 -15 4Q-19 -6 -9 -7Q-1 -9 -4 -20Q9 -18 10 -8Q19 -7 15 3Q26 7 17 17Z','#bd784e');dot(-6,4,2);dot(6,4,2);break
    case 'target':ctx.rotate(t*.7);line('M0 -15a15 15 0 1 1 0 30a15 15 0 1 1 0 -30M0 -22V-9M0 22V9M-22 0H-9M22 0H9',hot,3);dot(0,0,3,hot);break
    case 'clock':shape('M0 -18a18 18 0 1 1 0 36a18 18 0 1 1 0 -36','#ffffff');stroke('M0 -12V0H9');ctx.rotate(t*3);stroke('M0 0V-14',hot);break
  }
}
function dramaLayer(ctx,w,h,c,time,points){
  for(const [id,q] of Object.entries(points)){
    const r=id.startsWith('guest')?c.extras[+id.slice(5)].rig:c.rig[id]
    if(!r||!r.fx||r.fx==='none')continue
    const cue=fxCue(r,time/c.duration)
    if(!cue.strength||q.x<-.2||q.x>1.2||q.y<-.2||q.y>1.2)continue
    paintEffect(ctx,w,h,q,r,cue,time,id==='mbah'?-1:1)
  }
}
function paintEffect(g,w,h,q,r,cue,t,side){
  const {strength,u,fire}=cue,mode=r.fx
  const [outer,inner]=effectColors[r.tone||'gold']
  const X=q.x*w,Y=q.y*h,feet=q.base[1]*h
  const H=Math.max(q.r*w*2.72,feet-Y),R=Math.min(w*.31,H*.51),mid=Y+H*.34
  const tau=2*Math.PI,{sin,cos}=Math,rand=i=>(Math.sin(i*527.357)*4357.39%1+1)%1
  const stroke=(pts,c,b)=>{
    g.strokeStyle=c;g.lineWidth=b;g.beginPath()
    for(const [x,y] of pts)g.lineTo(x,y)
    g.stroke()
  }
  const ring=(x,y,rx,ry,c,b)=>{
    g.strokeStyle=c;g.lineWidth=b;g.beginPath()
    g.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),0,0,tau);g.stroke()
  }
  function glow(x,y,rad,col){
    if(rad<.2)return
    const gradient=g.createRadialGradient(x,y,0,x,y,rad)
    gradient.addColorStop(0,col);gradient.addColorStop(1,col+'00')
    g.fillStyle=gradient;g.fillRect(x-rad,y-rad,rad*2,rad*2)
  }
  g.save()
  g.globalAlpha=strength
  g.lineJoin=g.lineCap='round'
  if(['dread','surge','seal','beam','void','impact','storm'].includes(mode)){
    const fade=g.createRadialGradient(X,mid,R*.38,X,mid,Math.max(w,h)*.77)
    fade.addColorStop(0,'#150d2c00');fade.addColorStop(1,mode==='dread'?'#210626ee':'#1b1237b5')
    g.fillStyle=fade;g.fillRect(0,0,w,h)
  }
  if(['impact','speed','surge','beam','dread'].includes(mode)){
    for(let i=0;i<76;i++){
      const a=i*2.4,dx=cos(a),dy=sin(a),d=Math.hypot(w,h)
      const start=R*(1.03+.55*Math.abs(dy))+d*(.014+.27*((rand(i)+t*.73)%1))
      const x=X+dx*start,y=mid+dy*start
      const b=d*(.001+rand(i+2)*.014)
      g.beginPath();g.moveTo(x,y);g.lineTo(X+d*dx+b*dy,mid+d*dy-b*dx);g.lineTo(X+d*dx-b*dy,mid+d*dy+b*dx)
      g.fillStyle=mode==='dread'?'#19092588':i%3?'#ffffff9a':outer+'b0';g.fill()
    }
  }
  if(mode==='surge'||mode==='beam'){
    for(const s of [-1,1])for(let k=0;k<3;k++){
      const pts=[]
      for(let j=0;j<=24;j++){
        const f=j/24,a=f*Math.PI
        const width=.31+.73*sin(a)**.44+.17*sin(t*7+j*4+k*9)+.11*k
        pts.push([X+s*R*width,feet-H*f*1.55])
      }
      stroke(pts,outer+'5c',R*.12);stroke(pts,k===1?'#ffffffed':inner+'a1',R*.019)
    }
    for(let i=0;i<50;i++){
      const f=(rand(i+2)+t*(.56+.32*rand(i+1)))%1
      const x=X+(i%2?1:-1)*R*(.59+.82*rand(i)+.08*sin(13*f)),y=feet-H*1.51*f
      stroke([[x,y],[x+R*.031,y-R*(.035+rand(i)*.15)]],i%2?inner:'#fffdea',R*.022)
    }
    ring(X,feet,R*(1.15+.14*sin(t*9)),R*.22,inner,R*.032)
  }
  if(mode==='beam'||mode==='bolt'){
    const x=q.palm[0]*w,y=q.palm[1]*h
    const sign=r.aim==='left'?-1:r.aim==='right'?1:Math.abs(x-X)>R*.17?Math.sign(x-X):side
    const angle=r.aim==='up'?-Math.PI/2:sign>0?-.127:Math.PI+.127
    const radius=R*(.11+.244*Math.min(1,u*2.7)+.021*sin(t*21))*strength
    g.save();g.translate(x,y);g.rotate(angle)
    if(fire>0){
      const len=Math.hypot(w,h)*fire
      if(mode==='beam'){
        for(const [k,c] of [[1,outer+'82'],[.7,outer],[.53,inner],[.32,'#fffef3']]){
          g.fillStyle=c;g.beginPath();g.moveTo(0,-k*radius*.45);g.lineTo(len,-k*radius*1.35);g.lineTo(len,k*radius*1.35);g.lineTo(0,k*radius*.45);g.fill()
        }
        for(let j=0;j<5;j++){
          const f=((j/5+t*1.19)%1)
          ring(f*len,0,radius*.34,radius*(.86+f),'#ffffffbf',.038*R)
        }
      }
      for(let j=0;j<3;j++){
        const pts=[[0,0]]
        for(let i=1;i<=21;i++)pts.push([len*i/21,radius*(sin(t*26+i*6.8+j)+.7*sin(t*18+i*4))])
        stroke(pts,outer,R*.052);stroke(pts,inner,R*.028);stroke(pts,'#fff',R*.011)
      }
    }
    g.restore()
    glow(x,y,radius*2,outer)
    for(let i=0;i<11;i++){
      const a=i*tau/11+t*4,d=radius*(1.35+rand(i)*.7)
      stroke([[x,y],[x+d*cos(a),y+d*sin(a)]],inner,.019*R)
    }
    ring(x,y,radius,radius,inner,radius*.19)
    glow(x,y,radius*1.42,inner)
    g.fillStyle='#ffffff';g.beginPath();g.arc(x,y,radius*.706,0,tau);g.fill()
  }
  if(['seal','void','nova','impact'].includes(mode)){
    const magic=mode==='seal'
    g.save();g.translate(X,magic?feet-.11*R:mid);g.scale(1,magic?.32:1);g.rotate(t*1.41)
    for(let i=0;i<4;i++){
      const rad=R*(magic?1.02+.153*i:mode==='void'?1+.188*i:.22+2.52*((u*2.3+i/4)%1))
      ring(0,0,rad,rad,outer+'b8',.061*R);ring(0,0,rad,rad,inner,.024*R)
      if(magic||mode==='void'){
        for(let k=0;k<8;k++){
          const a=k*tau/8+i*.17
          stroke([[cos(a)*rad,sin(a)*rad],[cos(a+.082)*rad*1.09,sin(a+.082)*rad*1.09],[cos(a+.164)*rad,sin(a+.164)*rad]],inner,.021*R)
        }
      }
    }
    g.restore()
  }
  if(['money','storm','petal'].includes(mode)){
    for(let i=0;i<42;i++){
      const x=w*rand(i+43)+.13*R*sin(i+t*4),y=(h+R)*((rand(i+3)+t*(mode==='storm'?1.24:.36)*(.64+rand(i)))%1)-.5*R
      if(mode!=='storm'&&Math.abs(x-X)<.79*R&&Math.abs(y-Y)<R*.61)continue
      if(mode==='storm'){stroke([[x,y],[x-R*.116,y+.317*R]],'#acf3ffc4',R*.012);continue}
      g.save();g.translate(x,y);g.rotate(t*2.6+i*3)
      if(mode==='money'){
        g.fillStyle='#195346';g.fillRect(-R*.155,-R*.083,.31*R,.166*R)
        g.fillStyle='#aceda0';g.fillRect(-R*.138,-R*.067,.276*R,.134*R)
        ring(0,0,.041*R,.041*R,'#35935e',.024*R)
      }else{
        g.fillStyle=i%2?'#ff91b2':'#fff4fc'
        g.beginPath();g.ellipse(0,0,.041*R,.087*R,.39,0,tau);g.fill()
      }
      g.restore()
    }
  }
  // A readable temporal/multiverse effect library. These are compositing
  // cues, so no world state is mutated and the director can cut to a prior
  // clip for an actual time reset.
  if(mode==='timeRewind'||mode==='timeFreeze'){
    const frozen=mode==='timeFreeze',cy=mid,rad=R*1.20;
    glow(X,cy,R*1.75,outer);g.save();
    g.translate(X,cy);
    const phase=frozen?0:-t*4.8;
    for(let i=0;i<3;i++){
      const r=rad*(1+.18*i);
      ring(0,0,r,r,outer+'78',R*.035);
      g.save();g.rotate(phase-i*.33);
      for(let k=0;k<12;k++){
        const a=k*tau/12,l=k%3===0?.15:.08;
        stroke([[cos(a)*r,sin(a)*r],[cos(a)*r*(1-l),sin(a)*r*(1-l)]],k%3?'#e9faffb2':inner,R*.021);
      }
      if(!frozen){
        for(let k=0;k<3;k++){
          const a=k*tau/3-u*7;
          const x=r*cos(a),y=r*sin(a),b=a+.5;
          stroke([[x,y],[r*cos(a+.18),r*sin(a+.18)],[r*cos(b),r*sin(b)]],inner,R*.055);
          stroke([[x,y],[x+R*.13*cos(a+.65),y+R*.13*sin(a+.65)],[x+R*.13*cos(a-1.4),y+R*.13*sin(a-1.4)]],inner,R*.025);
        }
      }
      g.restore();
    }
    if(frozen){for(let i=0;i<26;i++){const a=i*2.399,d=rad*(.35+.68*rand(i));const x=d*cos(a),y=d*sin(a);ring(x,y,R*.025,R*.025,'#efffff',R*.014)}}
    stroke([[0,-rad*.61],[0,0],[rad*.44,rad*.18]],'#f2faff',R*.042);
    g.restore();
  }
  if(mode==='portalPulse'){
    const pulse=.35+.65*Math.sin(Math.PI*u),rx=R*.92*pulse,ry=H*.63*pulse,cy=mid+H*.16;
    g.save();g.translate(X,cy);g.scale(1,1);
    glow(0,0,ry*1.1,outer);
    for(let k=0;k<3;k++){
      const pts=[];for(let j=0;j<=64;j++){const a=j*tau/64,noise=.96+.05*sin(a*7+t*8+k)+.026*sin(a*13-t*4);pts.push([rx*noise*cos(a),ry*noise*sin(a)])}
      stroke(pts,k===0?outer+'b8':inner,k===0?R*.105:R*.026);
    }
    for(let i=0;i<22;i++){const a=i*2.399+t*2.9,rr=.98+.26*rand(i);glow(rx*rr*cos(a),ry*rr*sin(a),R*.06,inner)}
    g.restore();
  }
  if(mode==='gravityFlip'||mode==='sizePulse'){
    const reverse=mode==='gravityFlip',cy=mid;
    for(let i=0;i<5;i++){
      const f=(u*2.8+i/5)%1;
      const y=reverse?feet-f*H*1.45:cy;
      const rr=reverse?R*(.95+.18*sin(f*Math.PI)):R*(.32+1.35*f);
      ring(X,y,rr,reverse?rr*.22:rr*.85,inner+'a0',R*(.02+.03*(1-f)));
    }
    for(let i=0;i<27;i++){
      const f=(rand(i)+u*2)%1,x=X+(rand(i+9)-.5)*R*2.8,y=feet-f*H*1.52;
      if(reverse)stroke([[x,y],[x,y+R*.18]],inner,R*.019);else glow(x,y,R*.05,inner)
    }
  }
  if(mode==='toxic'||mode==='dread'){
    for(let i=0;i<25;i++){
      const f=(rand(i)+t*.57)%1,s=i%2?1:-1,x=X+s*R*(.82+.33*sin(i+f*5)),y=feet-f*H*1.32
      glow(x,y,R*(.17+.35*f),mode==='dread'?'#571689':'#96dc23')
    }
  }
  g.restore()
}


function effectIcon(fx){
  const cv=imageCanvas(142,88),ctx=cv.getContext('2d')
  ctx.fillStyle='#2e2949';ctx.fillRect(0,0,142,88)
  const rig={fx,tone:({surge:'gold',beam:'azure',seal:'violet',bolt:'violet',void:'pink',impact:'ruby'})[fx]||'gold'}
  paintEffect(ctx,142,88,{x:.48,y:.36,r:.112,palm:[.44,.54],base:[.48,.81]},rig,fxCue(rig,.59),.66,1)
  return cv
}
