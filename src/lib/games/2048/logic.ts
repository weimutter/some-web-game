export type Grid = number[][];

export type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";

export interface GameState {
  grid: Grid;
  score: number;
  gameOver: boolean;
  won: boolean;
  bestScore: number;
}

const GRID_SIZE = 4;

export const initializeGame = (): GameState => {
  const grid = Array(GRID_SIZE)
    .fill(0)
    .map(() => Array(GRID_SIZE).fill(0));
  
  addRandomTile(grid);
  addRandomTile(grid);

  return {
    grid,
    score: 0,
    gameOver: false,
    won: false,
    bestScore: 0, // In a real app, load this from local storage
  };
};

const addRandomTile = (grid: Grid) => {
  const emptyCells = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (grid[r][c] === 0) {
        emptyCells.push({ r, c });
      }
    }
  }

  if (emptyCells.length > 0) {
    const { r, c } = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    grid[r][c] = Math.random() < 0.9 ? 2 : 4;
  }
};

const rotateLeft = (grid: Grid): Grid => {
  const newGrid = grid.map((row, i) =>
    row.map((val, j) => grid[j][GRID_SIZE - 1 - i])
  );
  return newGrid;
};

const rotateRight = (grid: Grid): Grid => {
  const newGrid = grid.map((row, i) =>
    row.map((val, j) => grid[GRID_SIZE - 1 - j][i])
  );
  return newGrid;
};

// Shift all tiles to the left and merge
const slideLeft = (row: number[]): { newRow: number[]; score: number } => {
  let score = 0;
  // Remove zeros
  let newRow = row.filter((val) => val !== 0);

  // Merge
  for (let i = 0; i < newRow.length - 1; i++) {
    if (newRow[i] === newRow[i + 1]) {
      newRow[i] *= 2;
      score += newRow[i];
      newRow[i + 1] = 0;
    }
  }

  // Remove zeros again after merge and pad with zeros
  newRow = newRow.filter((val) => val !== 0);
  while (newRow.length < GRID_SIZE) {
    newRow.push(0);
  }

  return { newRow, score };
};

export const moveGrid = (grid: Grid, direction: Direction): { grid: Grid; score: number; moved: boolean } => {
  let rotatedGrid = [...grid.map((row) => [...row])];
  let score = 0;

  // Rotate grid so we always slide left
  if (direction === "RIGHT") {
    rotatedGrid = rotateLeft(rotatedGrid);
    rotatedGrid = rotateLeft(rotatedGrid);
  } else if (direction === "UP") {
    rotatedGrid = rotateLeft(rotatedGrid);
  } else if (direction === "DOWN") {
    rotatedGrid = rotateRight(rotatedGrid);
  }

  let moved = false;
  const newGrid = rotatedGrid.map((row) => {
    const { newRow, score: rowScore } = slideLeft(row);
    score += rowScore;
    if (JSON.stringify(row) !== JSON.stringify(newRow)) {
      moved = true;
    }
    return newRow;
  });

  // Rotate back
  let finalGrid = newGrid;
  if (direction === "RIGHT") {
    finalGrid = rotateLeft(finalGrid);
    finalGrid = rotateLeft(finalGrid);
  } else if (direction === "UP") {
    finalGrid = rotateRight(finalGrid);
  } else if (direction === "DOWN") {
    finalGrid = rotateLeft(finalGrid);
  }

  return { grid: finalGrid, score, moved };
};

export const checkGameOver = (grid: Grid): boolean => {
  // Check for empty cells
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (grid[r][c] === 0) return false;
    }
  }

  // Check for possible merges
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const val = grid[r][c];
      if (c + 1 < GRID_SIZE && grid[r][c + 1] === val) return false;
      if (r + 1 < GRID_SIZE && grid[r + 1][c] === val) return false;
    }
  }

  return true;
};

export const checkWin = (grid: Grid): boolean => {
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (grid[r][c] === 2048) return true;
    }
  }
  return false;
};

export const spawnTile = (grid: Grid): Grid => {
    const newGrid = grid.map(row => [...row]);
    addRandomTile(newGrid);
    return newGrid;
}