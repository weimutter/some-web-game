export interface Cell {
  row: number;
  col: number;
  isMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  neighborMines: number;
}

export type Difficulty = "EASY" | "MEDIUM" | "HARD";

export interface GameConfig {
  rows: number;
  cols: number;
  mines: number;
}

export const DIFFICULTIES: Record<Difficulty, GameConfig> = {
  EASY: { rows: 9, cols: 9, mines: 10 },
  MEDIUM: { rows: 16, cols: 16, mines: 40 },
  HARD: { rows: 16, cols: 30, mines: 99 },
};

export const initializeBoard = (config: GameConfig): Cell[][] => {
  const { rows, cols, mines } = config;
  let board: Cell[][] = [];

  // Create empty board
  for (let r = 0; r < rows; r++) {
    const row: Cell[] = [];
    for (let c = 0; c < cols; c++) {
      row.push({
        row: r,
        col: c,
        isMine: false,
        isRevealed: false,
        isFlagged: false,
        neighborMines: 0,
      });
    }
    board.push(row);
  }

  // Place mines
  let minesPlaced = 0;
  while (minesPlaced < mines) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);

    if (!board[r][c].isMine) {
      board[r][c].isMine = true;
      minesPlaced++;
    }
  }

  // Calculate neighbor mines
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!board[r][c].isMine) {
        let count = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
              if (board[nr][nc].isMine) {
                count++;
              }
            }
          }
        }
        board[r][c].neighborMines = count;
      }
    }
  }

  return board;
};

export const revealCell = (board: Cell[][], row: number, col: number): { board: Cell[][], exploded: boolean } => {
  const newBoard = board.map(r => r.map(c => ({ ...c })));
  const cell = newBoard[row][col];

  if (cell.isRevealed || cell.isFlagged) {
    return { board: newBoard, exploded: false };
  }

  cell.isRevealed = true;

  if (cell.isMine) {
    return { board: newBoard, exploded: true };
  }

  if (cell.neighborMines === 0) {
    // Flood fill
    const stack = [{ r: row, c: col }];
    while (stack.length > 0) {
      const { r, c } = stack.pop()!;
      
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          
          if (nr >= 0 && nr < newBoard.length && nc >= 0 && nc < newBoard[0].length) {
            const neighbor = newBoard[nr][nc];
            if (!neighbor.isRevealed && !neighbor.isFlagged && !neighbor.isMine) {
              neighbor.isRevealed = true;
              if (neighbor.neighborMines === 0) {
                stack.push({ r: nr, c: nc });
              }
            }
          }
        }
      }
    }
  }

  return { board: newBoard, exploded: false };
};

export const toggleFlag = (board: Cell[][], row: number, col: number): Cell[][] => {
  const newBoard = board.map(r => r.map(c => ({ ...c })));
  const cell = newBoard[row][col];

  if (!cell.isRevealed) {
    cell.isFlagged = !cell.isFlagged;
  }

  return newBoard;
};

export const checkWin = (board: Cell[][]): boolean => {
  for (const row of board) {
    for (const cell of row) {
      if (!cell.isMine && !cell.isRevealed) {
        return false;
      }
      if (cell.isMine && cell.isRevealed) {
          return false; // Should not happen if game is not over, but for safety
      }
    }
  }
  return true;
};

export const revealAllMines = (board: Cell[][]): Cell[][] => {
    return board.map(row => row.map(cell => {
        if (cell.isMine) {
            return { ...cell, isRevealed: true };
        }
        return cell;
    }));
}