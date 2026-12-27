import * as THREE from 'three';
import { createLifecycle } from './lifecycle.js';
import { isMotionPaused } from './motion-state.js';

export function initScene() {
  const life = createLifecycle();
  const { addEventListener, requestAnimationFrame } = life;
  let cleanup = () => {};



const canvas=document.getElementById('scene');
const dir=document.body.dataset.dir;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let paused=reduced;


if(canvas){
 try{
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:false});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
 const scene=new THREE.Scene();
 const camera=new THREE.PerspectiveCamera(40,1,.1,100);
 camera.position.set(0,0,12);
 const root=new THREE.Group();scene.add(root);

 let seed=17;
 const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
 const gauss=()=> (rnd()+rnd()+rnd()-1.5)/1.5;
 const pos=[],col=[],size=[],phase=[];
 const C=h=>new THREE.Color(h);
 function add(x,y,z,c,s=2){pos.push(x,y,z);const k=typeof c==='string'?C(c):c;col.push(k.r,k.g,k.b);size.push(s*(.65+rnd()*.7));phase.push(rnd()*6.283);}
 const mobile=innerWidth<760;
 const density=mobile?.55:1;

 const vertex=`
 attribute vec3 color;
 attribute float aSize;
 attribute float aPhase;
 uniform float uTime;
 uniform float uPixel;
 uniform float uMode;
 uniform float uScroll;
 varying vec3 vColor;
 varying float vAlpha;
 void main(){
   vec3 p=position;
   float t=uTime;
   if(uMode<.5){
     p+=vec3(sin(t*.7+aPhase),cos(t*.6+aPhase*1.3),sin(t*.5+aPhase*.7))*.025;
   }else if(uMode<1.5){
     p.y+=sin(p.x*.65+t*.65)*.16+cos(p.z*.8+t*.5)*.14;
   }else{
     p.y+=sin(p.x*.55+t*.65+p.z*.3)*.13;
     p.z+=cos(p.x*.4+t*.5)*.18;
     p.x+=sin(p.y*.7+t*.4)*.06;
   }
   vec4 mv=modelViewMatrix*vec4(p,1.0);
   gl_Position=projectionMatrix*mv;
   gl_PointSize=aSize*uPixel*(12.0/max(1.0,-mv.z))*1.35;
   vColor=color;
   vAlpha=.65+.35*sin(t*1.2+aPhase);
   
 }
 `;
 const fragment=`
 uniform float uOpacity;
 varying vec3 vColor;
 varying float vAlpha;
 void main(){
   float d=length(gl_PointCoord-.5);
   if(d>.5)discard;
   float a=1.0-smoothstep(.12,.5,d);
   gl_FragColor=vec4(pow(vColor,vec3(1.0/2.2)),a*vAlpha*uOpacity);
 }
 `;

 const uniforms={uTime:{value:0},uPixel:{value:renderer.getPixelRatio()},uMode:{value:dir==='a'?0:dir==='b'?1:2},uScroll:{value:0},uOpacity:{value:dir==='b'?1:.95}};
 
 if(dir==='a'){
   // Parent core: a structured sphere of meridians and fine particles.
   const N=Math.floor(6500*density);
   for(let i=0;i<N;i++){
     const y=1-2*(i+.5)/N, r=Math.sqrt(1-y*y), th=i*2.399963;
     const band=Math.floor(i%36);
     let x=Math.cos(th)*r,z=Math.sin(th)*r;
     if(i%3===0){const lon=band/36*Math.PI*2;const lat=Math.acos(y);x=Math.cos(lon)*Math.sin(lat);z=Math.sin(lon)*Math.sin(lat);}
     const R=1.65+gauss()*.035;
     add(x*R,y*R,z*R,rnd()>.82?'#e5d3a5':rnd()>.4?'#72e6b4':'#2d9d78',1.65);
   }
   // Inner luminous core
   for(let i=0;i<900*density;i++){
     const u=rnd()*2-1,t=rnd()*Math.PI*2,r=.65*Math.cbrt(rnd());
     add(Math.sqrt(1-u*u)*Math.cos(t)*r,u*r,Math.sqrt(1-u*u)*Math.sin(t)*r,'#b9f5d9',1.5);
   }
   const centers=[[-2.65,1.55,.25],[2.65,1.35,-.2],[.65,-2.65,.55]];
   const colors=['#8bf0c1','#e2c995','#a8d8e8'];
   centers.forEach((ct,k)=>{
     const v=new THREE.Vector3(...ct);
     // Each company is a distinct particle form.
     const count=Math.floor(1500*density);
     for(let i=0;i<count;i++){
       let x,y,z;
       if(k===0){
         const u=rnd()*2-1,t=rnd()*Math.PI*2,r=.62;
         x=Math.sqrt(1-u*u)*Math.cos(t)*r;y=u*r;z=Math.sqrt(1-u*u)*Math.sin(t)*r;
       }else if(k===1){
         const u=rnd()*Math.PI*2,w=rnd()*Math.PI*2;
         x=(.52+.2*Math.cos(w))*Math.cos(u);
         y=(.52+.2*Math.cos(w))*Math.sin(u);
         z=.2*Math.sin(w);
         const yy=y*.65-z*.76;z=y*.76+z*.65;y=yy;
       }else{
         // layered diamond
         const layer=Math.floor(rnd()*9)/8;
         const yy=-.7+layer*1.4;
         const rr=(.7-Math.abs(yy))*.9;
         const side=Math.floor(rnd()*4),f=rnd();
         const corners=[[1,0],[0,1],[-1,0],[0,-1],[1,0]];
         x=(corners[side][0]*(1-f)+corners[side+1][0]*f)*rr;
         z=(corners[side][1]*(1-f)+corners[side+1][1]*f)*rr;
         y=yy;
       }
       add(v.x+x,v.y+y,v.z+z,colors[k],1.65);
     }
     for(let i=0;i<420*density;i++){
       const t=rnd()*Math.PI*2,r=.91+gauss()*.015;
       add(v.x+Math.cos(t)*r,v.y+Math.sin(t)*r*.38,v.z+Math.sin(t)*r*.8,colors[k],1.25);
     }
     // Curved streams from the parent to each company.
     const start=v.clone().normalize().multiplyScalar(1.6);
     const mid=start.clone().lerp(v,.5);mid.z+=1.1;mid.x+=(k===1?-.3:.35);mid.y+=k===2?.1:.35;
     const curve=new THREE.QuadraticBezierCurve3(start,mid,v.clone().add(v.clone().normalize().multiplyScalar(-.7)));
     for(let i=0;i<650*density;i++){
       const p=curve.getPoint(rnd());
       add(p.x+gauss()*.045,p.y+gauss()*.045,p.z+gauss()*.045,colors[k],1.35);
     }
   });
   // Large outer orbital traces.
   for(let k=0;k<2;k++){
    for(let i=0;i<1800*density;i++){
      const t=rnd()*Math.PI*2;
      const x=Math.cos(t)*(3.55+k*.22),z=Math.sin(t)*(2.2+k*.2);
      let y=z*(k===0?.48:-.55);
      const ang=k===0?-.32:.42;
      add(x*Math.cos(ang)-y*Math.sin(ang),x*Math.sin(ang)+y*Math.cos(ang),z*.45,k===0?'#3d8e72':'#8b8064',1.15);
    }
   }
   for(let i=0;i<700*density;i++)add((rnd()-.5)*11,(rnd()-.5)*9,(rnd()-.5)*5,'#527b69',1.1);
 }

 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 g.setAttribute('aSize',new THREE.Float32BufferAttribute(size,1));
 g.setAttribute('aPhase',new THREE.Float32BufferAttribute(phase,1));
 const mat=new THREE.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,transparent:true,depthWrite:false,blending:dir==='b'?THREE.NormalBlending:THREE.AdditiveBlending});
 const points=new THREE.Points(g,mat);points.frustumCulled=false;root.add(points);

 function resize(){
   const w=canvas.clientWidth,h=canvas.clientHeight;
   if(!w||!h)return;
   renderer.setSize(w,h,false);
   camera.aspect=w/h;camera.updateProjectionMatrix();
   if(dir==='a'){
      const fit=Math.min(1,camera.aspect/1.05);
      root.scale.setScalar(1.12*fit);
   }else if(dir==='b'){
      root.scale.setScalar(camera.aspect<1?.65:camera.aspect<1.8?.9:1);
   }else{
      root.scale.set(camera.aspect<1?.32:Math.min(1,camera.aspect/1.6),camera.aspect<1?.85:1,1);
   }
 }
 const ro=new ResizeObserver(resize);ro.observe(canvas);resize();

 let mx=0,my=0,tx=0,ty=0;
 addEventListener('pointermove',e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5;},{passive:true});
 let visible=true;
 const visibility=new IntersectionObserver(es=>visible=es[0].isIntersecting);visibility.observe(canvas);
 let last=performance.now(),time=2;
 function frame(now){
   requestAnimationFrame(frame);
   const dt=Math.min(.05,(now-last)/1000);last=now;
   paused=isMotionPaused();
   if(!paused)time+=dt;
   if(!visible)return;
   mx+=(tx-mx)*.045;my+=(ty-my)*.045;
   const hero=document.getElementById('home');
   const sp=Math.min(1.5,Math.max(0,scrollY/(hero?.offsetHeight||900)));
   uniforms.uTime.value=time;uniforms.uScroll.value=paused?0:sp;
   if(dir==='a'){
      root.rotation.y=Math.sin(time*.18)*.32+mx*.35+(paused?0:sp*.7);
      root.rotation.x=Math.sin(time*.15)*.08+my*.2;
      root.rotation.z=Math.sin(time*.12)*.035;
   }else if(dir==='b'){
      root.rotation.y=Math.sin(time*.16)*.12+mx*.16;
      root.position.y=paused?0:sp*.8;
   }else{
      root.rotation.z=Math.sin(time*.15)*.045+mx*.04+(paused?0:sp*.18);
      root.rotation.x=my*.08;
      root.rotation.y=mx*.1;
   }
   renderer.render(scene,camera);
 }
 requestAnimationFrame(frame);
 canvas.dataset.ready = "true";
 cleanup=()=>{
   ro.disconnect();
   visibility.disconnect();
   g.dispose();
   mat.dispose();
   renderer.dispose();
   delete canvas.dataset.ready;
 };
 }catch(err){console.warn('Unable to initialize the animated background.',err);canvas.classList.add('fallback');}
}

  return () => { life.dispose(); cleanup(); };
}
