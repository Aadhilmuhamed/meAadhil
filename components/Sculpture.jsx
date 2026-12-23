"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { withBasePath } from "@/lib/basePath";
import { ArrowLeft, ArrowRight, Move, Pause, Play } from "lucide-react";

const forms = ["Bloom", "Knot", "Orbit"];

// Studio reflections in view space. Broad softboxes and fine grooves trace the folds.
const vertexShader = `
  varying vec3 N, V;
  varying vec2 tex;
  void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    V=-p.xyz;
    N=normalMatrix*normal;
    tex=uv;
    gl_Position=projectionMatrix*p;
  }`;
const fragmentShader = `
  varying vec3 N, V;
  varying vec2 tex;
  float band(float d,float width,float blur){
    return 1.-smoothstep(width,width+blur,abs(d));
  }
  void main(){
    vec3 n=normalize(N),v=normalize(V);
    vec3 r=reflect(-v,n);
    float edge=pow(1.-max(dot(v,n),0.),2.);
    float h=r.y*.72+r.x*.26+r.z*.13;
    float waves=tex.y*6.2831853*56.;
    float ridge=sin(waves)*(1.-smoothstep(.25,3.,fwidth(waves)));
    h+=ridge*.024;
    vec3 dark=vec3(.014,.125,.100);
    vec3 jade=vec3(.01,.65,.42);
    vec3 mint=vec3(.67,1.,.81);
    vec3 col=mix(dark,jade,smoothstep(-.64,.53,h));
    col=mix(col,mint,smoothstep(.15,.71,h));
    col=mix(col,vec3(.035,.25,.19),band(h-.04,.045,.14)*.88);
    col=mix(col,vec3(.58,.99,.54),band(h+.42,.04,.31)*(.58+.35*r.x));
    col=mix(col,mint,band(h+.65,.009,.13)*.75);
    float soft=band(r.x+r.y*.4-.48,.085,.27);
    float strip=band(r.x+r.y*.4-.68,.02,.08);
    float back=band(h-.31,.018,.08);
    col=mix(col,vec3(.97,1.,.94),clamp(soft*.52+strip*.83+back*.72,0.,1.));
    col+=ridge*.035+vec3(.02,.08,.04)*sin(tex.y*12.566);
    col*=.84+.16*n.y;
    col=mix(col,vec3(.91,1.,.94),edge*.91);
    gl_FragColor=vec4(col,1.);
  }`;

function geometry(T, index) {
  if(index===1) return new T.TorusKnotGeometry(1,.31,420,80,2,3);
  const points = Array.from({length:180},(_,i)=>{
    const a=i*Math.PI/90;
    const radius=index===0 ? 1+.23*Math.cos(5*a) : 1+.09*Math.cos(3*a);
    return new T.Vector3(radius*Math.cos(a),radius*Math.sin(a),
      index===0 ? .47*Math.sin(5*a) : .72*Math.sin(3*a));
  });
  return new T.TubeGeometry(new T.CatmullRomCurve3(points,true),420,index === 0 ? .405 : .34,96,true);
}

