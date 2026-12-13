import * as THREE from 'three';

const root=document.querySelector('#game');
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x9bb4c2); scene.fog=new THREE.Fog(0x9bb4c2,38,105);
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,180);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7)); renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.outputColorSpace=THREE.SRGBColorSpace;
root.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xeaf5ff,0x68705c,2.1));
const sun=new THREE.DirectionalLight(0xfff0d7,2.2); sun.position.set(-18,30,16); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-38; sun.shadow.camera.right=38; sun.shadow.camera.top=38; sun.shadow.camera.bottom=-38; scene.add(sun);
const mat=(c,r=.8,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const concrete=mat(0x737e83), wall=mat(0x9ba9ad), steel=mat(0x344956,.55,.65), yellow=mat(0xf4ad2f,.5,.2), dark=mat(0x18252b), wood=mat(0xa76d3b), white=mat(0xe8ece9), green=mat(0x73bd68);
function box(parent,x,y,z,w,h,d,material,cast=true){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;parent.add(o);return o}
function cylinder(parent,x,y,z,rt,rb,h,material,seg=16){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),material);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o}
const floor=box(scene,0,-.25,0,62,.5,62,concrete,false);
const grid=new THREE.GridHelper(60,60,0x9eaaa9,0x879394);grid.position.y=.012;scene.add(grid);
// warehouse shell and roof beams
box(scene,0,7,-24,54,14,1,wall);box(scene,-27,7,0,1,14,49,wall);box(scene,27,7,0,1,14,49,wall);
for(let x=-24;x<=24;x+=12)box(scene,x,13.7,0,.35,.35,48,steel);
for(let z=-20;z<=20;z+=10)box(scene,0,13.4,z,52,.25,.3,steel);
for(let x=-24;x<=24;x+=6){box(scene,x,6.8,-23.35,.25,13.5,.2,steel);}
// loading dock doors
for(let x of [-17,-6,6,17]){box(scene,x,3,-23.35,5.2,6.1,.25,dark);box(scene,x,3,-23.15,4.4,5.2,.1,mat(0x687d88));for(let y=.8;y<5.5;y+=.8)box(scene,x,y,-23.05,4.2,.06,.12,steel);}
// rack systems
const rackPallets=[];
function makeRack(x,z,rows=3){for(let y=0;y<rows;y++){const level=1.15+y*2.35;box(scene,x,level,z,7,.12,1.6,steel);for(let dx of [-3.35,3.35])box(scene,x+dx,level/2,z,.18,level,1.7,yellow);for(let dx of [-2.2,0,2.2]){const p=createPallet(x+dx,level+.18,z, y===0?0xa56b3b:0x8b9caa);rackPallets.push(p);}}}
function createPallet(x,y,z,color=0xa56b3b){const g=new THREE.Group();g.position.set(x,y,z);box(g,0,0,0,1.35,.18,1.15,mat(color));for(let dx of [-.43,0,.43])box(g,dx,-.13,0,.16,.12,1.1,wood);const cargo=box(g,0,.65,0,1.12,1.1,.92,mat(0xc6a77b));g.userData.cargo=cargo;scene.add(g);return g;}
for(let x of [-19,-9,9,19])for(let z of [-13,-4,5,14])makeRack(x,z,3);
// safety lanes
for(let z of [-19,19]){for(let x=-24;x<25;x+=2.8)box(scene,x,.015,z,.08,.02,1.3,mat(0xf3d45d),false);}
for(let x of [-3,3])for(let z=-19;z<19;z+=2.8)box(scene,x,.018,z,1.25,.02,.08,mat(0xf3d45d),false);
// dispatch bay
const dispatch=box(scene,0,.06,20,12,.12,5,green,false);dispatch.material=mat(0x54b76a,.8);
const dispatchLabel=box(scene,0,.15,20,7,.03,2,mat(0x236b3c),false);
// target pallet
const target=createPallet(-19,.2,-13,0xd4a45f);target.userData.target=true;target.userData.delivered=false;
// forklift
const forklift=new THREE.Group();scene.add(forklift);
const chassis=box(forklift,0,.72,0,1.65,.55,2.3,yellow);
box(forklift,0,1.75,-.25,1.5,1.5,1.35,steel);
box(forklift,0,1.78,-.25,1.25,1.25,1.38,mat(0x84a5ae,.3));
box(forklift,0,2.55,-.25,1.65,.13,1.6,yellow);
for(let x of [-.86,.86])for(let z of [-.75,.75]){const w=cylinder(forklift,x,.45,z,.31,.31,.23,dark,20);w.rotation.z=Math.PI/2;const hub=cylinder(forklift,x*1.01,.45,z,.13,.13,.24,steel,16);hub.rotation.z=Math.PI/2;}
for(let x of [-.58,.58])box(forklift,x,1.45,1.05,.12,2.15, .12,steel);
const mast=box(forklift,0,1.48,1.13,1.3,2.4,.14,steel);
const forkGroup=new THREE.Group();forklift.add(forkGroup);forkGroup.position.set(0,.42,1.42);
box(forkGroup,-.42,0,.55,.18,.12,1.45,steel);box(forkGroup,.42,0,.55,.18,.12,1.45,steel);
forklift.position.set(0,0,12);
let speed=0,steer=0,joy={x:0,y:0},carrying=false,liftHeight=0,view=0,cash=Number(localStorage.whCash||5000),completed=Number(localStorage.whDone||0),day=Number(localStorage.whDay||1);
let held=null,missionDone=false;
const ui={cash:document.querySelector('#cash'),day:document.querySelector('#day'),load:document.querySelector('#loadState'),stock:document.querySelector('#stock'),speed:document.querySelector('#speed'),mission:document.querySelector('#missionText'),title:document.querySelector('#missionTitle'),progress:document.querySelector('#progress'),hint:document.querySelector('#hint')};
function refresh(){ui.cash.textContent='₹'+cash.toLocaleString('en-IN');ui.day.textContent=String(day).padStart(2,'0');ui.load.textContent=carrying?'PALLET':'EMPTY';ui.stock.textContent=(12-completed)+' pallets';ui.progress.textContent=completed+' / 1 complete';}
refresh();
function toast(s){const e=document.querySelector('#toast');e.textContent=s;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',1800);}
const start=document.querySelector('#start');start.onclick=()=>{document.querySelector('#menu').style.display='none';toast('Shift started. Find the highlighted pallet.');};
const stick=document.querySelector('#stick'),knob=document.querySelector('#knob');let pointer=null;
function setJoy(e){const r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=48,len=Math.hypot(dx,dy);if(len>max){dx*=max/len;dy*=max/len;}joy.x=dx/max;joy.y=dy/max;knob.style.transform=`translate(${dx}px,${dy}px)`;}
stick.addEventListener('pointerdown',e=>{pointer=e.pointerId;stick.setPointerCapture(pointer);setJoy(e);});
stick.addEventListener('pointermove',e=>{if(e.pointerId===pointer)setJoy(e);});
function resetJoy(){pointer=null;joy={x:0,y:0};knob.style.transform='translate(0,0)';}
stick.addEventListener('pointerup',resetJoy);stick.addEventListener('pointercancel',resetJoy);
document.querySelector('#brake').onclick=()=>{speed=0;toast('Forklift stopped');};
document.querySelector('#camera').onclick=()=>{view=(view+1)%2;toast(view?'Cab view':'Follow camera');};
document.querySelector('#lift').onclick=()=>{liftHeight=Math.min(1.55,liftHeight+.38);forkGroup.position.y=.42+liftHeight;toast('Forks raised');};
function nearTarget(){return forklift.position.distanceTo(target.position)<3.2;}
document.querySelector('#interact').onclick=()=>{
 if(!carrying){if(nearTarget()&&!target.userData.delivered&&liftHeight>.35){held=target;held.position.set(0,0,0);held.position.y=0;forkGroup.add(held);held.position.set(0,.22,.72);carrying=true;toast('Pallet picked up');}else toast('Move close to the marked pallet and raise forks');}
 else if(forklift.position.distanceTo(new THREE.Vector3(0,0,20))<5){forkGroup.remove(held);scene.add(held);held.position.set(0,.2,20);held.userData.delivered=true;carrying=false;held=null;missionDone=true;cash+=750;completed++;localStorage.whCash=cash;localStorage.whDone=completed;refresh();ui.title.textContent='TASK COMPLETE';ui.mission.textContent='Great work! Delivery completed. ₹750 added to your balance. Start the next shift to continue.';toast('DELIVERY COMPLETE +₹750');}
 else toast('Drive into the green DISPATCH zone to drop the pallet');
};
function update(dt){
 const forward=-joy.y;speed+=(forward*8-speed*2.2)*dt;speed=THREE.MathUtils.clamp(speed,-3.5,7);
 steer=THREE.MathUtils.damp(steer,joy.x,7,dt);
 forklift.rotation.y-=steer*speed*.18*dt;
 const dir=new THREE.Vector3(Math.sin(forklift.rotation.y),0,Math.cos(forklift.rotation.y));
 forklift.position.addScaledVector(dir,-speed*dt);
 forklift.position.x=THREE.MathUtils.clamp(forklift.position.x,-24,24);forklift.position.z=THREE.MathUtils.clamp(forklift.position.z,-21,22);
 if(carrying&&held){held.position.set(0,.22+liftHeight,.72);}
 ui.speed.textContent=Math.round(Math.abs(speed)*3.6)+' km/h';
 const desired=new THREE.Vector3();
 if(view===0){desired.copy(forklift.position).add(new THREE.Vector3(0,6.5,10).applyAxisAngle(new THREE.Vector3(0,1,0),forklift.rotation.y));}
 else desired.copy(forklift.position).add(new THREE.Vector3(0,2.5,3).applyAxisAngle(new THREE.Vector3(0,1,0),forklift.rotation.y));
 camera.position.lerp(desired,1-Math.exp(-4*dt));const look=forklift.position.clone().add(new THREE.Vector3(0,1,0));camera.lookAt(look);
}
const clock=new THREE.Clock();
function loop(){requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.04);update(dt);renderer.render(scene,camera);}loop();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
document.addEventListener('contextmenu',e=>e.preventDefault());
// Highlight target with pulsing beacon
const beacon=new THREE.Group();scene.add(beacon);beacon.position.set(-19,0,-13);
const ring=new THREE.Mesh(new THREE.TorusGeometry(1.3,.07,8,36),mat(0xb9f36b));ring.rotation.x=Math.PI/2;ring.position.y=.08;beacon.add(ring);
const beam=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,3.5,8),new THREE.MeshBasicMaterial({color:0xb9f36b,transparent:true,opacity:.5}));beam.position.y=2;beacon.add(beam);
function pulse(){ring.scale.setScalar(1+Math.sin(performance.now()*.003)*.08);requestAnimationFrame(pulse);}pulse();
