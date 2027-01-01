import*as i from"three";import{smootherstep as F}from"./kit.js";import{SCROLL as R}from"./config.js";import M from"./travel.js";const U=4.333333492279053,S=-.02,N=.41955,B={frames:27,cycleFrames:26,lineWidth:.033,meshes:[{name:"Cheetah_Body",sourceVertices:111830,vertices:178589,attrs:[[0,714356],[714356,1428712],[2143068,714356],[2857424,2678448]],min:[-.2187950164079666,-.011049446649849415,-1.323564887046814],step:[66771963247447275e-22,1548275577079039e-20,346345805155579e-19],positionOffset:0,normalOffset:18116460},{name:"Cheetah_Claws",sourceVertices:24352,vertices:28518,attrs:[[5535872,114072],[5649944,228144],[5878088,114072],[5992160,583680]],min:[-.2017965018749237,-.015628186985850334,-1.0300015211105347],step:[6148398824734613e-21,5329944997356506e-21,30332990718306974e-21],positionOffset:18451950,normalOffset:22396974}]},V=`
attribute float headMask;
attribute vec3 gridPosition;
attribute vec3 gridNormal;
varying vec2 vUV;
varying float vHead;
varying vec3 vGridPosition;
varying vec3 vGridNormal;
void main() {
  vUV = uv;
  vHead = headMask;
  vGridPosition = gridPosition;
  vGridNormal = gridNormal;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`,D=`
uniform vec3 uBodyColor;
uniform vec3 uLineColor;
uniform vec3 spatialSpacing;
uniform vec3 spatialPhase;
uniform float lineWidth;
varying vec2 vUV;
varying float vHead;
varying vec3 vGridPosition;
varying vec3 vGridNormal;
void main() {
  vec3 p = (vGridPosition + spatialPhase) / spatialSpacing;
  vec3 restNormal = abs(normalize(vGridNormal));
  vec3 tangent = max(vec3(.04), 1. - restNormal);
  vec3 d = 1. - abs(mod(p, 2.) - 1.);
  vec3 normalized = d / tangent;
  vec3 gridWidth = vec3(lineWidth) * vec3(.02, .03, .02) / spatialSpacing;
  vec3 aa = min(max(fwidth(p) / tangent, vec3(.0001)), gridWidth * .75);
  vec3 spatialLine = 1. - smoothstep(gridWidth - aa * .5, gridWidth + aa * .5, normalized);
  float secondTangent = max(min(tangent.x, tangent.y), max(min(tangent.x, tangent.z), min(tangent.y, tangent.z)));
  vec3 directionConfidence = smoothstep(vec3(-.015), vec3(.005), tangent - secondTangent);
  vec3 cleanedLine = spatialLine * directionConfidence;
  float cleanedGrid = smoothstep(.12, .32, max(cleanedLine.x, max(cleanedLine.y, cleanedLine.z)));
  float footMask = smoothstep(.30, .24, vGridPosition.y);
  float continuousPaw = smoothstep(.025, .045, vGridPosition.x)
    * (1. - smoothstep(.30, .34, vGridPosition.y))
    * (1. - smoothstep(-.09, -.06, vGridPosition.z));
  float localCleanup = max(clamp(vHead, 0., 1.), footMask * (1. - continuousPaw));
  float grid = max(spatialLine.x, max(spatialLine.y, spatialLine.z));
  grid = smoothstep(.12, .32, grid);
  float mask = mix(grid, cleanedGrid, localCleanup);
  gl_FragColor = vec4(mix(uBodyColor, uLineColor, mask), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,_=`
