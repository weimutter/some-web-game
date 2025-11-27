export type Player = "X" | "O";
export type CellValue = Player | null;
export type Board = CellValue[];

export const WINNING_COMBINATIONS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // Cols
  [0, 4, 8], [2, 4, 6]             // Diagonals
];

export const checkWinner = (board: Board): { winner: Player | "Draw" | null, line: number[] | null } => {
  for (const combo of WINNING_COMBINATIONS) {
    const [a, b, c] = combo;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a] as Player, line: combo };
    }
  }

  // In 3-piece variant, there are no draws due to full board, but theoretically possible if max moves reached (not implemented)
  // Standard draw check:
  // if (board.every(cell => cell !== null)) { return { winner: "Draw", line: null }; }

  return { winner: null, line: null };
};

export const getPlayerPieces = (board: Board, player: Player): number[] => {
  return board.map((cell, index) => (cell === player ? index : -1)).filter(i => i !== -1);
};

export const getBestMove = (board: Board, aiPlayer: Player, pieceCount: number, aiPieces: number[]): { from: number | null, to: number } => {
  const opponent = aiPlayer === "X" ? "O" : "X";
  const opponentPieces = getPlayerPieces(board, opponent);

  // If placement phase (less than 3 pieces)
  if (pieceCount < 3) {
    // Simple minimax for placement
    const minimaxPlacement = (currentBoard: Board, depth: number, isMaximizing: boolean): number => {
      const { winner } = checkWinner(currentBoard);
      if (winner === aiPlayer) return 10 - depth;
      if (winner === opponent) return depth - 10;
      // Check for draw/full board only relevant if we treated it as standard tictactoe, 
      // but here we only care about placement phase wins/blocks.
      if (currentBoard.every(c => c !== null)) return 0; 

      if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < 9; i++) {
          if (currentBoard[i] === null) {
            currentBoard[i] = aiPlayer;
            const score = minimaxPlacement(currentBoard, depth + 1, false);
            currentBoard[i] = null;
            bestScore = Math.max(score, bestScore);
          }
        }
        return bestScore;
      } else {
        let bestScore = Infinity;
        for (let i = 0; i < 9; i++) {
          if (currentBoard[i] === null) {
            currentBoard[i] = opponent;
            const score = minimaxPlacement(currentBoard, depth + 1, true);
            currentBoard[i] = null;
            bestScore = Math.min(score, bestScore);
          }
        }
        return bestScore;
      }
    };

    let bestScore = -Infinity;
    let move = -1;
    for (let i = 0; i < 9; i++) {
      if (board[i] === null) {
        board[i] = aiPlayer;
        const score = minimaxPlacement(board, 0, false);
        board[i] = null;
        if (score > bestScore) {
          bestScore = score;
          move = i;
        }
      }
    }
    return { from: null, to: move };
  } 
  
  // Movement Phase (3 pieces placed)
  else {
    // Minimax for movement
    // Depth limited to avoid infinite recursion in cyclic states
    const MAX_DEPTH = 4;

    const minimaxMovement = (currentBoard: Board, depth: number, isMaximizing: boolean, currentAiPieces: number[], currentOppPieces: number[]): number => {
      const { winner } = checkWinner(currentBoard);
      if (winner === aiPlayer) return 10 - depth;
      if (winner === opponent) return depth - 10;
      if (depth >= MAX_DEPTH) return 0;

      if (isMaximizing) {
        let bestScore = -Infinity;
        // Iterate through all AI pieces to find moves
        for (const fromIdx of currentAiPieces) {
          // Try moving to any empty spot (adjacent check usually not required in this variant, but let's assume standard "move anywhere" for simplicity unless "adjacent only" specified. 
          // Usually "3 men's morris" allows moving to any empty spot once 3 pieces are down? 
          // No, typically 3 men's morris connects lines.
          // "Tapatan" is adjacent.
          // Simple Tic-Tac-Toe 3-piece variant usually allows moving to ANY empty spot. Let's implement "ANY empty spot".
          
          for (let toIdx = 0; toIdx < 9; toIdx++) {
            if (currentBoard[toIdx] === null) {
              // Make move
              currentBoard[fromIdx] = null;
              currentBoard[toIdx] = aiPlayer;
              const newAiPieces = currentAiPieces.map(p => p === fromIdx ? toIdx : p);
              
              const score = minimaxMovement(currentBoard, depth + 1, false, newAiPieces, currentOppPieces);
              
              // Undo move
              currentBoard[toIdx] = null;
              currentBoard[fromIdx] = aiPlayer;
              bestScore = Math.max(score, bestScore);
            }
          }
        }
        return bestScore;
      } else {
        let bestScore = Infinity;
        // Iterate through opponent pieces
        for (const fromIdx of currentOppPieces) {
          for (let toIdx = 0; toIdx < 9; toIdx++) {
            if (currentBoard[toIdx] === null) {
              currentBoard[fromIdx] = null;
              currentBoard[toIdx] = opponent;
              const newOppPieces = currentOppPieces.map(p => p === fromIdx ? toIdx : p);

              const score = minimaxMovement(currentBoard, depth + 1, true, currentAiPieces, newOppPieces);

              currentBoard[toIdx] = null;
              currentBoard[fromIdx] = opponent;
              bestScore = Math.min(score, bestScore);
            }
          }
        }
        return bestScore;
      }
    };

    let bestScore = -Infinity;
    let bestMove = { from: -1, to: -1 };

    for (const fromIdx of aiPieces) {
        for (let toIdx = 0; toIdx < 9; toIdx++) {
            if (board[toIdx] === null) {
                board[fromIdx] = null;
                board[toIdx] = aiPlayer;
                const newAiPieces = aiPieces.map(p => p === fromIdx ? toIdx : p);
                
                const score = minimaxMovement(board, 0, false, newAiPieces, opponentPieces);
                
                board[toIdx] = null;
                board[fromIdx] = aiPlayer;

                if (score > bestScore) {
                    bestScore = score;
                    bestMove = { from: fromIdx, to: toIdx };
                }
            }
        }
    }
    
    // Fallback if no move found (shouldn't happen if logic correct)
    if (bestMove.from === -1) {
        // Just random move
        const emptyIndices = board.map((c, i) => c === null ? i : -1).filter(i => i !== -1);
        return { from: aiPieces[0], to: emptyIndices[0] };
    }

    return { from: bestMove.from, to: bestMove.to };
  }
};