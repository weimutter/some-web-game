"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Grid,
  Direction,
  initializeGame,
  moveGrid,
  checkGameOver,
  checkWin,
  spawnTile,
} from "@/lib/games/2048/logic";

const TILE_COLORS: Record<number, string> = {
  0: "bg-gray-200 dark:bg-zinc-700",
  2: "bg-orange-100 text-gray-800 dark:bg-orange-100 dark:text-gray-800",
  4: "bg-orange-200 text-gray-800 dark:bg-orange-200 dark:text-gray-800",
  8: "bg-orange-300 text-white",
  16: "bg-orange-400 text-white",
  32: "bg-orange-500 text-white",
  64: "bg-orange-600 text-white",
  128: "bg-yellow-500 text-white",
  256: "bg-yellow-600 text-white",
  512: "bg-yellow-700 text-white",
  1024: "bg-yellow-800 text-white",
  2048: "bg-yellow-900 text-white",
};

export default function Game2048() {
  const [grid, setGrid] = useState<Grid>([]);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [isClient, setIsClient] = useState(false);

  // Touch handling
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    setIsClient(true);
    const savedBestScore = localStorage.getItem("2048-best-score");
    if (savedBestScore) {
      setBestScore(parseInt(savedBestScore, 10));
    }
    startNewGame();
  }, []);

  useEffect(() => {
    if (score > bestScore) {
      setBestScore(score);
      localStorage.setItem("2048-best-score", score.toString());
    }
  }, [score, bestScore]);

  const startNewGame = () => {
    const initialState = initializeGame();
    setGrid(initialState.grid);
    setScore(0);
    setGameOver(false);
    setWon(false);
  };

  const handleMove = useCallback(
    (direction: Direction) => {
      if (gameOver || won) return;

      const { grid: newGrid, score: moveScore, moved } = moveGrid(grid, direction);

      if (moved) {
        const gridWithNewTile = spawnTile(newGrid);
        setGrid(gridWithNewTile);
        setScore((prev) => prev + moveScore);

        if (checkWin(gridWithNewTile)) {
          setWon(true);
        } else if (checkGameOver(gridWithNewTile)) {
          setGameOver(true);
        }
      }
    },
    [grid, gameOver, won]
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (gameOver || won) return;

      switch (e.key) {
        case "ArrowUp":
          e.preventDefault();
          handleMove("UP");
          break;
        case "ArrowDown":
          e.preventDefault();
          handleMove("DOWN");
          break;
        case "ArrowLeft":
          e.preventDefault();
          handleMove("LEFT");
          break;
        case "ArrowRight":
          e.preventDefault();
          handleMove("RIGHT");
          break;
      }
    },
    [handleMove, gameOver, won]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleKeyDown]);

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;

    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;

    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      if (Math.abs(deltaX) > 30) {
        handleMove(deltaX > 0 ? "RIGHT" : "LEFT");
      }
    } else {
      if (Math.abs(deltaY) > 30) {
        handleMove(deltaY > 0 ? "DOWN" : "UP");
      }
    }

    touchStartRef.current = null;
  };

  if (!isClient) return null;

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-4xl font-bold text-gray-800 dark:text-white">2048</h1>
          <div className="flex gap-4">
            <div className="bg-gray-200 dark:bg-zinc-700 p-2 rounded-lg text-center min-w-[80px]">
              <div className="text-xs font-bold text-gray-500 dark:text-gray-400">SCORE</div>
              <div className="font-bold text-gray-800 dark:text-white">{score}</div>
            </div>
            <div className="bg-gray-200 dark:bg-zinc-700 p-2 rounded-lg text-center min-w-[80px]">
              <div className="text-xs font-bold text-gray-500 dark:text-gray-400">BEST</div>
              <div className="font-bold text-gray-800 dark:text-white">{bestScore}</div>
            </div>
          </div>
        </div>

        {/* Controls/Status */}
        <div className="flex justify-between items-center mb-6">
          <div className="text-gray-600 dark:text-gray-400">
            Join the numbers and get to the <strong>2048 tile!</strong>
          </div>
          <button
            onClick={startNewGame}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors"
          >
            New Game
          </button>
        </div>

        {/* Grid Container */}
        <div
          className="relative bg-gray-300 dark:bg-zinc-600 p-2 rounded-lg cursor-pointer touch-none select-none"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Overlays */}
          {gameOver && (
            <div className="absolute inset-0 z-10 bg-white/50 dark:bg-black/50 flex flex-col items-center justify-center rounded-lg backdrop-blur-sm">
              <h2 className="text-4xl font-bold text-gray-800 dark:text-white mb-4">Game Over!</h2>
              <button
                onClick={startNewGame}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-lg transition-transform hover:scale-105"
              >
                Try Again
              </button>
            </div>
          )}
          {won && (
            <div className="absolute inset-0 z-10 bg-yellow-400/50 flex flex-col items-center justify-center rounded-lg backdrop-blur-sm">
              <h2 className="text-4xl font-bold text-white mb-4">You Win!</h2>
              <button
                onClick={() => setWon(false)} // Continue playing
                className="px-6 py-3 bg-white text-yellow-600 font-bold rounded-lg shadow-lg transition-transform hover:scale-105 mb-2"
              >
                Keep Playing
              </button>
              <button
                 onClick={startNewGame}
                 className="px-6 py-3 bg-transparent border-2 border-white text-white font-bold rounded-lg hover:bg-white/20 transition-colors"
               >
                 New Game
               </button>
            </div>
          )}

          {/* Grid */}
          <div className="grid grid-cols-4 gap-2">
            {grid.map((row, i) =>
              row.map((cell, j) => (
                <div
                  key={`${i}-${j}`}
                  className={`
                    aspect-square rounded-md flex items-center justify-center font-bold text-2xl sm:text-3xl transition-all duration-100
                    ${TILE_COLORS[cell] || "bg-yellow-900 text-white"}
                  `}
                >
                  {cell !== 0 ? cell : ""}
                </div>
              ))
            )}
          </div>
        </div>
         <div className="mt-8 text-center text-gray-500 dark:text-gray-400 text-sm">
          <p>Use <strong>arrow keys</strong> or <strong>swipe</strong> to move tiles.</p>
        </div>
      </div>
    </div>
  );
}