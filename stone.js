const fallback=e=>{console.error('3D stone failed:',e);document.body.classList.add('no3d')};
import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then(THREE=>{
const canvas=document.getElementById('stage');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
renderer.toneMapping=THREE.ACESFilmicToneMapping;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(32,1,.1,60);camera.position.z=10;

const studio=new THREE.Scene();
studio.add(new THREE.Mesh(new THREE.SphereGeometry(20,48,24),new THREE.ShaderMaterial({side:THREE.BackSide,
  vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 d;void main(){vec3 c=mix(vec3(.015,.012,.018),vec3(.3,.34,.45),smoothstep(0.,1.,d.y));c+=vec3(3.2,.12,.1)*pow(max(dot(d,normalize(vec3(.95,-.2,.15))),0.),4.);c+=vec3(1.4,.04,.07)*pow(max(dot(d,normalize(vec3(-.9,-.45,.1))),0.),5.);c+=vec3(2.2,2.,1.9)*pow(max(dot(d,normalize(vec3(-.55,.45,.7))),0.),14.);gl_FragColor=vec4(c,1.);}'})));
scene.environment=new THREE.PMREMGenerator(renderer).fromScene(studio,.015).texture;

const group=new THREE.Group();scene.add(group);
const geo=new THREE.IcosahedronGeometry(1.6,2),p=geo.attributes.position,v=new THREE.Vector3();
for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);
  const n=Math.sin(v.x*2.9+v.y*1.7)*.5+Math.sin(v.y*2.3-v.z*2.7)*.5;
  v.multiplyScalar(1+n*.22+Math.sin(v.x*7.1+v.z*5.3)*.04);v.y*=1.42;v.x*=.86;v.z*=.8;p.setXYZ(i,v.x,v.y,v.z)}
geo.computeVertexNormals();
group.add(new THREE.Mesh(geo,new THREE.MeshPhysicalMaterial({color:0x3f3a45,metalness:.95,roughness:.13,clearcoat:1,clearcoatRoughness:.05,flatShading:true,envMapIntensity:1.5})));
const edges=new THREE.LineSegments(new THREE.EdgesGeometry(geo,14),new THREE.LineBasicMaterial({color:0xff1f2a,transparent:true,opacity:.22,blending:THREE.AdditiveBlending}));
edges.scale.setScalar(1.002);group.add(edges);

const halo=new THREE.Group();group.add(halo);
for(const [r,thick,o] of [[2.75,.008,.9],[2.75,.05,.12],[3.15,.003,.35]]){
  halo.add(new THREE.Mesh(new THREE.TorusGeometry(r,thick,8,200),new THREE.MeshBasicMaterial({color:0xe0151f,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false})))}
const rim=new THREE.DirectionalLight(0xff1a24,3);rim.position.set(5,1,-4);scene.add(rim);
const cold=new THREE.DirectionalLight(0xd8d0d0,1.8);cold.position.set(-5,3,-3);scene.add(cold);

// embers drifting around the stone
const count=innerWidth<760?220:520,pos=new Float32Array(count*3);
for(let i=0;i<count;i++){pos[i*3]=(Math.random()-.5)*16;pos[i*3+1]=(Math.random()-.5)*11;pos[i*3+2]=(Math.random()-.5)*7}
const dustGeo=new THREE.BufferGeometry();dustGeo.setAttribute('position',new THREE.BufferAttribute(pos,3));
const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xff3a42,size:.028,transparent:true,opacity:.65,blending:THREE.AdditiveBlending,depthWrite:false}));
scene.add(dust);

const all=[...document.querySelectorAll('section')];
const glow=document.getElementById('glow');
function target(){const small=innerWidth<760,y=scrollY,max=document.documentElement.scrollHeight-innerHeight;
  let sections=all.filter(e=>e.offsetHeight);if(sections.length<2)sections=[sections[0],sections[0]];
  let i=0;while(i<sections.length-2&&y>=sections[i+1].offsetTop)i++;
  const a=sections[i].offsetTop,b=Math.min(sections[i+1].offsetTop,max);
  let t=Math.min(1,Math.max(0,(y-a)/Math.max(1,b-a)));t=t*t*(3-2*t);
  const read=s=>(small?s.dataset.tall:s.dataset.pose).split(',').map(Number),from=read(sections[i]),to=read(sections[i+1]);
  return from.map((n,k)=>n+(to[k]-n)*t)}
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let px=0,py=0,pose=null,last=0,clock=0;
addEventListener('pointermove',e=>{px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5});
function resize(){renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);camera.aspect=canvas.clientWidth/canvas.clientHeight;camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
function frame(ms){const dt=Math.min(.05,(ms-last)/1000);last=ms;if(!still)clock+=dt;
  const t=target();pose=pose&&!still?pose.map((n,k)=>n+(t[k]-n)*(1-Math.exp(-dt*3))):t;
  const [x,y,s,rx,ry,rz]=pose;
  const half=Math.tan(THREE.MathUtils.degToRad(16))*10*camera.aspect,gx=x*Math.min(1,half/5);
  const intro=still?1:1-Math.pow(1-Math.min(1,clock/2.4),3);
  group.position.set(gx,y+Math.sin(clock*.6)*.08,0);
  group.scale.setScalar(s*(.55+.45*intro));
  group.rotation.set(rx+(still?0:py*.3),ry+clock*.12+(still?0:px*.6)-(1-intro)*2.5,rz);
  halo.rotation.set(1.25+Math.sin(clock*.3)*.15,.25+Math.sin(clock*.23)*.2-group.rotation.y*0,clock*.15);halo.quaternion.premultiply(group.quaternion.clone().invert());
  dust.rotation.y=clock*.02+px*.08;dust.position.y=(scrollY*.0006)%1.5;
  camera.position.x=still?0:px*.35;camera.lookAt(0,0,0);
  glow.style.setProperty('--gx',(50+gx/half*50)+'%');glow.style.setProperty('--gy',(50-y*14)+'%');
  // keep text readable on phones
  const quiet=['say','offer','approach','brief','faq'].some(id=>{const r=document.getElementById(id).getBoundingClientRect();return r.top<innerHeight*.5&&r.bottom>innerHeight*.5});
  canvas.style.opacity=quiet&&innerWidth<760?.35:1;
  renderer.render(scene,camera);requestAnimationFrame(frame)}
requestAnimationFrame(frame);
}).catch(fallback);
