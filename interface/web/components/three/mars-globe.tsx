"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame, type ThreeElements } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import * as THREE from "three";

function MarsSurface(props: ThreeElements["mesh"]) {
  const meshRef = useRef<THREE.Mesh>(null);

  const texture = useMemo(() => {
    const size = 1024;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size / 2;
    const ctx = canvas.getContext("2d")!;

    // Base gradient — Mars rust palette
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, "#7a2210");
    grad.addColorStop(0.3, "#c44020");
    grad.addColorStop(0.55, "#ff5a2a");
    grad.addColorStop(0.8, "#a82c10");
    grad.addColorStop(1, "#5a1808");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Polar caps
    ctx.fillStyle = "rgba(230, 230, 240, 0.55)";
    ctx.beginPath();
    ctx.ellipse(canvas.width / 2, 6, canvas.width / 2, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(220, 220, 235, 0.4)";
    ctx.beginPath();
    ctx.ellipse(canvas.width / 2, canvas.height - 6, canvas.width / 2, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Procedural noise — craters and dark plains
    for (let i = 0; i < 2200; i++) {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      const r = Math.random() * 14 + 1;
      const dark = Math.random() < 0.55;
      const a = Math.random() * 0.35 + 0.05;
      ctx.fillStyle = dark
        ? `rgba(40, 14, 6, ${a})`
        : `rgba(255, 160, 100, ${a * 0.6})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Large dark maria
    for (let i = 0; i < 14; i++) {
      const x = Math.random() * canvas.width;
      const y = canvas.height * (0.25 + Math.random() * 0.5);
      const r = 40 + Math.random() * 80;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(30, 10, 5, 0.55)");
      g.addColorStop(1, "rgba(30, 10, 5, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Olympus Mons-style bright spot
    const ox = canvas.width * 0.32;
    const oy = canvas.height * 0.5;
    const og = ctx.createRadialGradient(ox, oy, 0, ox, oy, 70);
    og.addColorStop(0, "rgba(255, 200, 140, 0.55)");
    og.addColorStop(0.6, "rgba(255, 120, 60, 0.18)");
    og.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = og;
    ctx.beginPath();
    ctx.arc(ox, oy, 70, 0, Math.PI * 2);
    ctx.fill();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, []);

  useFrame((_, delta) => {
    if (meshRef.current) meshRef.current.rotation.y += delta * 0.08;
  });

  return (
    <mesh ref={meshRef} {...props}>
      <sphereGeometry args={[2, 96, 96]} />
      <meshStandardMaterial
        map={texture}
        roughness={0.95}
        metalness={0.05}
        emissive={new THREE.Color("#3a0d04")}
        emissiveIntensity={0.18}
      />
    </mesh>
  );
}

function Atmosphere() {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  useFrame(({ clock }) => {
    if (matRef.current) matRef.current.uniforms.uTime.value = clock.elapsedTime;
  });
  return (
    <mesh scale={1.06}>
      <sphereGeometry args={[2, 64, 64]} />
      <shaderMaterial
        ref={matRef}
        transparent
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={{
          uColor: { value: new THREE.Color("#ff7a3d") },
          uTime: { value: 0 },
        }}
        vertexShader={`
          varying vec3 vNormal;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          varying vec3 vNormal;
          uniform vec3 uColor;
          uniform float uTime;
          void main() {
            float intensity = pow(0.62 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.4);
            float shimmer = 0.92 + 0.08 * sin(uTime * 0.6);
            gl_FragColor = vec4(uColor, intensity * shimmer);
          }
        `}
      />
    </mesh>
  );
}

function OrbitRing({ radius, color, opacity }: { radius: number; color: string; opacity: number }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_, d) => {
    if (ref.current) ref.current.rotation.z += d * 0.05;
  });
  return (
    <mesh ref={ref} rotation={[Math.PI / 2.3, 0, 0]}>
      <ringGeometry args={[radius, radius + 0.012, 128]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} side={THREE.DoubleSide} />
    </mesh>
  );
}

function Satellite({ radius, speed, color }: { radius: number; speed: number; color: string }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime * speed;
    ref.current.position.set(
      Math.cos(t) * radius,
      Math.sin(t * 0.7) * radius * 0.18,
      Math.sin(t) * radius
    );
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.045, 12, 12]} />
      <meshBasicMaterial color={color} />
    </mesh>
  );
}

export function MarsGlobe() {
  return (
    <Canvas
      camera={{ position: [0, 0.4, 6], fov: 45 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.18} />
      <directionalLight position={[5, 3, 5]} intensity={1.6} color="#ffd8b0" />
      <directionalLight position={[-4, -2, -3]} intensity={0.3} color="#3060ff" />

      <Stars radius={50} depth={40} count={2200} factor={3} fade speed={0.4} />

      <group rotation={[0.12, 0, 0]}>
        <MarsSurface />
        <Atmosphere />
        <OrbitRing radius={2.6} color="#00e5ff" opacity={0.28} />
        <OrbitRing radius={3.0} color="#ff4d1a" opacity={0.18} />
        <Satellite radius={2.6} speed={0.6} color="#00e5ff" />
        <Satellite radius={3.0} speed={-0.4} color="#ff7a3d" />
      </group>
    </Canvas>
  );
}
