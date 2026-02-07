
import React, { useState, Suspense, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { EffectComposer, Bloom, Noise, Vignette } from '@react-three/postprocessing';
import HeartSculpture from './components/HeartSculpture';
import HandTracker from './components/HandTracker';
import Overlay from './components/Overlay';
import { AppState, GestureType } from './types';
import { COLORS } from './constants';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.HEART);
  const [lastGesture, setLastGesture] = useState<GestureType>('NONE');
  const [cursorPos, setCursorPos] = useState<{ x: number, y: number } | null>(null);
  const [isCooldown, setIsCooldown] = useState(false);
  const [isRebirthing, setIsRebirthing] = useState(false);

  const handleGesture = useCallback((gesture: GestureType, pos: { x: number, y: number } | null) => {
    setLastGesture(gesture);
    setCursorPos(pos);

    if (isCooldown) return;

    if (appState === AppState.MODAL && gesture !== 'V_SIGN') return;

    switch (gesture) {
      case 'V_SIGN':
        // 實作：發散 -> 重聚跳動兩次
        setIsCooldown(true);
        setAppState(AppState.SCATTER);
        
        setTimeout(() => {
          setAppState(AppState.HEART);
          setIsRebirthing(true);
          
          // 2秒後結束重聚特效與冷卻
          setTimeout(() => {
            setIsRebirthing(false);
            setIsCooldown(false);
          }, 2000);
        }, 600);
        break;
        
      case 'THUMBS_UP':
        setAppState(AppState.CONFESS);
        setIsCooldown(true);
        setTimeout(() => {
            setAppState(AppState.HEART);
            setIsCooldown(false);
        }, 3000);
        break;
        
      case 'OPEN_HAND':
        setAppState(AppState.MODAL);
        break;
        
      case 'PINCH':
        if (appState !== AppState.MODAL) {
            setAppState(AppState.HOLD);
        }
        break;
        
      case 'NONE':
        if (appState === AppState.HOLD) {
            setAppState(AppState.HEART);
        }
        break;
        
      default:
        break;
    }
  }, [appState, isCooldown]);

  const closeModal = () => {
    setAppState(AppState.HEART);
  };

  return (
    <div className="h-screen w-screen bg-[#050103] overflow-hidden">
      <Suspense fallback={<div className="flex h-full w-full items-center justify-center text-pink-500 font-mono text-sm animate-pulse uppercase tracking-[0.5em]">Initializing Romance...</div>}>
        <Canvas 
          camera={{ position: [0, 0, 15], fov: 45 }}
          dpr={[1, 2]}
        >
          {/* @ts-ignore */}
          <color attach="background" args={[COLORS.background]} />
          {/* @ts-ignore */}
          <ambientLight intensity={0.5} />
          
          <HeartSculpture 
            appState={appState} 
            cursorPos={cursorPos} 
            isRebirthing={isRebirthing}
          />

          <EffectComposer enableNormalPass={false}>
            <Bloom 
              luminanceThreshold={0.2} 
              mipmapBlur 
              intensity={2.0} // 稍微加強發光感
              radius={0.4} 
            />
            <Noise opacity={0.05} />
            <Vignette eskil={false} offset={0.1} darkness={1.1} />
          </EffectComposer>
        </Canvas>
      </Suspense>

      <HandTracker onGesture={handleGesture} />
      
      <Overlay 
        appState={appState} 
        gesture={lastGesture} 
        cursorPos={cursorPos} 
        onCloseModal={closeModal}
      />
    </div>
  );
};

export default App;
