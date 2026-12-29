"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { gsap } from "gsap";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { Mesh, OrthographicCamera } from "three";
import { Suspense, useMemo, useEffect, useRef, useState } from "react";
import { framing, tattoo, phase, timelineEnd } from "./timeline";
import { livingInk } from "./material";

type StageProps = {
  progress: number;
  onSelect: () => void;
  onNavigate: (index:number)=>void;
  onReady: () => void;
  lang?: "pl" | "en";
};

function Figure({ progress, orbit, onReady, onSelect }: Pick<StageProps, "progress" | "onReady" | "onSelect"> & { orbit: number }) {
  const {scene}=useLoader(GLTFLoader,'/forearm.glb')
  const invalidate=useThree(state=>state.invalidate)
  const paint=useMemo(livingInk,[])
  const ready=useRef(false)
  useEffect(()=>()=>paint.dispose(),[paint])
  useEffect(()=>invalidate(),[progress,orbit,invalidate])
  useFrame(()=>{
    const {angle}=framing(progress)
    const wave=gsap.utils.clamp(0,1,(progress-.36)/.235)*(1-phase(progress,.625,.74))
    paint.update(angle+orbit,wave,phase(progress,.80,1),
      phase(progress,1,1.18)-phase(progress,2.02,2.16),gsap.utils.clamp(0,1,(progress-2.31)/.29),
      phase(progress,2.85,3.085),phase(progress,3.085,3.21)-phase(progress,4.06,4.19),
      gsap.utils.clamp(0,1,(progress-4.48)/.31),phase(progress,5.18,5.47),
      gsap.utils.clamp(0,1,(progress-6.02)/(timelineEnd-6.02)))
    if(!ready.current){ready.current=true;onReady()}
  })
  return <mesh geometry={(scene.getObjectByName('Forearm') as Mesh).geometry}
    material={paint.material} onClick={onSelect} dispose={null}/>
}

type Drag = { id: number; x: number; y: number; start: number };

export default function Stage({ progress, onSelect, onNavigate, onReady, lang = "en" }: StageProps) {
  const camera = useMemo(()=>{
    const lens=new OrthographicCamera(-80,80,141,-141,1,600)
    lens.position.set(636,-1189,300)
    return Object.assign(lens,{manual:true})
  },[])
  const active=[.765,2.27,2.77,4.36,5.08,5.78].filter(cut=>progress>=cut).length
  const names=['Android',lang==='pl'?'Lider zespołów':'Engineering leadership',lang==='pl'?'Produkt':'Product','AI',lang==='pl'?'Dzielenie się wiedzą':'Sharing knowledge','Impact','Beyond Work']
  const frame=framing(progress)
  const drag = useRef<Drag | null>(null);
  const moved = useRef(false);
  const [rotation, setRotation] = useState(0);
  const angle = useRef({ y: 0 });

  function turn(value: number) {
    gsap.killTweensOf(angle.current);
    angle.current.y = gsap.utils.clamp(-0.55, 0.55, value);
    setRotation(angle.current.y);
  }

  function reset() {
    const current = angle.current;
    if (current.y === 0 || gsap.isTweening(current)) return;
    gsap.to(current, {
      y: 0,
      duration: 0.4,
      ease: "power2.out",
      onUpdate: () => setRotation(current.y),
    });
  }

  useEffect(() => {
    drag.current = null;
    reset();
  }, [progress]);

  useEffect(() => {
    const current = angle.current;
    return () => { gsap.killTweensOf(current); };
  }, []);

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={lang === "pl"
        ? "Obróć kamerę strzałkami w lewo i w prawo. Naciśnij Enter, aby poznać moją historię."
        : "Orbit the camera with the left and right arrows. Press Enter to read my story."}
      style={{ width: 800, height: 1410, transformOrigin:"0 0", transform:"scale(tan(atan2(100cqw, 800px)))", pointerEvents: "auto", touchAction: "pan-y pinch-zoom", cursor: "grab", userSelect: "none" }}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        switch (event.key) {
          case "ArrowLeft": turn(angle.current.y - Math.PI / 8); break;
          case "ArrowRight": turn(angle.current.y + Math.PI / 8); break;
          case "Home": reset(); break;
          case "Enter":
          case " ": if (!event.repeat) onSelect(); break;
          default: return;
        }
        event.preventDefault();
      }}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return;
        moved.current = false;
        drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, start: angle.current.y };
        (event.target as Element).setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        const origin = drag.current;
        if (!origin || origin.id !== event.pointerId) return;
        const dx = event.clientX - origin.x;
        const dy = event.clientY - origin.y;
        if (!moved.current) {
          if (Math.hypot(dx, dy) < 5) return;
          moved.current = true;
          if (Math.abs(dx) < Math.abs(dy)) {
            drag.current = null;
            return;
          }
        }
        event.currentTarget.style.cursor = "grabbing";
        turn(origin.start - (dx * 2.4) / event.currentTarget.getBoundingClientRect().width);
      }}
      onLostPointerCapture={(event) => {
        if (event.isPrimary) {
          drag.current = null;
          event.currentTarget.style.cursor = "grab";
        }
      }}
      onClickCapture={(event) => {
        if (event.detail && moved.current) event.stopPropagation();
      }}
    >
      <Canvas
        frameloop="demand"
        resize={{offsetSize:true,scroll:false}}
        dpr={[1, 1.25]}
        gl={{ alpha: true, antialias: true }}
        camera={camera}>
        <Suspense fallback={null}>
          <Figure onSelect={onSelect} progress={progress} orbit={rotation} onReady={onReady} />

        </Suspense>
      </Canvas>
      {progress>.21 && names.map((name,i)=>{
        const mark=tattoo(i)
        const angle=frame.angle-mark.angle+rotation
        if(Math.cos(angle)<.18) return null
        const x=mark.centre+mark.radius*Math.sin(angle)
        return <button key={i} className="spot detailSpot"
          aria-label={name} data-index={i} aria-current={i===active?"step":undefined}
          style={{left:(x-556)/160*100+'%',top:mark.y/1692*100+'%',width:(i===active?26:20)+'%'}}
          onClick={()=>i===active && progress>.48?onSelect():onNavigate(i)}/>
      })}
    </div>
  );
}