export default function Sculpture(){
  const mount=useRef(null);
  const api=useRef(null);
  const [active,setActive]=useState(0);
  const [paused,setPaused]=useState(false);
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    const node=mount.current;
    let cancelled=false,cleanup;
    async function start(){
      const T=await import("three");
      if(cancelled)return;
      const canvas=document.createElement("canvas");
      const context=canvas.getContext("webgl2",{alpha:true,antialias:true});
      if(!context)return;
      const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
      const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.1,30);
      camera.position.z=7;
      const material=new T.ShaderMaterial({vertexShader,fragmentShader});
      const shapes=forms.map((_,i)=>geometry(T,i));
      const pieces=shapes.map((shape,i)=>{
        shape.computeBoundingSphere();
        const obj=new T.Mesh(shape,material);
        obj.scale.setScalar(1.78/shape.boundingSphere.radius);
        obj.visible=i===0;
        scene.add(obj);
        return obj;
      });
      const media=matchMedia("(prefers-reduced-motion: reduce)");
      let stop=media.matches, visible=false, dragging=false, x=0,y=0,rx=.22,ry=-.24;
      let current=0, elapsed=0, last=0, targetX=0,targetY=0, tiltX=0,tiltY=0,mix=1;
      function draw(now){
        const dt=Math.min(.05,Math.max(0,(now-last)/1000));
        last=now;
        if(!stop&&!dragging) elapsed+=dt;
        if(elapsed>=5) change(1,false);
        mix=Math.min(1,mix+dt*2.3);
        tiltX+=(targetX-tiltX)*(1-Math.exp(-dt*7));
        tiltY+=(targetY-tiltY)*(1-Math.exp(-dt*7));
        const piece=pieces[current];
        piece.rotation.set(rx+.21*Math.sin(elapsed*.63)+tiltY,ry+.34*Math.sin(elapsed*.52)+tiltX,
          elapsed*.105+.15+Math.pow(1-mix,3)*.84);
        piece.position.y=.055*Math.sin(elapsed*1.1);
        piece.scale.setScalar((1-.32*Math.pow(1-mix,3))*1.78/piece.geometry.boundingSphere.radius);
        renderer.render(scene,camera);
      }
      function refresh(){
        last=performance.now();
        renderer.setAnimationLoop(visible&&!document.hidden&&!stop ? draw : null);
        draw(last);
      }
      function pause(value){stop=value;setPaused(value);refresh()}
      function changeMedia(){pause(media.matches)}
      function down(e){
        dragging=true;x=e.clientX;y=e.clientY;
        canvas.setPointerCapture(e.pointerId);
      }
      function move(e){
        if(dragging){
          ry+=(e.clientX-x)*.009;rx+=(e.clientY-y)*.009;
          x=e.clientX;y=e.clientY;
          if(stop)draw(performance.now());
        }else if(!stop){
          targetX=(e.offsetX/canvas.clientWidth-.5)*.38;
          targetY=(e.offsetY/canvas.clientHeight-.5)*.38;
        }
      }
      const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;refresh()});
      const resize=new ResizeObserver(()=>{renderer.setSize(node.clientWidth,node.clientHeight,false);refresh()});
      canvas.onpointerdown=down;
      canvas.onpointermove=move;
      canvas.onpointerleave=()=>{targetX=0;targetY=0};
      canvas.onlostpointercapture=()=>{dragging=false};
      node.appendChild(canvas);
      observer.observe(node);resize.observe(node);
      document.addEventListener("visibilitychange",refresh);
      media.addEventListener("change",changeMedia);
      function change(direction,redraw=true){
        pieces[current].visible=false;
        current=(current+direction+forms.length)%forms.length;
        pieces[current].visible=true;
        mix=stop?1:0;rx=.22;ry=-.24;elapsed=0;
        setActive(current);
        if(redraw)refresh();
      }
      api.current={pause,change,rotate(direction){ry+=direction*.32;draw(performance.now())}};
      setPaused(stop);setReady(true);
      cleanup=()=>{
        observer.disconnect();resize.disconnect();
        document.removeEventListener("visibilitychange",refresh);
        media.removeEventListener("change",changeMedia);
        renderer.setAnimationLoop(null);
        shapes.forEach(s=>s.dispose());material.dispose();renderer.dispose();canvas.remove();
        api.current=null;
      };
    }
    start().catch(()=>{ /* Display the CSS fallback on devices without WebGL. */ });
    return ()=>{cancelled=true;cleanup?.()};
  },[]);
  return <div className="sculpture">
    <div className="model" ref={mount} tabIndex={ready?0:-1} role="group" aria-label="3D sculpture. Drag or use left and right arrows to rotate." onKeyDown={e=>{
      if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();api.current?.rotate(e.key==="ArrowRight"?1:-1)}
    }}>
      {!ready && <div className="fallback"/>}
    </div>
    <div className="heroPortrait">
      {/* Follow the outline of the 800px portrait so the live scene shows through. */}
      <svg width="0" height="0" aria-hidden="true" style={{position:"absolute"}}>
        <defs>
          <clipPath id="portrait-outline" clipPathUnits="objectBoundingBox">
            <path transform="scale(.00125)" d="M153 800 Q153 735 140 703
              C128 648 126 565 143 527 Q151 509 174 492 L248 440
              L278 389 Q281 383 290 382 L301 363 L294 335
              Q278 331 272 307 Q266 281 275 280
              C263 235 265 203 287 178 Q295 155 325 143
              Q350 122 389 126 Q438 130 455 143 Q473 155 476 192
              Q486 219 475 251 L469 282 Q479 303 470 333
              Q480 370 461 402 Q451 425 431 440 L441 451
              Q492 462 536 484 Q568 502 574 541 L597 571
              L600 603 L627 630 Q675 671 710 714 Q730 748 721 800 Z"/>
          </clipPath>
        </defs>
      </svg>
      <Image className="heroPhoto" src={withBasePath("/assets/aadhil-linkedin.png")}
        alt="Aadhil Muhamed" width={800} height={800} preload draggable={false}/>
    </div>
    {ready&&<div className="controls">
      <button aria-label="Previous sculpture" onClick={()=>api.current.change(-1)}><ArrowLeft size={17}/></button>
      <span title="Automatically changes every 5 seconds" aria-live="polite">0{active+1} / {forms[active]}</span>
      <button aria-label="Next sculpture" onClick={()=>api.current.change(1)}><ArrowRight size={17}/></button>
      <button aria-label={paused?"Play animation":"Pause animation"} onClick={()=>api.current.pause(!paused)}>{paused?<Play size={14}/>:<Pause size={14}/>}</button>
    </div>}
    {ready&&<div className="hint"><Move size={14}/> Drag to rotate</div>}
  </div>;
}
