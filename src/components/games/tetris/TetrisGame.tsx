"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  COLS,
  ROWS,
  createEmptyGrid,
  randomPiece,
  isValidMove,
  mergePieceToGrid,
  checkLines,
  rotate,
  getGhostPieceY,
  GameState,
} from "@/lib/games/tetris/logic";

// Color mapping for Tailwind classes
const COLOR_MAP: Record<string, string> = {
  cyan: "bg-cyan-400 border-cyan-200",
  blue: "bg-blue-600 border-blue-400",
  orange: "bg-orange-500 border-orange-300",
  yellow: "bg-yellow-400 border-yellow-200",
  green: "bg-green-500 border-green-300",
  purple: "bg-purple-600 border-purple-400",
  red: "bg-red-500 border-red-300",
  ghost: "bg-white/10 border-white/20",
};

export default function TetrisGame() {
  const [gameState, setGameState] = useState<GameState>({
    grid: createEmptyGrid(),
    activePiece: null,
    score: 0,
    gameOver: false,
    level: 1,
    lines: 0,
  });

  const [isPlaying, setIsPlaying] = useState(false);
  const [highScore, setHighScore] = useState(0);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const savedHighScore = localStorage.getItem("tetris-highscore");
    if (savedHighScore) {
      setHighScore(parseInt(savedHighScore, 10));
    }
  }, []);

  useEffect(() => {
    if (gameState.score > highScore) {
      setHighScore(gameState.score);
      localStorage.setItem("tetris-highscore", gameState.score.toString());
    }
  }, [gameState.score, highScore]);

  const spawnPiece = useCallback(() => {
    const newPiece = randomPiece();
    if (!isValidMove(gameState.grid, newPiece, 0, 0)) {
      setGameState((prev) => ({ ...prev, gameOver: true }));
      setIsPlaying(false);
      return null;
    }
    return newPiece;
  }, [gameState.grid]);

  const startGame = () => {
    setGameState({
      grid: createEmptyGrid(),
      activePiece: randomPiece(),
      score: 0,
      gameOver: false,
      level: 1,
      lines: 0,
    });
    setIsPlaying(true);
  };

  const move = useCallback(
    (x: number, y: number) => {
      if (!gameState.activePiece || gameState.gameOver || !isPlaying) return false;

      if (isValidMove(gameState.grid, gameState.activePiece, x, y)) {
        setGameState((prev) => ({
          ...prev,
          activePiece: {
            ...prev.activePiece!,
            x: prev.activePiece!.x + x,
            y: prev.activePiece!.y + y,
          },
        }));
        return true;
      }
      return false;
    },
    [gameState, isPlaying]
  );

  const rotatePiece = useCallback(() => {
    if (!gameState.activePiece || gameState.gameOver || !isPlaying) return;

    const newShape = rotate(gameState.activePiece.shape);
    if (isValidMove(gameState.grid, gameState.activePiece, 0, 0, newShape)) {
      setGameState((prev) => ({
        ...prev,
        activePiece: { ...prev.activePiece!, shape: newShape },
      }));
    } else {
        // Wall kick attempts (simplified)
        // Try moving left
        if (isValidMove(gameState.grid, gameState.activePiece, -1, 0, newShape)) {
             setGameState((prev) => ({
                ...prev,
                activePiece: { ...prev.activePiece!, shape: newShape, x: prev.activePiece!.x - 1 },
              }));
        } 
        // Try moving right
        else if (isValidMove(gameState.grid, gameState.activePiece, 1, 0, newShape)) {
             setGameState((prev) => ({
                ...prev,
                activePiece: { ...prev.activePiece!, shape: newShape, x: prev.activePiece!.x + 1 },
              }));
        }
    }
  }, [gameState, isPlaying]);

  const hardDrop = useCallback(() => {
    if (!gameState.activePiece || gameState.gameOver || !isPlaying) return;
    
    let dropY = 0;
    while(isValidMove(gameState.grid, gameState.activePiece, 0, dropY + 1)) {
        dropY++;
    }
    
    // Apply the move directly to update state immediately before locking
    setGameState(prev => {
        if(!prev.activePiece) return prev;
        const droppedPiece = { ...prev.activePiece, y: prev.activePiece.y + dropY };
        return {
            ...prev,
            activePiece: droppedPiece
        }
    });
    
    // Force a lock in the next tick
    setTimeout(() => lockPiece(), 0);

  }, [gameState, isPlaying]); // Added lockPiece to deps by not including it, but logic needs to be robust

  const lockPiece = useCallback(() => {
    setGameState((prev) => {
      if (!prev.activePiece) return prev;

      // Double check validity before locking to prevent bugs
      // Actually, if we are here, it means we tried to move down and failed, or hard dropped
      
      const newGrid = mergePieceToGrid(prev.grid, prev.activePiece);
      const { newGrid: clearedGrid, linesCleared } = checkLines(newGrid);

      // Scoring: 100, 300, 500, 800
      const lineScores = [0, 100, 300, 500, 800];
      const points = lineScores[linesCleared] * prev.level;
      const newLines = prev.lines + linesCleared;
      const newLevel = Math.floor(newLines / 10) + 1;

      const nextPiece = randomPiece();
      // Check game over immediately on spawn
      const gameOver = !isValidMove(clearedGrid, nextPiece, 0, 0);

      return {
        ...prev,
        grid: clearedGrid,
        activePiece: gameOver ? null : nextPiece,
        score: prev.score + points,
        lines: newLines,
        level: newLevel,
        gameOver: gameOver,
      };
    });
    
    if (gameState.gameOver) {
        setIsPlaying(false);
    }
  }, [gameState.activePiece, gameState.grid, gameState.level, gameState.lines, gameState.score]); // dependencies

  const tick = useCallback(() => {
    if (!gameState.activePiece || gameState.gameOver || !isPlaying) return;

    if (isValidMove(gameState.grid, gameState.activePiece, 0, 1)) {
      setGameState((prev) => ({
        ...prev,
        activePiece: { ...prev.activePiece!, y: prev.activePiece!.y + 1 },
      }));
    } else {
      lockPiece();
    }
  }, [gameState, isPlaying, lockPiece]);

  useEffect(() => {
    if (isPlaying) {
      const speed = Math.max(100, 800 - (gameState.level - 1) * 50);
      gameLoopRef.current = setInterval(tick, speed);
    } else {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    }

    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [isPlaying, gameState.level, tick]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!isPlaying) return;

      switch (e.key) {
        case "ArrowLeft":
          move(-1, 0);
          break;
        case "ArrowRight":
          move(1, 0);
          break;
        case "ArrowDown":
          move(0, 1); // Soft drop
          break;
        case "ArrowUp":
          rotatePiece();
          break;
        case " ":
          hardDrop();
          break;
      }
    },
    [isPlaying, move, rotatePiece, hardDrop]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleKeyDown]);

  // Touch controls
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
      // Horizontal swipe
      if (Math.abs(deltaX) > 30) {
        move(deltaX > 0 ? 1 : -1, 0);
      }
    } else {
      // Vertical swipe
      if (deltaY > 30) {
        // Down swipe - Soft drop (or hard drop if very fast? stick to soft for safety)
        move(0, 1);
      } else if (deltaY < -30) {
        // Up swipe - Rotate
        rotatePiece();
      }
    }
    
    // Detect tap for hard drop? Or maybe just rotate? 
    // Let's stick to swipe for now. Maybe tap to rotate is better?
    if (Math.abs(deltaX) < 10 && Math.abs(deltaY) < 10) {
        rotatePiece(); // Tap to rotate is intuitive
    }

    touchStartRef.current = null;
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-4xl mx-auto p-4">
      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Game Board */}
        <div className="relative">
            <div 
                className="bg-gray-900 border-4 border-gray-700 rounded-lg overflow-hidden touch-none select-none relative"
                style={{
                    display: "grid",
                    gridTemplateColumns: `repeat(${COLS}, 1fr)`,
                    gridTemplateRows: `repeat(${ROWS}, 1fr)`,
                    width: "300px", // Fixed width for consistency
                    height: "600px",
                }}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
            >
                {/* Render Grid */}
                {gameState.grid.map((row, y) =>
                    row.map((cell, x) => (
                        <div
                            key={`${y}-${x}`}
                            className={`
                                border-[0.5px] border-gray-800/30 
                                ${cell ? COLOR_MAP[cell] : "bg-transparent"}
                            `}
                        />
                    ))
                )}

                {/* Render Ghost Piece */}
                {isPlaying && gameState.activePiece && (
                    (() => {
                         const ghostY = getGhostPieceY(gameState.grid, gameState.activePiece);
                         return gameState.activePiece.shape.map((row, r) =>
                            row.map((val, c) => {
                                if (val) {
                                     return (
                                        <div
                                            key={`ghost-${r}-${c}`}
                                            className={`absolute ${COLOR_MAP['ghost']}`}
                                            style={{
                                                width: `${100/COLS}%`,
                                                height: `${100/ROWS}%`,
                                                left: `${(gameState.activePiece!.x + c) * (100/COLS)}%`,
                                                top: `${(ghostY + r) * (100/ROWS)}%`,
                                                pointerEvents: "none"
                                            }}
                                        />
                                     );
                                }
                                return null;
                            })
                        );
                    })()
                )}

                {/* Render Active Piece */}
                {isPlaying && gameState.activePiece && gameState.activePiece.shape.map((row, r) =>
                    row.map((val, c) => {
                        if (val) {
                            return (
                                <div
                                    key={`active-${r}-${c}`}
                                    className={`absolute ${COLOR_MAP[gameState.activePiece!.color]} border border-white/20`}
                                    style={{
                                        width: `${100/COLS}%`,
                                        height: `${100/ROWS}%`,
                                        left: `${(gameState.activePiece!.x + c) * (100/COLS)}%`,
                                        top: `${(gameState.activePiece!.y + r) * (100/ROWS)}%`,
                                        transition: "top 0.1s linear, left 0.1s linear" 
                                    }}
                                />
                            );
                        }
                        return null;
                    })
                )}

                {/* Overlays */}
                {!isPlaying && !gameState.gameOver && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/60 z-10">
                        <button 
                            onClick={startGame}
                            className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xl rounded-lg transition-transform hover:scale-105 shadow-lg border-2 border-blue-400"
                        >
                            Start Game
                        </button>
                    </div>
                )}

                {gameState.gameOver && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-10 backdrop-blur-sm">
                        <h2 className="text-red-500 text-4xl font-bold mb-6 animate-pulse">Game Over</h2>
                        <div className="text-white text-xl mb-8">Score: {gameState.score}</div>
                        <button 
                            onClick={startGame}
                            className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xl rounded-lg transition-transform hover:scale-105 shadow-lg border-2 border-blue-400"
                        >
                            Try Again
                        </button>
                    </div>
                )}
            </div>
        </div>

        {/* Sidebar / Controls */}
        <div className="flex flex-col gap-6 min-w-[200px]">
            <div className="bg-white dark:bg-zinc-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-zinc-700">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">Tetris</h1>
                
                <div className="space-y-4">
                     <div>
                        <div className="text-sm text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">Score</div>
                        <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{gameState.score}</div>
                    </div>
                    <div>
                        <div className="text-sm text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">High Score</div>
                        <div className="text-2xl font-bold text-gray-800 dark:text-white">{highScore}</div>
                    </div>
                     <div>
                        <div className="text-sm text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">Level</div>
                        <div className="text-xl font-bold text-gray-800 dark:text-white">{gameState.level}</div>
                    </div>
                    <div>
                        <div className="text-sm text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">Lines</div>
                        <div className="text-xl font-bold text-gray-800 dark:text-white">{gameState.lines}</div>
                    </div>
                </div>
            </div>

            {/* Mobile Controls Guide */}
            <div className="bg-white dark:bg-zinc-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-zinc-700 text-sm text-gray-600 dark:text-gray-300">
                <h3 className="font-bold mb-2">Controls</h3>
                <ul className="space-y-1">
                    <li>⬆️ / Tap: Rotate</li>
                    <li>⬅️ / Swipe Left: Move Left</li>
                    <li>➡️ / Swipe Right: Move Right</li>
                    <li>⬇️ / Swipe Down: Soft Drop</li>
                    <li>Space: Hard Drop</li>
                </ul>
            </div>

            {/* On-screen controls for mobile (optional but good for accessibility) */}
            <div className="grid grid-cols-3 gap-2 sm:hidden mt-auto">
                <div />
                <button 
                    className="w-14 h-14 bg-gray-200 dark:bg-zinc-700 rounded-full flex items-center justify-center active:bg-blue-500 active:text-white transition-colors"
                    onClick={() => rotatePiece()}
                >
                    ↻
                </button>
                <div />
                <button 
                    className="w-14 h-14 bg-gray-200 dark:bg-zinc-700 rounded-full flex items-center justify-center active:bg-blue-500 active:text-white transition-colors"
                    onClick={() => move(-1, 0)}
                >
                    ←
                </button>
                <button 
                    className="w-14 h-14 bg-gray-200 dark:bg-zinc-700 rounded-full flex items-center justify-center active:bg-blue-500 active:text-white transition-colors"
                    onClick={() => move(0, 1)}
                >
                    ↓
                </button>
                <button 
                    className="w-14 h-14 bg-gray-200 dark:bg-zinc-700 rounded-full flex items-center justify-center active:bg-blue-500 active:text-white transition-colors"
                    onClick={() => move(1, 0)}
                >
                    →
                </button>
            </div>
             <button 
                    className="w-full h-12 bg-gray-200 dark:bg-zinc-700 rounded-lg flex items-center justify-center font-bold uppercase tracking-wider active:bg-red-500 active:text-white transition-colors sm:hidden"
                    onClick={() => hardDrop()}
                >
                    Drop
            </button>
        </div>
      </div>
    </div>
  );
}