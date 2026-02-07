
import React, { useEffect, useRef, useState } from 'react';
import { initHandDetection, detectGestures } from '../services/handDetection';
import { GestureType } from '../types';

interface Props {
  onGesture: (gesture: GestureType, position: { x: number, y: number } | null) => void;
}

const HandTracker: React.FC<Props> = ({ onGesture }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const lastGestureRef = useRef<GestureType>('NONE');
  const frameCountRef = useRef(0);

  useEffect(() => {
    let detector: any;
    let animationId: number;

    const setup = async () => {
      try {
        detector = await initHandDetection();
        
        const constraints = {
          video: { 
            width: { ideal: 640 }, 
            height: { ideal: 480 },
            facingMode: 'user'
          }
        };

        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          // Wait for metadata to be loaded so videoWidth/Height are available
          videoRef.current.onloadedmetadata = () => {
            videoRef.current?.play().catch(console.error);
            setLoading(false);
          };
        }
        
        detect();
      } catch (err: any) {
        console.error("Initialization failed:", err);
        setError(err.name === 'NotAllowedError' ? "CAMERA ACCESS DENIED" : "AI INITIALIZATION FAILED");
        setLoading(false);
      }
    };

    const detect = () => {
      if (videoRef.current && detector && videoRef.current.readyState >= 2) {
        // Critical Fix: Only detect if video has actual dimensions to avoid MediaPipe ROI error
        if (videoRef.current.videoWidth > 0 && videoRef.current.videoHeight > 0) {
          const startTimeMs = performance.now();
          try {
            const results = detector.detectForVideo(videoRef.current, startTimeMs);
            
            // Fixed: gesture is now GestureType because detectGestures return type was corrected
            const gesture = detectGestures(results.worldLandmarks);
            const screenLandmarks = results.landmarks;

            let pos = null;
            if (screenLandmarks && screenLandmarks[0]) {
                // Invert X for mirror display, normalized 0-1
                pos = { x: 1 - screenLandmarks[0][8].x, y: screenLandmarks[0][8].y };
            }

            // Debounce / Continuity Check (require 5 consecutive frames)
            if (gesture === lastGestureRef.current) {
                frameCountRef.current++;
            } else {
                frameCountRef.current = 0;
                lastGestureRef.current = gesture;
            }

            if (frameCountRef.current > 5) {
                onGesture(gesture, pos);
            }
          } catch (e) {
            console.warn("Detection cycle skipped:", e);
          }
        }
      }
      animationId = requestAnimationFrame(detect);
    };

    setup();

    return () => {
      cancelAnimationFrame(animationId);
      if (videoRef.current?.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
      }
    };
  }, [onGesture]);

  return (
    <div className="fixed bottom-4 right-4 z-50 overflow-hidden rounded-2xl border-2 border-pink-500/30 bg-black/50 shadow-2xl backdrop-blur-md">
      <video
        ref={videoRef}
        className="h-32 w-48 -scale-x-100 object-cover opacity-70"
        muted
        playsInline
      />
      {loading && !error && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80">
          <div className="text-[10px] text-pink-300 animate-pulse tracking-widest">
            LOADING AI...
          </div>
        </div>
      )}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-red-900/40 p-2 text-center">
          <div className="text-[9px] text-red-200 font-bold leading-tight">
            {error}
          </div>
        </div>
      )}
    </div>
  );
};

export default HandTracker;
