"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import type { Group } from "three";

function OrbitModel() {
  const group = useRef<Group>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setReducedMotion(preference.matches);
    syncPreference();
    preference.addEventListener("change", syncPreference);
    return () => preference.removeEventListener("change", syncPreference);
  }, []);

  useFrame((_, delta) => {
    if (group.current && !reducedMotion) group.current.rotation.z += delta * 0.035;
  });

  return (
    <group ref={group} rotation={[0.58, 0.2, 0.35]}>
      <mesh>
        <torusGeometry args={[1.04, 0.008, 6, 96]} />
        <meshBasicMaterial color="#8f86ff" transparent opacity={0.38} />
      </mesh>
      <mesh rotation={[0.8, 0, 0.7]}>
        <torusGeometry args={[1.3, 0.006, 6, 96]} />
        <meshBasicMaterial color="#65d9e7" transparent opacity={0.28} />
      </mesh>
      <mesh position={[0.98, 0.12, 0.08]}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshBasicMaterial color="#9beaf0" />
      </mesh>
      <mesh position={[-0.86, -0.22, -0.05]}>
        <sphereGeometry args={[0.025, 10, 10]} />
        <meshBasicMaterial color="#b4a1ff" />
      </mesh>
    </group>
  );
}

export default function OrbitDepth() {
  return (
    <Canvas
      aria-hidden="true"
      camera={{ position: [0, 0, 3.8], fov: 48 }}
      dpr={[1, 1.15]}
      fallback={null}
      gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}
    >
      <OrbitModel />
    </Canvas>
  );
}