uniform vec3 uBodyColor;
uniform vec3 uLineColor;
uniform vec2 clawDensity;
varying vec2 vUV;
void main() {
  vec2 p = vUV * clawDensity;
  vec2 distanceToLine = abs(fract(p - .5) - .5) / max(fwidth(p), vec2(.0001));
  vec2 line = 1. - smoothstep(vec2(.35), vec2(.85), distanceToLine);
  float mask = max(line.x, line.y);
  gl_FragColor = vec4(mix(uBodyColor, uLineColor, mask), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;async function k(n,l){const e=await fetch(n);if(!e.ok)throw new Error(`T\xE9l\xE9chargement impossible : ${n} (${e.status})`);const s=Number(e.headers.get("content-length"))||0,u=e.body.getReader(),a=[];let r=0;for(;;){const{done:m,value:o}=await u.read();if(m)break;a.push(o),r+=o.byteLength,l?.(r,s)}const t=new Uint8Array(r);let d=0;for(const m of a)t.set(m,d),d+=m.byteLength;if(t[0]===31&&t[1]===139){if(typeof DecompressionStream>"u")throw new Error("Ce navigateur ne prend pas en charge la d\xE9compression gzip.");return new Response(new Blob([t]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()}return t.buffer}async function I(n,l){const e=[{loaded:0,total:0},{loaded:0,total:0}],s=()=>{const r=e[0].loaded+e[1].loaded,t=e[0].total+e[1].total;t>0&&l?.(Math.min(.99,r/t))},[u,a]=await Promise.all([k(`${n}mesh.bin.gz`,(r,t)=>{e[0].loaded=r,e[0].total=t,s()}),k(`${n}motion.bin.gz`,(r,t)=>{e[1].loaded=r,e[1].total=t,s()})]);return l?.(1),{staticBuf:u,animBuf:a}}function O(n,l,e,s){const u=e.length,a=new Float32Array(s*u*3),[r,t,d]=l.min,[m,o,c]=l.step;for(let f=0;f<s;f++){const g=f*l.sourceVertices*3,b=f*u*3;for(let v=0,y=b;v<u;v++,y+=3){const h=g+e[v];a[y]=r+n[h]*m,a[y+1]=t+n[h+1]*o,a[y+2]=d+n[h+2]*c}}return a}function z(n,l,e){const s=e*l.sourceVertices*3,u=new Uint8Array(n,l.positionOffset,s*2),a=new Uint16Array(s),r=l.sourceVertices;for(let t=0;t<e;t++)for(let d=0;d<3;d++){const m=(t*3+d)*r,o=m+s;let c=0;for(let f=0,g=t*r*3+d;f<r;f++,g+=3)c=c+u[m+f]+u[o+f]*256&65535,a[g]=c}return a}function T(n,l){const e=l.sourceVertices,s=new Int8Array(n,l.normalOffset,e*3),u=new Int16Array(e*3);for(let a=0;a<3;a++){const r=a*e;let t=0;for(let d=0,m=a;d<e;d++,m+=3)t=t+s[r+d]&255,u[m]=t>127?t-256:t}return u}function Z(n,l){const e=new i.Group;e.name="cheetah",l.add(e);const s={uBodyColor:{value:new i.Color("#070b14")},uLineColor:{value:new i.Color("#ffffff")}},u=new i.ShaderMaterial({uniforms:{...s,spatialSpacing:{value:new i.Vector3(.01,.015,.01)},spatialPhase:{value:new i.Vector3(.0017006996425669063,.013380215495990055,.007386928727386883)},lineWidth:{value:B.lineWidth}},vertexShader:V,fragmentShader:D,side:i.DoubleSide}),a=new i.ShaderMaterial({uniforms:{...s,clawDensity:{value:new i.Vector2(144,32)}},vertexShader:V,fragmentShader:_,side:i.DoubleSide}),r=B.meshes.map(o=>{const[c,f,g,b]=o.attrs,v=new Uint32Array(n.staticBuf,c[0],c[1]/4),y=new Uint32Array(v.length);for(let p=0;p<v.length;p++)y[p]=v[p]*3;const h=new i.BufferGeometry;h.setAttribute("position",new i.BufferAttribute(new Float32Array(o.vertices*3),3).setUsage(i.DynamicDrawUsage)),h.setAttribute("uv",new i.BufferAttribute(new Float32Array(n.staticBuf,f[0],f[1]/4),2)),h.setAttribute("headMask",new i.BufferAttribute(new Float32Array(n.staticBuf,g[0],g[1]/4),1)),h.setIndex(new i.BufferAttribute(new Uint32Array(n.staticBuf,b[0],b[1]/4),1));const L=new i.Mesh(h,o.name.includes("Claw")?a:u);L.name=o.name,L.frustumCulled=!1,e.add(L);const x=O(z(n.animBuf,o,B.frames),o,y,B.frames),P=new Float32Array(x.buffer,x.byteOffset,o.vertices*3);h.setAttribute("gridPosition",new i.BufferAttribute(P,3));const G=T(n.animBuf,o),w=new Float32Array(o.vertices*3);for(let p=0;p<v.length;p++)for(let A=0;A<3;A++)w[p*3+A]=G[v[p]*3+A]/127;return h.setAttribute("gridNormal",new i.BufferAttribute(w,3)),{cfg:o,ids:v,geometry:h,framesBuf:x}});function t(o){let c=0;for(;c<M.length-2&&(c+1)/24<o;)c++;const f=Math.min(1,Math.max(0,(o-c/24)*24));return M[c]+(M[c+1]-M[c])*f}let d=-1;const m={root:e,rootZ:0,setTheme(o){s.uBodyColor.value.set(o.body),s.uLineColor.value.set(o.line)},update(o,c=!1){const f=Math.min(o*U,U-1e-5);m.rootZ=t(f),e.position.set(0,S,m.rootZ+N);const g=c?5.4:(performance.now()/1000*14)%B.cycleFrames;if(Math.abs(g-d)>1e-5||d<0){d=g;const b=Math.min(Math.floor(g),B.frames-2),v=b+1,y=g-b;for(const{cfg:h,ids:L,geometry:x,framesBuf:P}of r){const G=x.attributes.position.array,w=L.length*3,p=P.subarray(b*w,b*w+w);if(y===0)G.set(p);else{const A=P.subarray(v*w,v*w+w);for(let C=0;C<w;C++)G[C]=p[C]+(A[C]-p[C])*y}x.attributes.position.needsUpdate=!0}}return F(o,0,R.roadFadeEnd)}};return m}export{Z as createCheetah,I as loadCheetah};
