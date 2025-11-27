"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  GameState,
  Direction,
  initializeGame,
  moveSnake,
  GRID_SIZE,
  INITIAL_SPEED,
} from "@/lib/games/snake/logic";

const SPEEDS = {
  SLOW: { label: "慢速", value: 200 },
  NORMAL: { label: "正常", value: 150 },
  FAST: { label: "快速", value: 100 },
};

export default function SnakeGame() {
  const [gameState, setGameState] = useState<GameState>(initializeGame(GRID_SIZE));
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSpeed, setCurrentSpeed] = useState(SPEEDS.NORMAL.value);
  const [selectedSpeed, setSelectedSpeed] = useState(SPEEDS.NORMAL.value);
  const [highScore, setHighScore] = useState(0);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const lastDirectionRef = useRef<Direction>("UP"); // Prevent 180 degree turns in one tick

  useEffect(() => {
    const savedHighScore = localStorage.getItem("snake-highscore");
    if (savedHighScore) {
      setHighScore(parseInt(savedHighScore, 10));
    }
  }, []);

  useEffect(() => {
    if (gameState.score > highScore) {
      setHighScore(gameState.score);
      localStorage.setItem("snake-highscore", gameState.score.toString());
    }
  }, [gameState.score, highScore]);

  const startGame = () => {
    setGameState(initializeGame(GRID_SIZE));
    setIsPlaying(true);
    setCurrentSpeed(selectedSpeed);
    lastDirectionRef.current = "UP";
  };

  const stopGame = useCallback(() => {
    setIsPlaying(false);
    if (gameLoopRef.current) {
      clearInterval(gameLoopRef.current);
    }
  }, []);

  const changeDirection = useCallback((newDirection: Direction) => {
    const currentDirection = lastDirectionRef.current;
    
    // Prevent 180 degree turns
    if (newDirection === "UP" && currentDirection === "DOWN") return;
    if (newDirection === "DOWN" && currentDirection === "UP") return;
    if (newDirection === "LEFT" && currentDirection === "RIGHT") return;
    if (newDirection === "RIGHT" && currentDirection === "LEFT") return;

    // We modify the state directly here to ensure rapid key presses are registered
    // efficiently before the next tick, but practically we update state via setGameState
    setGameState((prev) => ({ ...prev, direction: newDirection }));
    lastDirectionRef.current = newDirection; 
  }, []);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!isPlaying) return;

      switch (e.key) {
        case "ArrowUp":
          e.preventDefault();
          changeDirection("UP");
          break;
        case "ArrowDown":
          e.preventDefault();
          changeDirection("DOWN");
          break;
        case "ArrowLeft":
          e.preventDefault();
          changeDirection("LEFT");
          break;
        case "ArrowRight":
          e.preventDefault();
          changeDirection("RIGHT");
          break;
      }
    },
    [isPlaying, changeDirection]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleKeyDown]);

  useEffect(() => {
    if (isPlaying) {
      gameLoopRef.current = setInterval(() => {
        setGameState((prev) => {
          const newState = moveSnake(prev, GRID_SIZE);
          if (newState.gameOver) {
            stopGame();
          }
          // Update last direction processed by the game loop
          lastDirectionRef.current = newState.direction;
          return newState;
        });
      }, currentSpeed);
    } else {
        if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    }

    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [isPlaying, currentSpeed, stopGame]);

  // Touch controls
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;

    const touch = e.touches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;

    // Use a smaller threshold for move to make it more responsive
    if (Math.abs(deltaX) > 30 || Math.abs(deltaY) > 30) {
      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        changeDirection(deltaX > 0 ? "RIGHT" : "LEFT");
      } else {
        changeDirection(deltaY > 0 ? "DOWN" : "UP");
      }
      // Reset start point to avoid multiple triggers for the same swipe
      touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    }
  };

  const handleTouchEnd = () => {
    touchStartRef.current = null;
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-md mx-auto p-4">
      <div className="flex flex-col w-full mb-4 gap-4">
        <div className="flex justify-between items-center w-full">
            <div className="text-xl font-bold dark:text-white">贪吃蛇</div>
            <div className="flex gap-4">
                <div className="text-gray-600 dark:text-gray-300">得分: {gameState.score}</div>
                <div className="text-gray-600 dark:text-gray-300">最高: {highScore}</div>
            </div>
        </div>
        
        <div className="flex justify-center gap-2">
            {Object.values(SPEEDS).map((s) => (
                <button
                    key={s.value}
                    onClick={() => setSelectedSpeed(s.value)}
                    className={`
                        px-4 py-2 rounded-full text-sm font-medium transition-colors
                        ${selectedSpeed === s.value
                            ? "bg-blue-600 text-white"
                            : "bg-gray-200 dark:bg-zinc-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-zinc-600"
                        }
                    `}
                >
                    {s.label}
                </button>
            ))}
        </div>
      </div>

      <div
        className="relative bg-gray-900 border-4 border-gray-700 rounded-lg overflow-hidden touch-none"
        style={{
            width: "100%",
            aspectRatio: "1/1",
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {!isPlaying && !gameState.gameOver && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-10">
                <button
                    onClick={startGame}
                    className="px-6 py-3 bg-green-500 text-white font-bold rounded-lg hover:bg-green-600 transition-colors"
                >
                    开始游戏
                </button>
            </div>
        )}
        
        {gameState.gameOver && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 z-10">
                <h2 className="text-red-500 text-3xl font-bold mb-4">游戏结束</h2>
                <button
                    onClick={startGame}
                    className="px-6 py-3 bg-green-500 text-white font-bold rounded-lg hover:bg-green-600 transition-colors"
                >
                    再试一次
                </button>
            </div>
        )}

        {/* Grid Renderer */}
        <div 
            style={{
                display: "grid",
                gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
                gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`,
                width: "100%",
                height: "100%",
            }}
        >
            {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
                const x = i % GRID_SIZE;
                const y = Math.floor(i / GRID_SIZE);
                const isSnakeHead = gameState.snake[0].x === x && gameState.snake[0].y === y;
                const isSnakeBody = gameState.snake.some((s, index) => index !== 0 && s.x === x && s.y === y);
                const isFood = gameState.food.x === x && gameState.food.y === y;

                let cellClass = "bg-gray-800/50";
                if (isSnakeHead) cellClass = "bg-green-400";
                else if (isSnakeBody) cellClass = "bg-green-600";
                else if (isFood) cellClass = "bg-red-500 rounded-full scale-75";

                return <div key={i} className={`${cellClass} border-[0.5px] border-gray-800/20`} />;
            })}
        </div>
      </div>

      <div className="mt-6 flex flex-col items-center gap-2">
         <p className="text-gray-500 text-sm">滑动或使用方向键移动</p>
         
         {/* On-screen controls for mobile/desktop fallback */}
         <div className="grid grid-cols-3 gap-2 mt-2 sm:hidden">
            <div />
            <button 
                className="w-12 h-12 bg-gray-200 dark:bg-zinc-700 rounded-full flex items-center justify-center active:bg-gray-300 dark:active:bg-zinc-600"
                onClick={() => changeDirection("UP")}
            >
                ↑
            </button>
            <div />
            <button 
                className="w-12 h-12 bg-gray-200 dark:bg-zinc-700 rounded-full flex items-center justify-center active:bg-gray-300 dark:active:bg-zinc-600"
                onClick={() => changeDirection("LEFT")}
            >
                ←
            </button>
            <button 
                className="w-12 h-12 bg-gray-200 dark:bg-zinc-700 rounded-full flex items-center justify-center active:bg-gray-300 dark:active:bg-zinc-600"
                onClick={() => changeDirection("DOWN")}
            >
                ↓
            </button>
            <button 
                className="w-12 h-12 bg-gray-200 dark:bg-zinc-700 rounded-full flex items-center justify-center active:bg-gray-300 dark:active:bg-zinc-600"
                onClick={() => changeDirection("RIGHT")}
            >
                →
            </button>
         </div>
      </div>
    </div>
  );
}