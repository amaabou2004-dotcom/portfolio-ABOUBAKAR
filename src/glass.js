import*as e from"three";import{getLang as GL}from"./i18n.js";const LG=GL()==="fr";import{FACING as G,COLORS as p}from"./config.js";import{canvas2d as D,canvasTexture as N,extrudeShape as w,roundedRectShape as A,uiMesh as v,sharedMats as U,outlineTube as q,lcg as R}from"./kit.js";const k=`
varying vec3 vNormalV;
varying vec3 vViewDir;
varying vec3 vPosLocal;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vNormalV = normalize(normalMatrix * normal);
  vViewDir = normalize(-mv.xyz);
  vPosLocal = position;
  gl_Position = projectionMatrix * mv;
}`,I=`
uniform sampler2D uFrame;
uniform vec2 uSize;
uniform vec3 uTint;
uniform float uFrost;
uniform float uPhase;
varying vec3 vNormalV;
varying vec3 vViewDir;
varying vec3 vPosLocal;

float hash21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

void main() {
  vec3 N = normalize(vNormalV);
  vec3 V = normalize(vViewDir);
  float facing = abs(dot(N, V));
  float rim = pow(1.0 - facing, 2.2);

  vec2 screenUV = gl_FragCoord.xy / uSize;
  vec2 gUV = vPosLocal.xy * 160.0;
  vec2 cell = floor(gUV);
  vec2 fr = fract(gUV);
  fr = fr * fr * (3.0 - 2.0 * fr);
  float grain = mix(
    mix(hash21(cell), hash21(cell + vec2(1.0, 0.0)), fr.x),
    mix(hash21(cell + vec2(0.0, 1.0)), hash21(cell + vec2(1.0, 1.0)), fr.x),
    fr.y);
  float footprint = max(length(dFdx(gUV)), length(dFdy(gUV)));
  grain = mix(grain, 0.5, smoothstep(0.5, 2.0, footprint));

  vec2 bend = N.xy * (0.006 + 0.004 * rim);
  vec2 q = clamp(screenUV + bend + vec2(grain - 0.5) * uFrost * 0.001, vec2(0.003), vec2(0.997));
  vec2 blur = vec2(1.6 + uFrost * 3.5) / uSize;

  vec3 behind = texture2D(uFrame, q).rgb * 0.36;
  behind += (texture2D(uFrame, q + vec2(blur.x, 0.0)).rgb
           + texture2D(uFrame, q - vec2(blur.x, 0.0)).rgb
           + texture2D(uFrame, q + vec2(0.0, blur.y)).rgb
           + texture2D(uFrame, q - vec2(0.0, blur.y)).rgb) * 0.16;

  vec3 rainbow = 0.5 + 0.5 * cos(6.28318 * (N.x * 0.32 + N.y * 0.48 + uPhase * 0.025 + vec3(0.0, 0.33, 0.67)));
  float gleam = pow(max(dot(reflect(-normalize(vec3(-0.45, 0.8, 1.0)), N), V), 0.0), 36.0);
  float edge = pow(1.0 - facing, 6.0);

  vec3 col = mix(behind, uTint, 0.08 + uFrost * 0.50)
           + rainbow * rim * 0.48
           + vec3(gleam * 0.5 + edge * 0.55)
           + vec3((grain - 0.5) * uFrost * 0.035);
  float alpha = clamp(0.15 + uFrost * 0.44 + rim * 0.75 + gleam * 0.22, 0.12, 0.95);
  gl_FragColor = vec4(col, alpha);
}`;function L(){const t=new e.Shape;return t.moveTo(-.95,-.64),t.lineTo(.05,-.64),t.lineTo(.3,-.94),t.quadraticCurveTo(.36,-.99,.43,-.88),t.lineTo(.6,-.64),t.lineTo(.95,-.64),t.quadraticCurveTo(1.3,-.64,1.3,-.32),t.lineTo(1.3,.35),t.quadraticCurveTo(1.3,.68,.96,.68),t.lineTo(-.96,.68),t.quadraticCurveTo(-1.3,.68,-1.3,.35),t.lineTo(-1.3,-.32),t.quadraticCurveTo(-1.3,-.64,-.95,-.64),t}function j(t,M){const x=new e.Group;x.name="Glass_UI_Collection",t.add(x);const F=U(),_=[],y=[],d=new e.Vector2;let c=null;function V(o,r){const u=new e.ShaderMaterial({uniforms:{uFrame:{value:null},uSize:{value:d},uTint:{value:new e.Color(r)},uFrost:{value:o},uPhase:{value:0}},vertexShader:k,fragmentShader:I,transparent:!0,depthWrite:!1,side:e.FrontSide});return y.push(u),u}function P(){if(M.getDrawingBufferSize(d),!(c&&c.image.width===d.x&&c.image.height===d.y)){c?.dispose(),c=new e.FramebufferTexture(d.x,d.y),c.minFilter=e.LinearFilter,c.magFilter=e.LinearFilter;for(const o of y)o.uniforms.uFrame.value=c}}P();const f=new e.Group;f.name="Iridescent_Switch",f.rotation.y=G.right;let h;{const o=A(3.12,1.45,.7),r=new e.Mesh(w(o,.15,.06,4,36,!0),V(.04,p.glassTintSwitch));r.layers.set(2),r.position.z=-.05,f.add(r),f.add(v(q(o,-.08,.035,128),new e.MeshPhysicalMaterial({color:p.glassEdge,roughness:.26,metalness:.4,clearcoat:1})));const[u,a]=D(512,512),l=a.createLinearGradient(0,0,512,512);l.addColorStop(0,"#ffffff"),l.addColorStop(.5,"#d8d8d8"),l.addColorStop(1,"#8a8a8a"),a.fillStyle=l,a.fillRect(0,0,512,512);const n=R(1862);for(let s=0;s<2600;s++)a.fillStyle=s%4?"#55555548":"#ffffff94",a.beginPath(),a.arc(n()*512,n()*512,.8+n()*2.5,0,7),a.fill();a.strokeStyle="#ffffff80",a.lineWidth=.8;for(let s=0;s<=512;s+=12)a.beginPath(),a.moveTo(s,0),a.lineTo(s,512),a.moveTo(0,s),a.lineTo(512,s),a.stroke();h=v(new e.TorusGeometry(.37,.17,24,72),new e.MeshPhysicalMaterial({map:N(u),roughness:.4,clearcoat:.6,metalness:.05})),h.position.set(-.82,0,-.2),f.add(h);const[T,i]=D(1024,140);i.fillStyle="#0d111b",i.beginPath(),i.roundRect(8,8,1008,124,62),i.fill(),i.font='500 46px "PlexMono", monospace',i.fillStyle="#ffffff",i.textAlign="center",i.textBaseline="middle",i.fillText(LG?"AUTOMATISATION":"AUTOMATION",512,72);const b=v(new e.PlaneGeometry(2.1,2.1*140/1024),new e.MeshBasicMaterial({map:N(T),transparent:!0,toneMapped:!1}));b.rotation.y=Math.PI,b.position.set(0,-.99,-.16),f.add(b)}const m=new e.Group;m.name="Layered_Glass_Chat",m.rotation.y=G.right;let g,S;const z=[];{const o=L(),r=v(w(o,.22,.09,4,36,!0),[F.orangeStd,new e.MeshPhysicalMaterial({color:p.glassEdge,roughness:.26,metalness:.4,clearcoat:1})]);r.position.set(0,-.27,.18),m.add(r),g=new e.Mesh(w(o,.09,.055,4,36,!0),V(.4,p.glassTintChat)),g.layers.set(2),g.position.set(0,.2,-.24),m.add(g);const u=L(),a=q(u,0,.023,128);a.translate(0,.2,-.29),S=v(a,new e.MeshPhysicalMaterial({color:p.iridescentTube,roughness:.17,metalness:.18,clearcoat:1,iridescence:1,iridescenceIOR:1.4})),m.add(S);for(let l=0;l<3;l++){const n=v(new e.SphereGeometry(.105,20,12),F.orangeStd);n.position.set((l-1)*.4,.26,-.38),m.add(n),z.push(n)}}x.add(f,m);let C=0;return{root:x,hitAreas:_,resize:P,capture(){M.copyFramebufferToTexture(new e.Vector2(0,0),c)},update(o,r,u){const a=Math.min(.1,(r-C)/1e3||0);C=r,f.scale.setScalar(1.05),m.scale.setScalar(1.05);const l=-.82+(u?0:Math.sin(o*7)*.18);h.position.x+=(l-h.position.x)*(1-Math.exp(-a*12)),g.position.z=-.24,S.position.z=0,z.forEach((n,T)=>{const i=u?0:Math.max(0,Math.sin(r*.0038-T*.65))*.05;n.position.y=.26+i,n.position.z=-.38});for(const n of y)n.uniforms.uPhase.value=o*8}}}export{j as createGlass};
