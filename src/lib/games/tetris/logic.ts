export const COLS = 10;
export const ROWS = 20;
export const BLOCK_SIZE = 30; // pixels, for rendering reference if needed

export type Color = string;
export type Grid = Color[][];

export interface Piece {
  shape: number[][];
  color: Color;
  x: number;
  y: number;
}

export interface GameState {
  grid: Grid;
  activePiece: Piece | null;
  score: number;
  gameOver: boolean;
  level: number;
  lines: number;
}

export const SHAPES = {
  I: {
    shape: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    color: "cyan",
  },
  J: {
    shape: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: "blue",
  },
  L: {
    shape: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: "orange",
  },
  O: {
    shape: [
      [1, 1],
      [1, 1],
    ],
    color: "yellow",
  },
  S: {
    shape: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0],
    ],
    color: "green",
  },
  T: {
    shape: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: "purple",
  },
  Z: {
    shape: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0],
    ],
    color: "red",
  },
};

export const createEmptyGrid = (): Grid => {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(""));
};

export const randomPiece = (): Piece => {
  const keys = Object.keys(SHAPES) as (keyof typeof SHAPES)[];
  const randKey = keys[Math.floor(Math.random() * keys.length)];
  const { shape, color } = SHAPES[randKey];
  
  // Center the piece
  const x = Math.floor(COLS / 2) - Math.ceil(shape[0].length / 2);
  const y = 0;

  return { shape, color, x, y };
};

export const rotate = (matrix: number[][]): number[][] => {
  const N = matrix.length;
  const result = matrix.map((row, i) =>
    row.map((val, j) => matrix[N - j - 1][i])
  );
  return result;
};

export const isValidMove = (grid: Grid, piece: Piece, moveX: number, moveY: number, newShape?: number[][]): boolean => {
  const shape = newShape || piece.shape;
  const { x, y } = piece;

  for (let row = 0; row < shape.length; row++) {
    for (let col = 0; col < shape[row].length; col++) {
      if (shape[row][col]) {
        const newX = x + col + moveX;
        const newY = y + row + moveY;

        if (newX < 0 || newX >= COLS || newY >= ROWS) {
          return false;
        }

        if (newY >= 0 && grid[newY][newX]) {
          return false;
        }
      }
    }
  }
  return true;
};

export const mergePieceToGrid = (grid: Grid, piece: Piece): Grid => {
  const newGrid = grid.map(row => [...row]);
  const { shape, color, x, y } = piece;

  shape.forEach((row, r) => {
    row.forEach((value, c) => {
      if (value) {
        if (y + r >= 0 && y + r < ROWS && x + c >= 0 && x + c < COLS) {
          newGrid[y + r][x + c] = color;
        }
      }
    });
  });

  return newGrid;
};

export const checkLines = (grid: Grid): { newGrid: Grid; linesCleared: number } => {
  let linesCleared = 0;
  const newGrid = grid.filter((row) => {
    if (row.every((cell) => cell !== "")) {
      linesCleared++;
      return false;
    }
    return true;
  });

  while (newGrid.length < ROWS) {
    newGrid.unshift(Array(COLS).fill(""));
  }

  return { newGrid, linesCleared };
};

export const getGhostPieceY = (grid: Grid, piece: Piece): number => {
    let ghostY = piece.y;
    while (isValidMove(grid, piece, 0, ghostY - piece.y + 1)) {
        ghostY++;
    }
    return ghostY;
}