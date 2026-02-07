
export enum AppState {
  SCATTER = 'SCATTER',
  HEART = 'HEART',
  HOLD = 'HOLD',
  CONFESS = 'CONFESS',
  MODAL = 'MODAL'
}

export type GestureType = 'NONE' | 'THUMBS_UP' | 'V_SIGN' | 'OPEN_HAND' | 'PINCH';

export interface ParticleData {
  position: [number, number, number];
  targetPosition: [number, number, number];
  scatterPosition: [number, number, number];
  color: string;
  size: number;
  rotation: [number, number, number];
  speed: number;
}
