export interface Disk {
  id: number;
  width: number; // Percentage or relative unit
  color: string;
}

export type Tower = Disk[];

export interface GameState {
  towers: [Tower, Tower, Tower];
  moves: number;
  won: boolean;
  diskCount: number;
}

const COLORS = [
  "bg-red-500", "bg-orange-500", "bg-yellow-500", "bg-green-500", "bg-teal-500",
  "bg-blue-500", "bg-indigo-500", "bg-purple-500", "bg-pink-500", "bg-rose-500"
];

export const initializeGame = (diskCount: number): GameState => {
  const tower1: Disk[] = [];
  for (let i = diskCount; i >= 1; i--) {
    // 调整宽度计算逻辑，确保最大宽度不超过容器限制
    // 最小宽度 30%，最大宽度 90%
    // (i / diskCount) 的范围是 1/N 到 1
    // 所以宽度范围是 30% + (1/N * 60)% 到 90%
    const minWidth = 30;
    const maxWidth = 90;
    const widthStep = (maxWidth - minWidth) / (diskCount - 1 || 1);
    
    tower1.push({
      id: i,
      width: minWidth + (i - 1) * widthStep,
      color: COLORS[(i - 1) % COLORS.length],
    });
  }

  return {
    towers: [tower1, [], []],
    moves: 0,
    won: false,
    diskCount,
  };
};

export const canMove = (fromTower: Tower, toTower: Tower): boolean => {
  if (fromTower.length === 0) return false;
  if (toTower.length === 0) return true;
  
  const diskToMove = fromTower[fromTower.length - 1];
  const topDisk = toTower[toTower.length - 1];
  
  return diskToMove.id < topDisk.id;
};

export const moveDisk = (state: GameState, fromIndex: number, toIndex: number): GameState => {
  if (fromIndex === toIndex) return state;
  
  const newTowers = [...state.towers] as [Tower, Tower, Tower];
  // Deep copy towers involved
  newTowers[fromIndex] = [...state.towers[fromIndex]];
  newTowers[toIndex] = [...state.towers[toIndex]];

  if (canMove(newTowers[fromIndex], newTowers[toIndex])) {
    const disk = newTowers[fromIndex].pop()!;
    newTowers[toIndex].push(disk);
    
    const won = newTowers[2].length === state.diskCount;
    
    return {
      ...state,
      towers: newTowers,
      moves: state.moves + 1,
      won,
    };
  }
  
  return state;
};