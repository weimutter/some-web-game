export type Point = { x: number; y: number };

export interface MazeConfig {
  cols: number;
  rows: number;
}

export const DIFFICULTIES = {
  EASY: { cols: 15, rows: 15 },
  MEDIUM: { cols: 25, rows: 25 },
  HARD: { cols: 35, rows: 35 },
  EXTREME: { cols: 45, rows: 45 },
};

export type Difficulty = keyof typeof DIFFICULTIES;

export class MazeGenerator {
  cols: number;
  rows: number;
  grid: number[][]; // 0: path, 1: wall

  constructor(cols: number, rows: number) {
    // Ensure odd dimensions for the maze generation algorithm (recursive backtracker usually works best with odd)
    this.cols = cols % 2 === 0 ? cols + 1 : cols;
    this.rows = rows % 2 === 0 ? rows + 1 : rows;
    this.grid = Array(this.rows)
      .fill(0)
      .map(() => Array(this.cols).fill(1));
  }

  generate() {
    // Start from (1,1)
    this.carve(1, 1);
    
    // Ensure start and end are open
    this.grid[1][1] = 0;
    this.grid[this.rows - 2][this.cols - 2] = 0;
    
    return this.grid;
  }

  carve(x: number, y: number) {
    const directions = [
      { dx: 0, dy: -2 },
      { dx: 2, dy: 0 },
      { dx: 0, dy: 2 },
      { dx: -2, dy: 0 },
    ].sort(() => Math.random() - 0.5);

    this.grid[y][x] = 0;

    for (const { dx, dy } of directions) {
      const nx = x + dx;
      const ny = y + dy;

      if (nx > 0 && nx < this.cols - 1 && ny > 0 && ny < this.rows - 1 && this.grid[ny][nx] === 1) {
        this.grid[y + dy / 2][x + dx / 2] = 0;
        this.carve(nx, ny);
      }
    }
  }
}

export const solveMaze = (maze: number[][], start: Point, end: Point): Point[] => {
  const rows = maze.length;
  const cols = maze[0].length;
  const queue: { pos: Point; path: Point[] }[] = [{ pos: start, path: [start] }];
  const visited = new Set<string>();
  visited.add(`${start.x},${start.y}`);

  const directions = [
    { x: 0, y: -1 },
    { x: 1, y: 0 },
    { x: 0, y: 1 },
    { x: -1, y: 0 },
  ];

  while (queue.length > 0) {
    const { pos, path } = queue.shift()!;

    if (pos.x === end.x && pos.y === end.y) {
      return path;
    }

    for (const dir of directions) {
      const nx = pos.x + dir.x;
      const ny = pos.y + dir.y;

      if (
        nx >= 0 &&
        nx < cols &&
        ny >= 0 &&
        ny < rows &&
        maze[ny][nx] === 0 &&
        !visited.has(`${nx},${ny}`)
      ) {
        visited.add(`${nx},${ny}`);
        queue.push({ pos: { x: nx, y: ny }, path: [...path, { x: nx, y: ny }] });
      }
    }
  }

  return [];
};