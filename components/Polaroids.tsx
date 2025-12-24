
import React, { useMemo, useRef, Suspense } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useTexture, Html } from '@react-three/drei';
import { POLAROID_COUNT } from '../constants';

interface Props {
  progress: React.MutableRefObject<number>;
}

const PolaroidItem: React.FC<{ index: number; progress: React.MutableRefObject<number> }> = ({ index, progress }) => {
  const meshRef = useRef<THREE.Group>(null!);
  
  // Use a pool of unique images (e.g., 12) instead of 60 to prevent rate-limiting and 429 errors
  const imageIndex = index % 12;
  const texture = useTexture(`https://picsum.photos/seed/holiday${imageIndex}/400/500`);

  const [chaosPos, targetPos, rotation] = useMemo(() => {
    const h = Math.random() * 11;
    // Tighter radius for polaroids to keep them closer to the needles
    const r = (12 - h) * 0.35 + 0.1;
    const a = (index / POLAROID_COUNT) * Math.PI * 2 + Math.random();
    
    return [
      [(Math.random() - 0.5) * 50, (Math.random() - 0.5) * 50, (Math.random() - 0.5) * 50],
      [Math.cos(a) * r, h - 5.5, Math.sin(a) * r],
      [0, -a + Math.PI / 2, 0]
    ];
  }, [index]);

  useFrame(() => {
    if (meshRef.current) {
      const lerpVal = THREE.MathUtils.smoothstep(progress.current, 0, 1);
      meshRef.current.position.set(
        THREE.MathUtils.lerp(chaosPos[0], targetPos[0], lerpVal),
        THREE.MathUtils.lerp(chaosPos[1], targetPos[1], lerpVal),
        THREE.MathUtils.lerp(chaosPos[2], targetPos[2], lerpVal)
      );
      meshRef.current.rotation.y = THREE.MathUtils.lerp(0, rotation[1], lerpVal);
      meshRef.current.scale.setScalar(THREE.MathUtils.lerp(2, 0.5, lerpVal));
    }
  });

  return (
    <group ref={meshRef}>
      {/* Frame */}
      <mesh position={[0, 0, -0.01]}>
        <planeGeometry args={[1.2, 1.4]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
      </mesh>
      {/* Image */}
      <mesh position={[0, 0.1, 0.01]}>
        <planeGeometry args={[1.1, 1.1]} />
        <meshStandardMaterial map={texture} />
      </mesh>
    </group>
  );
};

// Fallback component for a single polaroid if texture fails to load
const PolaroidPlaceholder: React.FC<{ index: number; progress: React.MutableRefObject<number> }> = ({ index, progress }) => {
  const meshRef = useRef<THREE.Group>(null!);
  
  const [chaosPos, targetPos, rotation] = useMemo(() => {
    const h = Math.random() * 11;
    const r = (12 - h) * 0.35 + 0.1;
    const a = (index / POLAROID_COUNT) * Math.PI * 2 + Math.random();
    return [
      [(Math.random() - 0.5) * 50, (Math.random() - 0.5) * 50, (Math.random() - 0.5) * 50],
      [Math.cos(a) * r, h - 5.5, Math.sin(a) * r],
      [0, -a + Math.PI / 2, 0]
    ];
  }, [index]);

  useFrame(() => {
    if (meshRef.current) {
      const lerpVal = THREE.MathUtils.smoothstep(progress.current, 0, 1);
      meshRef.current.position.set(
        THREE.MathUtils.lerp(chaosPos[0], targetPos[0], lerpVal),
        THREE.MathUtils.lerp(chaosPos[1], targetPos[1], lerpVal),
        THREE.MathUtils.lerp(chaosPos[2], targetPos[2], lerpVal)
      );
      meshRef.current.rotation.y = THREE.MathUtils.lerp(0, rotation[1], lerpVal);
      meshRef.current.scale.setScalar(THREE.MathUtils.lerp(2, 0.5, lerpVal));
    }
  });

  return (
    <group ref={meshRef}>
      <mesh position={[0, 0, -0.01]}>
        <planeGeometry args={[1.2, 1.4]} />
        <meshStandardMaterial color="#EEEEEE" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.1, 0.01]}>
        <planeGeometry args={[1.1, 1.1]} />
        <meshStandardMaterial color="#CCCCCC" />
      </mesh>
    </group>
  );
};

const Polaroids: React.FC<Props> = ({ progress }) => {
  return (
    <group>
      {Array.from({ length: POLAROID_COUNT }).map((_, i) => (
        <Suspense key={i} fallback={<PolaroidPlaceholder index={i} progress={progress} />}>
          <PolaroidItem index={i} progress={progress} />
        </Suspense>
      ))}
    </group>
  );
};

export default Polaroids;
