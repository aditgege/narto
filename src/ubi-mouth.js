function ubiSpeech(c,time,action){
  return sampleSpeech(c,time,action,'ubi')
}

// Lip boundaries, tooth and tongue share a single continuous coordinate system
// on the curved head. The fragment mask cannot draw enamel beyond the lips.
function buildUbiMouth(T,head){
  const skin=head.material
  const mouth=head.material=skin.clone()
  const pose=new T.Vector4(),expression=new T.Vector3(),mood=new T.Vector4()
  mouth.customProgramCacheKey=()=> 'ubi-articulation-v2'
  mouth.onBeforeCompile=shader=>{
    shader.uniforms.ubiPose={value:pose}
    shader.uniforms.ubiExpression={value:expression}
    shader.uniforms.ubiMood={value:mood}
    shader.vertexShader='varying vec3 ubiLocal;\nuniform vec4 ubiPose;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      ubiLocal=position*vec3(1.75,1.055,.955);
      float chin=smoothstep(.15,1.,-position.y)*smoothstep(-.72,.28,position.z);
      transformed.y-=.098*chin*ubiPose.x;
      transformed.z+=chin*(.058*ubiPose.y-.028*ubiPose.x);
    `)
    shader.fragmentShader='varying vec3 ubiLocal;\nuniform vec4 ubiPose;\nuniform vec3 ubiExpression;\nuniform vec4 ubiMood;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 p=ubiLocal.xy;
      float jaw=ubiPose.x, purse=ubiPose.y, wide=ubiPose.z, seal=ubiPose.w;
      float grin=ubiExpression.x, tilt=ubiExpression.y, voice=ubiExpression.z;
      float w=mix(.745-.172*voice+.212*wide+.08*grin+.034*jaw-.087*seal,.222+.077*jaw,purse);
      float s=(p.x-.042-.05*tilt)/w;
      float arc=max(0.,1.-s*s);
      float fullness=mix(pow(arc,.78),sqrt(arc),purse);
      float smile=mix(mix(.19+.069*grin-.095*voice+.041*wide-.075*jaw,ubiMood.x*.22,ubiMood.w),.008,purse);
      float crest=-.454+.158*jaw+.054*wide+.042*tilt+smile*min(s*s,1.)+.037*s*(1.-purse);
      float gap=(mix(.104-.076*voice,.014,ubiMood.w)*(1.-seal)*(1.-purse)+.47*jaw+.074*grin*(1.-ubiMood.w))*fullness;
      crest-=jaw*(.032+.196*purse)*(1.-fullness);
      float floorY=crest-gap;
      float down=crest-p.y;
      float aa=clamp(.59*fwidth(down),.001,.028);
      float rim=.019+.009*arc;
      float edge=length(vec2(max(0.,abs(s)-1.)*w,max(0.,max(-down,down-gap))));
      float mask=(1.-smoothstep(rim-aa,rim+aa,edge))*step(.01,ubiLocal.z);
      vec3 ink=vec3(.028,.009,.014);
      vec3 fill=mix(vec3(.055,.006,.015),vec3(.23,.021,.039),smoothstep(.0,.37,down));
      float tongue=length(vec2((s+.09)/.62,(p.y-floorY+.029)/.157));
      fill=mix(fill,vec3(.96,.123,.145),(1.-smoothstep(.95,1.05,tongue))*smoothstep(.15,.36,gap));
      float tx=(s-.346+.097*jaw)*w;
      float toothEnd=min(gap-.012,.141+.025*jaw)-.09*tx;
      float corner=length(max(vec2(abs(tx)-.082,down-toothEnd+.031),vec2(0.)))-.031;
      float enamel=(1.-smoothstep(-aa,aa,corner))*(1.-smoothstep(.42,.84,purse))*smoothstep(.028,.093,gap);
      fill=mix(fill,vec3(1.24,1.16,.96)*(.87+.13*smoothstep(0.,.068,down)),enamel);
      float inner=smoothstep(-aa,aa,min(down,gap-down))*smoothstep(.0,.025,gap);
      diffuseColor.rgb=mix(diffuseColor.rgb,mix(ink,fill,inner),mask);
    `)
  }
  return (sample,big,ha,grin,tilt,face=null)=>{
    mouth.color.copy(skin.color)
    const idle=1-sample.speaking
    const open=face?Math.min(1,sample.open+face.open*idle):Math.min(1,Math.max(sample.open,ha*.88,big?.83*idle:0))
    pose.set(open,face?Math.min(1,sample.round+face.round*idle):big?idle+sample.round*sample.speaking:sample.round,sample.spread,sample.press)
    expression.set(face?0:grin,face?(face.asym*2+tilt*.25):tilt,sample.speaking)
    mood.set(face?.smile??0,face?.open??0,face?.round??0,face?1:0)
  }
}
