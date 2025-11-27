export interface MoleHole {
  id: number;
  hasMole: boolean;
  isHit: boolean; // Visual feedback for hit
}

export const GRID_SIZE = 9; // 3x3 grid
export const GAME_DURATION = 30; // seconds

export const initializeGrid = (): MoleHole[] => {
  return Array.from({ length: GRID_SIZE }, (_, i) => ({
    id: i,
    hasMole: false,
    isHit: false,
  }));
};

export const getRandomHoleIndex = (excludeIndex: number | null): number => {
  let index;
  do {
    index = Math.floor(Math.random() * GRID_SIZE);
  } while (index === excludeIndex);
  return index;
};

// Calculate mole duration based on score to increase difficulty
export const getMoleDuration = (score: number): number => {
  const baseDuration = 1000;
  const minDuration = 400;
  const reduction = score * 20; // Reduce 20ms per point
  return Math.max(minDuration, baseDuration - reduction);
};