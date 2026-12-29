import '@react-three/fiber';
import { useMemo } from 'react';
import * as THREE from 'three';

type PhoneProps = { lift: number; onSelect: () => void };

function roundedBox(width: number, height: number, radius: number, depth: number) {
  const x = -width / 2, y = -height / 2;
  const s = new THREE.Shape();
  s.moveTo(x + radius, y);
  s.lineTo(x + width - radius, y); s.quadraticCurveTo(x + width, y, x + width, y + radius);
  s.lineTo(x + width, y + height - radius); s.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  s.lineTo(x + radius, y + height); s.quadraticCurveTo(x, y + height, x, y + height - radius);
  s.lineTo(x, y + radius); s.quadraticCurveTo(x, y, x + radius, y);
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.025, bevelSegments: 3, curveSegments: 12 });
}

function screenTexture() {
  const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 1024;
  const c = canvas.getContext('2d')!;
  c.fillStyle = '#f6eee0'; c.fillRect(0, 0, 512, 1024);
  c.fillStyle = '#272625'; c.font = 'bold 24px sans-serif'; c.fillText('9:41', 35, 58);
  c.textAlign = 'center';
  c.fillStyle = '#ff4c23'; c.beginPath(); c.arc(256, 476, 102, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#272625'; c.beginPath(); c.arc(256, 452, 60, Math.PI, 0); c.lineTo(316, 470); c.lineTo(196, 470); c.closePath(); c.fill();
  c.beginPath(); c.roundRect(196, 477, 120, 71, 14); c.fill();
  c.strokeStyle = '#272625'; c.lineWidth = 6; c.beginPath(); c.moveTo(216, 410); c.lineTo(205, 391); c.moveTo(296, 410); c.lineTo(307, 391); c.stroke();
  c.fillStyle = '#f6eee0'; c.beginPath(); c.arc(232, 441, 5, 0, Math.PI * 2); c.arc(280, 441, 5, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#ff4c23'; c.beginPath(); c.roundRect(84, 735, 344, 78, 39); c.fill(); c.strokeStyle = '#f6eee0'; c.lineWidth = 9; c.beginPath(); c.moveTo(230, 774); c.lineTo(282, 774); c.moveTo(268, 760); c.lineTo(282, 774); c.lineTo(268, 788); c.stroke();
  const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export default function Phone({ lift, onSelect }: PhoneProps) {
  const screen = useMemo(screenTexture, []);
  const phone = useMemo(() => roundedBox(0.9, 1.75, 0.15, 0.07), []);
  const l = THREE.MathUtils.clamp(lift, 0, 1);
  return (
    <group>
      {l > 0.001 && <group position={[-.286+l*.158, .976-l*.042, .117+l*.14]} rotation={[0, -.45*l, -.12*l]} scale={l*.114} onClick={(event) => { event.stopPropagation(); onSelect(); }}>
        <mesh geometry={phone} castShadow><meshStandardMaterial color="#182d29" metalness={0.3} roughness={0.42} /></mesh>
        <mesh position={[0, 0, 0.105]}><planeGeometry args={[0.79, 1.59]} /><meshBasicMaterial map={screen} /></mesh>
        <mesh position={[0, 0.72, 0.11]}><circleGeometry args={[0.025, 20]} /><meshBasicMaterial color="#172b28" /></mesh>
      </group>}
    </group>
  );
}
