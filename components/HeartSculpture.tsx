
import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { INSTANCE_COUNT, getHeartPoint, COLORS } from '../constants';
import { AppState } from '../types';

interface Props {
  appState: AppState;
  cursorPos: { x: number, y: number } | null;
  isRebirthing?: boolean;
}

const HeartSculpture: React.FC<Props> = ({ appState, cursorPos, isRebirthing }) => {
  const InstancedMesh = 'instancedMesh' as any;
  const OctahedronGeometry = 'octahedronGeometry' as any;
  const MeshStandardMaterial = 'meshStandardMaterial' as any;
  const IcosahedronGeometry = 'icosahedronGeometry' as any;
  const TetrahedronGeometry = 'tetrahedronGeometry' as any;
  const PointLight = 'pointLight' as any;

  const meshRef = useRef<THREE.InstancedMesh>(null);
  const sparklesRef = useRef<THREE.InstancedMesh>(null);
  const orbitRef = useRef<THREE.InstancedMesh>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  const data = useMemo(() => {
    const points = [];
    for (let i = 0; i < INSTANCE_COUNT; i++) {
      const t = Math.random() * Math.PI * 2;
      const u = (Math.random() - 0.5) * 2;
      const heartPos = getHeartPoint(t, u);
      
      const scatterPos = new THREE.Vector3(
        (Math.random() - 0.5) * 45,
        (Math.random() - 0.5) * 45,
        (Math.random() - 0.5) * 45
      );

      points.push({
        heart: heartPos,
        scatter: scatterPos,
        currentPos: scatterPos.clone(),
        phase: Math.random() * Math.PI * 2,
        speed: 0.5 + Math.random(),
      });
    }
    return points;
  }, []);

  useFrame((state) => {
    if (!meshRef.current || !sparklesRef.current || !orbitRef.current) return;

    const time = state.clock.getElapsedTime();
    
    // 正常心跳
    let beat = Math.sin(time * 3) * 0.08 + 1;
    
    // 如果正在重聚 (isRebirthing)，實作雙重強力跳動
    if (isRebirthing) {
        // 使用特殊的 sine 波形產生兩次脈衝
        const rebirthTime = (time * 6) % (Math.PI * 2);
        const doublePulse = Math.max(0, Math.sin(rebirthTime)) * 0.4;
        beat = 1 + doublePulse;
    }
    
    let pulseFactor = (Math.sin(time * 5) + 1) * 0.5;
    if (appState === AppState.CONFESS) pulseFactor = Math.abs(Math.sin(time * 15));

    data.forEach((p, i) => {
      let targetPos = p.heart;
      let targetScale = 0.08;

      if (appState === AppState.SCATTER) {
        targetPos = p.scatter;
        targetScale = 0.04;
      } else if (appState === AppState.HEART || appState === AppState.HOLD || appState === AppState.CONFESS) {
        targetPos = p.heart.clone().multiplyScalar(beat);
        
        if (appState === AppState.CONFESS) {
           const explode = Math.sin(time * 8 - p.heart.length() * 1.5);
           if (explode > 0.6) {
               targetPos.add(p.heart.clone().normalize().multiplyScalar(explode * 3));
           }
        }
      }

      // 粒子過渡平滑度
      const lerpSpeed = appState === AppState.SCATTER ? 0.04 : 0.08;
      p.currentPos.lerp(targetPos, lerpSpeed);

      dummy.position.copy(p.currentPos);
      dummy.scale.setScalar(targetScale);
      dummy.rotation.set(time * p.speed, time * p.speed * 0.5, 0);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);

      if (i < 500) {
        const sparklePos = p.heart.clone().multiplyScalar(beat * 1.15);
        dummy.position.copy(sparklePos);
        dummy.scale.setScalar(0.12 * (pulseFactor + 0.3));
        dummy.updateMatrix();
        sparklesRef.current!.setMatrixAt(i, dummy.matrix);
      }

      if (i < 300) {
          const orbitT = (time * 0.4) + (i / 300) * Math.PI * 2;
          const radius = 8;
          const orbitPos = new THREE.Vector3(
              Math.cos(orbitT) * radius,
              Math.sin(orbitT) * radius,
              Math.cos(orbitT * 0.7) * 3
          );
          dummy.position.copy(orbitPos);
          dummy.scale.setScalar(0.06);
          dummy.updateMatrix();
          orbitRef.current!.setMatrixAt(i, dummy.matrix);
      }
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
    sparklesRef.current.instanceMatrix.needsUpdate = true;
    orbitRef.current.instanceMatrix.needsUpdate = true;

    if (appState === AppState.HOLD && cursorPos) {
        meshRef.current.rotation.y = THREE.MathUtils.lerp(meshRef.current.rotation.y, (cursorPos.x - 0.5) * 8, 0.1);
        meshRef.current.rotation.x = THREE.MathUtils.lerp(meshRef.current.rotation.x, (cursorPos.y - 0.5) * 4, 0.1);
    } else {
        meshRef.current.rotation.y += 0.003;
    }
  });

  return (
    <>
      <InstancedMesh ref={meshRef} args={[undefined, undefined, INSTANCE_COUNT]}>
        <OctahedronGeometry args={[1, 0]} />
        <MeshStandardMaterial 
            color={COLORS.primary} 
            emissive={COLORS.primary} 
            emissiveIntensity={1.8} 
            metalness={0.7} 
            roughness={0.1} 
        />
      </InstancedMesh>

      <InstancedMesh ref={sparklesRef} args={[undefined, undefined, 500]}>
        <IcosahedronGeometry args={[1, 0]} />
        <MeshStandardMaterial 
            color={COLORS.white} 
            emissive={COLORS.accent} 
            emissiveIntensity={2.5} 
        />
      </InstancedMesh>

      <InstancedMesh ref={orbitRef} args={[undefined, undefined, 300]}>
        <TetrahedronGeometry args={[1, 0]} />
        <MeshStandardMaterial 
            color={COLORS.white} 
            transparent 
            opacity={0.4} 
        />
      </InstancedMesh>

      <PointLight position={[0, 0, 0]} color={COLORS.rim} intensity={12} distance={15} />
      <PointLight position={[5, 5, 5]} color={COLORS.accent} intensity={6} />
    </>
  );
};

export default HeartSculpture;
