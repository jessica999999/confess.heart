
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { GestureType } from '../types';

let handLandmarker: HandLandmarker | null = null;

export const initHandDetection = async () => {
  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.32/wasm"
  );
  handLandmarker = await HandLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
      delegate: "GPU"
    },
    runningMode: "VIDEO",
    numHands: 1 // 簡化為單手識別以提高穩定性
  });
  return handLandmarker;
};

// Fixed: Changed return type from string to GestureType for type compatibility
export const detectGestures = (landmarks: any[][]): GestureType => {
  if (!landmarks || landmarks.length === 0) return 'NONE';

  const hand = landmarks[0];

  const dist = (p1: any, p2: any) => Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));

  // 1. Pinch (食指與大拇指靠近)
  const pinchDist = dist(hand[4], hand[8]);
  if (pinchDist < 0.04) return 'PINCH';

  // 2. Thumbs Up (大拇指朝上，其餘手指彎曲)
  const isThumbUp = hand[4].y < hand[3].y && hand[4].y < hand[2].y &&
                    hand[8].y > hand[6].y && hand[12].y > hand[10].y && 
                    hand[16].y > hand[14].y && hand[20].y > hand[18].y;
  if (isThumbUp) return 'THUMBS_UP';

  // 3. V-Sign (食指與中指伸直，其餘彎曲)
  const isVSign = hand[8].y < hand[6].y && hand[12].y < hand[10].y &&
                  hand[16].y > hand[14].y && hand[20].y > hand[18].y &&
                  dist(hand[8], hand[12]) > 0.05;
  if (isVSign) return 'V_SIGN';

  // 4. Open Hand (所有手指伸直)
  const isOpen = hand[8].y < hand[6].y && hand[12].y < hand[10].y && 
                 hand[16].y < hand[14].y && hand[20].y < hand[18].y;
  if (isOpen) return 'OPEN_HAND';

  return 'NONE';
};
