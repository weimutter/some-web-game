"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Cell,
  Difficulty,
  DIFFICULTIES,
  initializeBoard,
  revealCell,
  toggleFlag,
  checkWin,
  revealAllMines,
} from "@/lib/games/minesweeper/logic";

export default function MinesweeperGame() {
  const [difficulty, setDifficulty] = useState<Difficulty>("EASY");
  const [board, setBoard] = useState<Cell[][]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [mineCount, setMineCount] = useState(0);
  const [time, setTime] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize game
  useEffect(() => {
    startNewGame(difficulty);
  }, [difficulty]);

  useEffect(() => {
    if (gameStarted && !gameOver && !won) {
      timerRef.current = setInterval(() => {
        setTime((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameStarted, gameOver, won]);

  const startNewGame = (diff: Difficulty) => {
    const config = DIFFICULTIES[diff];
    const newBoard = initializeBoard(config);
    setBoard(newBoard);
    setGameOver(false);
    setWon(false);
    setMineCount(config.mines);
    setTime(0);
    setGameStarted(false);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const handleCellClick = (row: number, col: number) => {
    if (gameOver || won) return;
    if (board[row][col].isFlagged) return;

    if (!gameStarted) setGameStarted(true);

    const { board: newBoard, exploded } = revealCell(board, row, col);

    if (exploded) {
      setBoard(revealAllMines(newBoard));
      setGameOver(true);
    } else {
      setBoard(newBoard);
      if (checkWin(newBoard)) {
        setWon(true);
        // Mark remaining unrevealed cells as flagged for visual completeness
        const winBoard = newBoard.map(r => r.map(c => 
            (!c.isRevealed && !c.isFlagged) ? { ...c, isFlagged: true } : c
        ));
        setBoard(winBoard);
        setMineCount(0);
      }
    }
  };

  const handleCellRightClick = (e: React.MouseEvent, row: number, col: number) => {
    e.preventDefault();
    if (gameOver || won) return;
    if (board[row][col].isRevealed) return;

    if (!gameStarted) setGameStarted(true);

    const newBoard = toggleFlag(board, row, col);
    setBoard(newBoard);
    
    // Update mine count display
    const currentFlags = newBoard.flat().filter(c => c.isFlagged).length;
    setMineCount(DIFFICULTIES[difficulty].mines - currentFlags);
  };

  // Long press handling for mobile
  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isLongPress = useRef(false);

  const handleTouchStart = (row: number, col: number) => {
    isLongPress.current = false;
    longPressTimerRef.current = setTimeout(() => {
      isLongPress.current = true;
      // Simulate right click for flagging
      if (!gameOver && !won && !board[row][col].isRevealed) {
          if (!gameStarted) setGameStarted(true);
          const newBoard = toggleFlag(board, row, col);
          setBoard(newBoard);
          const currentFlags = newBoard.flat().filter(c => c.isFlagged).length;
          setMineCount(DIFFICULTIES[difficulty].mines - currentFlags);
          
          // Haptic feedback if available
          if (navigator.vibrate) navigator.vibrate(50);
      }
    }, 500); // 500ms for long press
  };

  const handleTouchEnd = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
    }
  };

  const getCellContent = (cell: Cell) => {
    if (cell.isFlagged) return "🚩";
    if (!cell.isRevealed) return "";
    if (cell.isMine) return "💣";
    if (cell.neighborMines > 0) return cell.neighborMines;
    return "";
  };

  const getCellColor = (cell: Cell) => {
    if (!cell.isRevealed) return "bg-gray-300 dark:bg-zinc-700 hover:bg-gray-400 dark:hover:bg-zinc-600";
    if (cell.isMine) return "bg-red-500";
    return "bg-gray-100 dark:bg-zinc-800";
  };

  const getTextColor = (count: number) => {
    const colors = [
      "",
      "text-blue-500",
      "text-green-500",
      "text-red-500",
      "text-purple-500",
      "text-orange-500",
      "text-cyan-500",
      "text-black dark:text-white",
      "text-gray-500",
    ];
    return colors[count] || "";
  };

  return (
    <div className="flex flex-col items-center justify-center p-4 w-full max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center w-full mb-6 gap-4">
            <h1 className="text-3xl font-bold dark:text-white">Minesweeper</h1>
            
            <div className="flex gap-2">
                {(Object.keys(DIFFICULTIES) as Difficulty[]).map((d) => (
                    <button
                        key={d}
                        onClick={() => setDifficulty(d)}
                        className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                            difficulty === d
                                ? "bg-blue-600 text-white"
                                : "bg-gray-200 dark:bg-zinc-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-zinc-600"
                        }`}
                    >
                        {d}
                    </button>
                ))}
            </div>
        </div>

        <div className="bg-gray-200 dark:bg-zinc-800 p-4 rounded-lg shadow-lg border-4 border-gray-400 dark:border-zinc-600 w-full max-w-fit overflow-auto">
            {/* Header */}
            <div className="flex justify-between items-center mb-4 bg-gray-800 p-2 rounded border-2 border-gray-600 font-mono text-red-500 text-2xl">
                <div className="bg-black px-2 py-1 rounded min-w-[3ch] text-right">
                    {Math.max(0, mineCount).toString().padStart(3, "0")}
                </div>
                
                <button 
                    onClick={() => startNewGame(difficulty)}
                    className="mx-4 text-2xl bg-gray-300 dark:bg-zinc-400 border-2 border-t-white border-l-white border-b-gray-500 border-r-gray-500 active:border-t-gray-500 active:border-l-gray-500 active:border-b-white active:border-r-white p-1"
                >
                    {gameOver ? "😵" : won ? "😎" : "🙂"}
                </button>

                <div className="bg-black px-2 py-1 rounded min-w-[3ch] text-right">
                    {Math.min(999, time).toString().padStart(3, "0")}
                </div>
            </div>

            {/* Grid */}
            <div 
                className="grid gap-[1px] bg-gray-400 dark:bg-zinc-500 select-none touch-manipulation"
                style={{
                    gridTemplateColumns: `repeat(${DIFFICULTIES[difficulty].cols}, minmax(1.5rem, 1fr))`,
                }}
            >
                {board.map((row, r) =>
                    row.map((cell, c) => (
                        <div
                            key={`${r}-${c}`}
                            onClick={() => {
                                if(!isLongPress.current) handleCellClick(r, c);
                            }}
                            onContextMenu={(e) => handleCellRightClick(e, r, c)}
                            onTouchStart={() => handleTouchStart(r, c)}
                            onTouchEnd={handleTouchEnd}
                            onTouchCancel={handleTouchEnd}
                            className={`
                                aspect-square flex items-center justify-center font-bold text-sm sm:text-base cursor-pointer
                                ${getCellColor(cell)}
                                ${cell.isRevealed 
                                    ? "border-[0.5px] border-gray-300 dark:border-zinc-700" 
                                    : "border-t-white border-l-white border-b-gray-500 border-r-gray-500 border-4 active:border-t-gray-500 active:border-l-gray-500 active:border-b-white active:border-r-white"}
                                ${getTextColor(cell.neighborMines)}
                            `}
                        >
                            {getCellContent(cell)}
                        </div>
                    ))
                )}
            </div>
        </div>

        <div className="mt-6 text-center text-gray-500 dark:text-gray-400 text-sm">
            <p className="hidden sm:block"><strong>Left Click</strong> to reveal • <strong>Right Click</strong> to flag</p>
            <p className="sm:hidden"><strong>Tap</strong> to reveal • <strong>Long Press</strong> to flag</p>
        </div>
    </div>
  );
}