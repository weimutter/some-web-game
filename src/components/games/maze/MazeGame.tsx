"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  MazeGenerator,
  solveMaze,
  DIFFICULTIES,
  Difficulty,
  Point,
} from "@/lib/games/maze/logic";

export default function MazeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>("EASY");
  const [useFog, setUseFog] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  
  // Game State
  const [maze, setMaze] = useState<number[][]>([]);
  const [path, setPath] = useState<Point[]>([]);
  const [hintPath, setHintPath] = useState<Point[]>([]);
  const [startPos, setStartPos] = useState<Point>({ x: 1, y: 1 });
  const [endPos, setEndPos] = useState<Point>({ x: 1, y: 1 });

  // Interaction State
  const isDragging = useRef(false);

  // Initialize Game
  useEffect(() => {
    startNewGame();
  }, [difficulty]);

  const startNewGame = () => {
    const config = DIFFICULTIES[difficulty];
    const generator = new MazeGenerator(config.cols, config.rows);
    const newMaze = generator.generate();
    
    setMaze(newMaze);
    setStartPos({ x: 1, y: 1 });
    setEndPos({ x: generator.cols - 2, y: generator.rows - 2 });
    setPath([{ x: 1, y: 1 }]);
    setHintPath([]);
    setShowHint(false);
    setGameWon(false);
    isDragging.current = false;
  };

  const getHint = () => {
    if (showHint) {
      setShowHint(false);
      return;
    }
    const solvedPath = solveMaze(maze, startPos, endPos);
    setHintPath(solvedPath);
    setShowHint(true);
  };

  // Draw Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Calculate cell size
    const config = DIFFICULTIES[difficulty];
    // Ensure odd dimensions match logic
    const cols = config.cols % 2 === 0 ? config.cols + 1 : config.cols;
    const rows = config.rows % 2 === 0 ? config.rows + 1 : config.rows;
    
    const cellSize = Math.floor(Math.min(canvas.width / cols, canvas.height / rows));
    
    // Center the maze
    const offsetX = (canvas.width - cols * cellSize) / 2;
    const offsetY = (canvas.height - rows * cellSize) / 2;

    // Clear
    ctx.fillStyle = "#18181b"; // Zinc 900
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Maze Walls
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        // Fog of War Check
        let isVisible = true;
        if (useFog && !gameWon) {
          const playerPos = path[path.length - 1];
          const dist = Math.sqrt(Math.pow(x - playerPos.x, 2) + Math.pow(y - playerPos.y, 2));
          if (dist > 4) isVisible = false;
        }

        if (isVisible) {
          if (maze[y] && maze[y][x] === 1) {
            ctx.fillStyle = "#3f3f46"; // Zinc 700
            ctx.fillRect(offsetX + x * cellSize, offsetY + y * cellSize, cellSize + 1, cellSize + 1);
          } else {
            ctx.fillStyle = "#f4f4f5"; // Zinc 100
            ctx.fillRect(offsetX + x * cellSize, offsetY + y * cellSize, cellSize + 1, cellSize + 1);
          }
        } else {
          ctx.fillStyle = "#000000"; // Fog color
          ctx.fillRect(offsetX + x * cellSize, offsetY + y * cellSize, cellSize + 1, cellSize + 1);
        }
      }
    }

    // Draw Hint Path
    if (showHint && hintPath.length > 0) {
      ctx.strokeStyle = "rgba(255, 215, 0, 0.3)"; // Gold transparent
      ctx.lineWidth = cellSize * 0.4;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      hintPath.forEach((p, i) => {
        const px = offsetX + p.x * cellSize + cellSize / 2;
        const py = offsetY + p.y * cellSize + cellSize / 2;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
    }

    // Draw Start and End
    // Start
    ctx.fillStyle = "#22c55e"; // Green 500
    ctx.fillRect(
      offsetX + startPos.x * cellSize + cellSize * 0.2,
      offsetY + startPos.y * cellSize + cellSize * 0.2,
      cellSize * 0.6,
      cellSize * 0.6
    );
    
    // End
    ctx.fillStyle = "#ef4444"; // Red 500
    ctx.fillRect(
      offsetX + endPos.x * cellSize + cellSize * 0.2,
      offsetY + endPos.y * cellSize + cellSize * 0.2,
      cellSize * 0.6,
      cellSize * 0.6
    );

    // Draw Player Path
    if (path.length > 0) {
      ctx.strokeStyle = "#3b82f6"; // Blue 500
      ctx.lineWidth = cellSize * 0.3;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      path.forEach((p, i) => {
        const px = offsetX + p.x * cellSize + cellSize / 2;
        const py = offsetY + p.y * cellSize + cellSize / 2;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      // Draw Player Head
      const head = path[path.length - 1];
      ctx.fillStyle = "#ef4444"; // Red 500
      ctx.beginPath();
      ctx.arc(
        offsetX + head.x * cellSize + cellSize / 2,
        offsetY + head.y * cellSize + cellSize / 2,
        cellSize * 0.3,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

  }, [maze, path, hintPath, showHint, difficulty, useFog, gameWon, startPos, endPos]);

  // Input Handling
  const handleInput = useCallback((clientX: number, clientY: number, isStart: boolean) => {
    if (gameWon) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    const config = DIFFICULTIES[difficulty];
    const cols = config.cols % 2 === 0 ? config.cols + 1 : config.cols;
    const rows = config.rows % 2 === 0 ? config.rows + 1 : config.rows;
    const cellSize = Math.floor(Math.min(canvas.width / cols, canvas.height / rows));
    const offsetX = (canvas.width - cols * cellSize) / 2;
    const offsetY = (canvas.height - rows * cellSize) / 2;

    const cellX = Math.floor((x - offsetX) / cellSize);
    const cellY = Math.floor((y - offsetY) / cellSize);

    // Valid cell check
    if (cellX < 0 || cellX >= cols || cellY < 0 || cellY >= rows) return;
    if (maze[cellY] && maze[cellY][cellX] === 1) return; // Hit wall

    const currentPos = path[path.length - 1];

    if (isStart) {
      // Only start dragging if clicked near current path end
      if (Math.abs(cellX - currentPos.x) <= 1 && Math.abs(cellY - currentPos.y) <= 1) {
        isDragging.current = true;
      }
    }

    if (isDragging.current) {
      // Check continuity (must be neighbor)
      if (Math.abs(cellX - currentPos.x) + Math.abs(cellY - currentPos.y) === 1) {
        // Check if backtracking
        if (path.length > 1 && path[path.length - 2].x === cellX && path[path.length - 2].y === cellY) {
          setPath(prev => prev.slice(0, -1));
        } else {
          // Check if already in path (simple loop prevention/cutting)
          const existingIndex = path.findIndex(p => p.x === cellX && p.y === cellY);
          if (existingIndex !== -1) {
             setPath(prev => prev.slice(0, existingIndex + 1));
          } else {
             setPath(prev => [...prev, { x: cellX, y: cellY }]);
          }
        }

        // Check Win
        if (cellX === endPos.x && cellY === endPos.y) {
          setGameWon(true);
          isDragging.current = false;
        }
      }
    }
  }, [gameWon, maze, path, difficulty, endPos]);

  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    (e.target as Element).setPointerCapture(e.pointerId);
    handleInput(e.clientX, e.clientY, true);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    e.preventDefault();
    handleInput(e.clientX, e.clientY, false);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    e.preventDefault();
    isDragging.current = false;
    try {
      (e.target as Element).releasePointerCapture(e.pointerId);
    } catch (err) {
      // Ignore errors if pointer capture was lost
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-4xl mx-auto p-4 min-h-screen">
      <h1 className="text-3xl font-bold dark:text-white mb-4">Maze Challenge</h1>

      {/* Controls */}
      <div className="flex flex-wrap gap-4 justify-center mb-4">
        <div className="flex bg-gray-200 dark:bg-zinc-800 p-1 rounded-lg">
          {(Object.keys(DIFFICULTIES) as Difficulty[]).map((d) => (
            <button
              key={d}
              onClick={() => setDifficulty(d)}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${
                difficulty === d
                  ? "bg-white dark:bg-zinc-600 text-blue-600 dark:text-white shadow-sm"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-zinc-700"
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <button
          onClick={() => setUseFog(!useFog)}
          className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${
            useFog ? "bg-purple-600 text-white" : "bg-gray-200 dark:bg-zinc-800 text-gray-700 dark:text-gray-300"
          }`}
        >
          {useFog ? "Fog: ON" : "Fog: OFF"}
        </button>

        <button
          onClick={getHint}
          disabled={gameWon}
          className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg text-sm font-bold transition-colors disabled:opacity-50"
        >
          {showHint ? "Hide Hint" : "Hint"}
        </button>

        <button
          onClick={startNewGame}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold transition-colors"
        >
          New Game
        </button>
      </div>

      {/* Canvas Container */}
      <div className="relative p-1 bg-gray-800 rounded-xl shadow-2xl overflow-hidden touch-none">
        <canvas
          ref={canvasRef}
          width={600}
          height={600}
          className="max-w-full max-h-[70vh] bg-black cursor-crosshair touch-none"
          style={{ touchAction: 'none' }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        />
        
        {gameWon && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-10">
            <div className="text-center p-8 bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl animate-in zoom-in">
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-3xl font-bold text-green-600 mb-2">Maze Solved!</h2>
              <button
                onClick={startNewGame}
                className="mt-6 px-8 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl transition-transform hover:scale-105"
              >
                Next Level
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="mt-4 text-sm text-gray-500 dark:text-gray-400 text-center">
        Drag the red dot to the red square (End). <br/>
        Don't hit the walls!
      </p>
    </div>
  );
}