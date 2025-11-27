"use client";

import React, { useState, useEffect } from "react";
import {
  GameState,
  initializeGame,
  moveDisk,
  canMove,
} from "@/lib/games/hanoi/logic";

export default function HanoiGame() {
  const [diskCount, setDiskCount] = useState(3);
  const [gameState, setGameState] = useState<GameState>(initializeGame(3));
  const [selectedTower, setSelectedTower] = useState<number | null>(null);

  useEffect(() => {
    startNewGame();
  }, [diskCount]);

  const startNewGame = () => {
    setGameState(initializeGame(diskCount));
    setSelectedTower(null);
  };

  const handleTowerClick = (towerIndex: number) => {
    if (gameState.won) return;

    if (selectedTower === null) {
      // Select source tower if it has disks
      if (gameState.towers[towerIndex].length > 0) {
        setSelectedTower(towerIndex);
      }
    } else {
      // Attempt move
      if (selectedTower === towerIndex) {
        // Deselect
        setSelectedTower(null);
      } else {
        // Move
        if (canMove(gameState.towers[selectedTower], gameState.towers[towerIndex])) {
          const newState = moveDisk(gameState, selectedTower, towerIndex);
          setGameState(newState);
          setSelectedTower(null);
        } else {
          // Invalid move feedback?
          // Just deselect for now or shake?
          setSelectedTower(null);
        }
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-4 w-full max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-center w-full mb-8 gap-4">
        <h1 className="text-3xl font-bold dark:text-white">汉诺塔</h1>
        
        <div className="flex items-center gap-4">
            <div className="flex flex-col">
                <label className="text-xs font-bold text-gray-500 uppercase">层数</label>
                <input
                    type="range"
                    min="3"
                    max="10"
                    value={diskCount}
                    onChange={(e) => setDiskCount(parseInt(e.target.value))}
                    className="w-32"
                />
                <div className="text-center text-sm font-bold text-gray-700 dark:text-gray-300">{diskCount}</div>
            </div>
            <button
                onClick={startNewGame}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors"
            >
                重新开始
            </button>
        </div>
      </div>

      <div className="flex flex-col items-center mb-8">
          <div className="text-xl font-semibold text-gray-700 dark:text-gray-300">
              步数: <span className="text-blue-600 dark:text-blue-400">{gameState.moves}</span>
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              最少需要 {Math.pow(2, diskCount) - 1} 步
          </div>
      </div>

      {/* Game Area */}
      <div className="flex justify-around items-end w-full h-96 bg-gray-200 dark:bg-zinc-800 rounded-xl p-4 relative">
          {[0, 1, 2].map((towerIndex) => (
              <div 
                key={towerIndex}
                onClick={() => handleTowerClick(towerIndex)}
                className={`
                    relative w-1/3 h-full flex flex-col-reverse items-center cursor-pointer group
                    ${selectedTower === towerIndex ? "bg-blue-50 dark:bg-blue-900/10" : "hover:bg-gray-100 dark:hover:bg-zinc-700/50"}
                    rounded-lg transition-colors
                `}
              >
                  {/* Pole */}
                  <div className="absolute bottom-0 w-4 h-[90%] bg-gray-400 dark:bg-gray-600 rounded-t-lg pointer-events-none" />
                  
                  {/* Base */}
                  <div className="absolute bottom-0 w-full h-2 bg-gray-500 dark:bg-gray-500 rounded-sm pointer-events-none" />

                  {/* Disks */}
                  <div className="flex flex-col-reverse items-center w-full z-10 mb-2">
                    {gameState.towers[towerIndex].map((disk, i) => {
                        const isTop = i === gameState.towers[towerIndex].length - 1;
                        const isSelected = selectedTower === towerIndex && isTop;
                        
                        return (
                            <div
                                key={disk.id}
                                className={`
                                    h-6 sm:h-8 rounded-md shadow-sm border border-black/10
                                    ${disk.color}
                                    ${isSelected ? "translate-y-[-20px] shadow-xl ring-2 ring-white" : ""}
                                    transition-all duration-200
                                `}
                                style={{
                                    width: `${disk.width}%`,
                                    maxWidth: "90%"
                                }}
                            />
                        );
                    })}
                  </div>
              </div>
          ))}
      </div>

      {gameState.won && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-zinc-900 p-8 rounded-2xl shadow-2xl max-w-sm w-full text-center transform scale-100 animate-in fade-in zoom-in duration-300">
                <div className="text-6xl mb-4">🏆</div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">挑战成功!</h2>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                    你用了 <strong>{gameState.moves}</strong> 步完成了 {diskCount} 层汉诺塔。
                </p>
                <div className="text-xs text-gray-400 mb-6">
                    最少步数: {Math.pow(2, diskCount) - 1}
                </div>
                <button
                    onClick={startNewGame}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-transform hover:scale-105"
                >
                    再玩一次
                </button>
            </div>
         </div>
      )}
      
      <div className="mt-8 text-center text-gray-500 dark:text-gray-400 text-sm">
        <p>点击柱子选择顶部的盘子，再点击另一个柱子移动。</p>
        <p>盘子只能移动到更大的盘子上或空柱子上。</p>
      </div>
    </div>
  );
}