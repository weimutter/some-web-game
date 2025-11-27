"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Board,
  Player,
  checkWinner,
  getBestMove,
  getPlayerPieces,
} from "@/lib/games/tic-tac-toe/logic";

type GameMode = "PVP" | "CPU_EASY" | "CPU_HARD";

export default function TicTacToeGame() {
  const [board, setBoard] = useState<Board>(Array(9).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState<Player>("X");
  const [winner, setWinner] = useState<Player | "Draw" | null>(null);
  const [winningLine, setWinningLine] = useState<number[] | null>(null);
  const [gameMode, setGameMode] = useState<GameMode>("CPU_HARD");
  const [scores, setScores] = useState({ X: 0, O: 0, Draw: 0 });
  const [isAiThinking, setIsAiThinking] = useState(false);
  
  // New state for movement phase
  const [selectedPiece, setSelectedPiece] = useState<number | null>(null);

  const getPieceCount = (player: Player) => board.filter((c) => c === player).length;

  const handleCellClick = useCallback(
    (index: number) => {
      if (winner || isAiThinking) return;

      const piecesPlaced = getPieceCount(currentPlayer);
      const isMovementPhase = piecesPlaced === 3;

      if (isMovementPhase) {
        // Movement Phase Logic
        if (board[index] === currentPlayer) {
          // Select own piece (or deselect if clicking same)
          if (selectedPiece === index) {
            setSelectedPiece(null);
          } else {
            setSelectedPiece(index);
          }
        } else if (board[index] === null && selectedPiece !== null) {
          // Move selected piece to empty spot
          const newBoard = [...board];
          newBoard[selectedPiece] = null;
          newBoard[index] = currentPlayer;
          setBoard(newBoard);
          setSelectedPiece(null);

          const result = checkWinner(newBoard);
          if (result.winner) {
            setWinner(result.winner);
            setWinningLine(result.line);
            updateScore(result.winner);
          } else {
            setCurrentPlayer(currentPlayer === "X" ? "O" : "X");
          }
        }
      } else {
        // Placement Phase Logic
        if (board[index] === null) {
          const newBoard = [...board];
          newBoard[index] = currentPlayer;
          setBoard(newBoard);

          const result = checkWinner(newBoard);
          if (result.winner) {
            setWinner(result.winner);
            setWinningLine(result.line);
            updateScore(result.winner);
          } else {
            setCurrentPlayer(currentPlayer === "X" ? "O" : "X");
          }
        }
      }
    },
    [board, currentPlayer, winner, isAiThinking, selectedPiece]
  );

  const updateScore = (winner: Player | "Draw") => {
    setScores((prev) => ({
      ...prev,
      [winner]: prev[winner] + 1,
    }));
  };

  // AI Turn
  useEffect(() => {
    if (winner || gameMode === "PVP" || currentPlayer === "X") return;

    const makeAiMove = async () => {
      setIsAiThinking(true);
      // Simulate thinking time
      await new Promise((resolve) => setTimeout(resolve, 500));

      setBoard((prevBoard) => {
        const aiPieces = getPlayerPieces(prevBoard, "O");
        const pieceCount = aiPieces.length;
        
        let move = { from: null as number | null, to: -1 };

        if (gameMode === "CPU_EASY") {
          // Random move
          if (pieceCount < 3) {
             const emptyIndices = prevBoard.map((c, i) => c === null ? i : -1).filter(i => i !== -1);
             if (emptyIndices.length > 0) {
                 move.to = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
             }
          } else {
             const myPieces = aiPieces;
             const emptyIndices = prevBoard.map((c, i) => c === null ? i : -1).filter(i => i !== -1);
             if (myPieces.length > 0 && emptyIndices.length > 0) {
                 move.from = myPieces[Math.floor(Math.random() * myPieces.length)];
                 move.to = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
             }
          }
        } else {
          // Hard move (Minimax)
          move = getBestMove(prevBoard, "O", pieceCount, aiPieces);
        }

        if (move.to !== -1) {
          const newBoard = [...prevBoard];
          if (move.from !== null) {
              newBoard[move.from] = null;
          }
          newBoard[move.to] = "O";
          
          const result = checkWinner(newBoard);
          if (result.winner) {
            setWinner(result.winner);
            setWinningLine(result.line);
            updateScore(result.winner);
          } else {
            setCurrentPlayer("X");
          }
          return newBoard;
        }
        return prevBoard;
      });
      setIsAiThinking(false);
    };

    makeAiMove();
  }, [currentPlayer, gameMode, winner]);

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setCurrentPlayer("X");
    setWinner(null);
    setWinningLine(null);
    setSelectedPiece(null);
  };

  return (
    <div className="flex flex-col items-center justify-center p-4 w-full max-w-lg mx-auto">
      <h1 className="text-3xl font-bold dark:text-white mb-2">Tic Tac Toe (3 Pieces)</h1>
      <p className="text-sm text-gray-500 mb-6">
          Each player has 3 pieces. Once all placed, move your pieces to win.
      </p>

      {/* Mode Selector */}
      <div className="flex flex-wrap justify-center gap-2 mb-8 bg-gray-200 dark:bg-zinc-800 p-2 rounded-lg">
        <button
          onClick={() => { setGameMode("PVP"); resetGame(); }}
          className={`px-4 py-2 rounded-md text-sm font-bold transition-colors ${
            gameMode === "PVP"
              ? "bg-white dark:bg-zinc-600 text-blue-600 dark:text-white shadow-sm"
              : "text-gray-600 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-zinc-700"
          }`}
        >
          PvP (Local)
        </button>
        <button
          onClick={() => { setGameMode("CPU_EASY"); resetGame(); }}
          className={`px-4 py-2 rounded-md text-sm font-bold transition-colors ${
            gameMode === "CPU_EASY"
              ? "bg-white dark:bg-zinc-600 text-blue-600 dark:text-white shadow-sm"
              : "text-gray-600 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-zinc-700"
          }`}
        >
          CPU (Easy)
        </button>
        <button
          onClick={() => { setGameMode("CPU_HARD"); resetGame(); }}
          className={`px-4 py-2 rounded-md text-sm font-bold transition-colors ${
            gameMode === "CPU_HARD"
              ? "bg-white dark:bg-zinc-600 text-blue-600 dark:text-white shadow-sm"
              : "text-gray-600 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-zinc-700"
          }`}
        >
          CPU (Hard)
        </button>
      </div>

      {/* Scores */}
      <div className="flex justify-between w-full max-w-xs mb-8 text-sm font-bold text-gray-600 dark:text-gray-400">
        <div className="flex flex-col items-center">
            <span>Player (X)</span>
            <span className="text-2xl text-blue-500">{scores.X}</span>
        </div>
        <div className="flex flex-col items-center">
            <span>Draw</span>
            <span className="text-2xl text-gray-500">{scores.Draw}</span>
        </div>
        <div className="flex flex-col items-center">
            <span>{gameMode === "PVP" ? "Player (O)" : "CPU (O)"}</span>
            <span className="text-2xl text-red-500">{scores.O}</span>
        </div>
      </div>

      {/* Board */}
      <div className="relative">
        <div className="grid grid-cols-3 gap-2 bg-gray-300 dark:bg-zinc-700 p-2 rounded-xl">
            {board.map((cell, index) => {
                const isMovementPhase = getPieceCount(currentPlayer) === 3;
                const isSelectable = !winner && !isAiThinking && cell === currentPlayer && isMovementPhase;
                const isSelected = selectedPiece === index;
                const isValidMove = !winner && !isAiThinking && cell === null && selectedPiece !== null;
                const isDisabled = !!winner || isAiThinking || 
                                   (isMovementPhase 
                                      ? (cell !== currentPlayer && (cell !== null || selectedPiece === null)) 
                                      : (cell !== null));

                return (
                    <button
                        key={index}
                        onClick={() => handleCellClick(index)}
                        disabled={isDisabled}
                        className={`
                            w-20 h-20 sm:w-24 sm:h-24 rounded-lg text-4xl sm:text-5xl font-bold flex items-center justify-center transition-all
                            ${isSelected ? "bg-yellow-200 dark:bg-yellow-900 border-4 border-yellow-400" : "bg-white dark:bg-zinc-800"}
                            ${!cell && !winner && !isAiThinking ? "hover:bg-gray-50 dark:hover:bg-zinc-700" : ""}
                            ${winningLine?.includes(index) ? "bg-green-100 dark:bg-green-900/30" : ""}
                            ${cell === "X" ? "text-blue-500" : "text-red-500"}
                            ${isValidMove ? "bg-green-50/50 ring-4 ring-green-200 dark:ring-green-900" : ""}
                            ${isSelectable ? "cursor-pointer hover:ring-4 hover:ring-blue-200 dark:hover:ring-blue-900" : ""}
                        `}
                    >
                        {cell}
                    </button>
                );
            })}
        </div>

        {/* Turn Indicator / Game Over Message */}
        <div className="mt-8 text-center">
            {winner ? (
                <div className="animate-in fade-in zoom-in duration-300">
                    <h2 className="text-2xl font-bold mb-4 dark:text-white">
                        {winner === "Draw" ? "It's a Draw!" : `${winner} Wins!`}
                    </h2>
                    <button
                        onClick={resetGame}
                        className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors"
                    >
                        Play Again
                    </button>
                </div>
            ) : (
                <div className="text-xl font-medium text-gray-600 dark:text-gray-300 flex items-center justify-center gap-2">
                    {isAiThinking ? (
                        <>
                            <span>Thinking...</span>
                            <div className="animate-spin h-5 w-5 border-2 border-blue-500 rounded-full border-t-transparent"></div>
                        </>
                    ) : (
                        <>
                            <span className={currentPlayer === "X" ? "text-blue-500" : "text-red-500 font-bold"}>
                                {currentPlayer}
                            </span>
                            <span>'s Turn</span>
                            <span className="text-sm ml-2 text-gray-400">
                                ({getPieceCount(currentPlayer)}/3 placed)
                            </span>
                        </>
                    )}
                </div>
            )}
        </div>
      </div>
    </div>
  );
}