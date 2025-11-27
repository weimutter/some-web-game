"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  MoleHole,
  initializeGrid,
  getRandomHoleIndex,
  getMoleDuration,
  GAME_DURATION,
} from "@/lib/games/whack-a-mole/logic";

export default function WhackAMoleGame() {
  const [grid, setGrid] = useState<MoleHole[]>(initializeGrid());
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [isPlaying, setIsPlaying] = useState(false);
  const [highScore, setHighScore] = useState(0);
  const [lastHoleIndex, setLastHoleIndex] = useState<number | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const moleTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const savedHighScore = localStorage.getItem("whack-a-mole-highscore");
    if (savedHighScore) {
      setHighScore(parseInt(savedHighScore, 10));
    }
  }, []);

  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem("whack-a-mole-highscore", score.toString());
    }
  }, [score, highScore]);

  const startGame = () => {
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setIsPlaying(true);
    setGrid(initializeGrid());
    setLastHoleIndex(null);
  };

  const stopGame = useCallback(() => {
    setIsPlaying(false);
    if (timerRef.current) clearInterval(timerRef.current);
    if (moleTimerRef.current) clearTimeout(moleTimerRef.current);
  }, []);

  // Game timer
  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            stopGame();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, stopGame]);

  // Mole spawner
  const spawnMole = useCallback(() => {
    if (!isPlaying) return;

    const holeIndex = getRandomHoleIndex(lastHoleIndex);
    setLastHoleIndex(holeIndex);

    setGrid((prev) =>
      prev.map((hole, index) =>
        index === holeIndex ? { ...hole, hasMole: true, isHit: false } : { ...hole, hasMole: false, isHit: false }
      )
    );

    const duration = getMoleDuration(score);

    moleTimerRef.current = setTimeout(() => {
       if (isPlaying) spawnMole();
    }, duration);

  }, [isPlaying, lastHoleIndex, score]);

  // Start spawning when game starts
  useEffect(() => {
    if (isPlaying) {
      spawnMole();
    }
    return () => {
      if (moleTimerRef.current) clearTimeout(moleTimerRef.current);
    };
  }, [isPlaying]); // spawnMole is in dependency via closure but we want to trigger once on isPlaying true


  const whack = (index: number) => {
    if (!isPlaying) return;

    const hole = grid[index];
    if (hole.hasMole && !hole.isHit) {
      setScore((prev) => prev + 1);
      setGrid((prev) =>
        prev.map((h, i) => (i === index ? { ...h, isHit: true } : h))
      );
      
      // Haptic feedback
      if (navigator.vibrate) navigator.vibrate(50);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-4 w-full max-w-lg mx-auto">
      <div className="flex justify-between w-full mb-6">
        <div>
           <div className="text-sm text-gray-500 dark:text-gray-400 font-bold uppercase">Score</div>
           <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">{score}</div>
        </div>
        <div className="text-center">
            <div className="text-sm text-gray-500 dark:text-gray-400 font-bold uppercase">Time</div>
            <div className={`text-3xl font-bold ${timeLeft <= 10 ? 'text-red-500 animate-pulse' : 'text-gray-800 dark:text-white'}`}>
                {timeLeft}s
            </div>
        </div>
        <div className="text-right">
           <div className="text-sm text-gray-500 dark:text-gray-400 font-bold uppercase">High</div>
           <div className="text-3xl font-bold text-gray-800 dark:text-white">{highScore}</div>
        </div>
      </div>

      <div className="relative bg-green-700/80 p-6 rounded-2xl shadow-xl border-b-8 border-green-900 w-full aspect-square max-w-sm">
        <div className="grid grid-cols-3 gap-4 h-full">
            {grid.map((hole) => (
                <div 
                    key={hole.id} 
                    className="relative bg-amber-900/60 rounded-full shadow-inner flex items-center justify-center overflow-hidden cursor-pointer"
                    onMouseDown={() => whack(hole.id)}
                    onTouchStart={(e) => { e.preventDefault(); whack(hole.id); }} // Prevent default to avoid delay/scrolling
                >
                    {/* Hole Shadow */}
                    <div className="absolute top-0 w-full h-1/2 bg-black/20 rounded-t-full pointer-events-none" />

                    {/* Mole */}
                    <div 
                        className={`
                            absolute w-[70%] h-[70%] bg-amber-600 rounded-t-full rounded-b-xl border-4 border-amber-800 flex items-center justify-center transition-transform duration-100
                            ${hole.hasMole ? "translate-y-2" : "translate-y-[150%]"}
                            ${hole.isHit ? "scale-95 bg-red-500" : ""}
                        `}
                    >
                         {/* Face */}
                         <div className="relative w-full h-full">
                            {/* Eyes */}
                            <div className="absolute top-[25%] left-[20%] w-[15%] h-[15%] bg-black rounded-full" />
                            <div className="absolute top-[25%] right-[20%] w-[15%] h-[15%] bg-black rounded-full" />
                             {/* Nose */}
                             <div className="absolute top-[45%] left-[50%] -translate-x-1/2 w-[30%] h-[20%] bg-pink-300 rounded-full" />
                             
                             {/* Hit Effect */}
                             {hole.isHit && (
                                 <div className="absolute -top-4 -right-4 text-4xl font-bold text-white drop-shadow-md animate-bounce">
                                     💢
                                 </div>
                             )}
                         </div>
                    </div>
                </div>
            ))}
        </div>
        
        {/* Overlays */}
        {!isPlaying && timeLeft === GAME_DURATION && (
             <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[2px] rounded-2xl z-10">
                <button 
                    onClick={startGame}
                    className="px-8 py-4 bg-yellow-400 hover:bg-yellow-300 text-yellow-900 font-black text-2xl rounded-xl shadow-lg border-b-4 border-yellow-600 transition-transform active:scale-95 active:border-b-0"
                >
                    PLAY!
                </button>
            </div>
        )}

        {!isPlaying && timeLeft === 0 && (
             <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-[2px] rounded-2xl z-10 text-white">
                <h2 className="text-4xl font-black mb-2 text-yellow-400">TIME'S UP!</h2>
                <p className="text-xl mb-6">Final Score: {score}</p>
                <button 
                    onClick={startGame}
                    className="px-8 py-4 bg-yellow-400 hover:bg-yellow-300 text-yellow-900 font-black text-2xl rounded-xl shadow-lg border-b-4 border-yellow-600 transition-transform active:scale-95 active:border-b-0"
                >
                    AGAIN?
                </button>
            </div>
        )}
      </div>

      <div className="mt-8 text-center text-gray-500 dark:text-gray-400">
        <p>Tap the moles as fast as you can!</p>
        <p className="text-xs mt-2">Difficulty increases as you score higher.</p>
      </div>
    </div>
  );
}