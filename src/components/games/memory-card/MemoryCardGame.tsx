"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Card,
  Difficulty,
  initializeGame,
  flipCard,
  checkMatch,
  resetFlipped,
  getGameConfig,
} from "@/lib/games/memory-card/logic";

export default function MemoryCardGame() {
  const [difficulty, setDifficulty] = useState<Difficulty>("EASY");
  const [cards, setCards] = useState<Card[]>([]);
  const [moves, setMoves] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [won, setWon] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  
  // Initialize game
  useEffect(() => {
    startNewGame(difficulty);
  }, [difficulty]);

  const startNewGame = (diff: Difficulty) => {
    const newCards = initializeGame(diff);
    setCards(newCards);
    setMoves(0);
    setWon(false);
    setIsProcessing(false);
    setGameStarted(false);
  };

  const handleCardClick = (id: number) => {
    if (isProcessing || won) return;
    
    const clickedCard = cards.find(c => c.id === id);
    if (!clickedCard || clickedCard.isFlipped || clickedCard.isMatched) return;

    if (!gameStarted) setGameStarted(true);

    // 1. Flip the card
    const { cards: newCards, flippedCount } = flipCard(cards, id);
    setCards(newCards);

    // 2. If 2 cards are flipped, check for match
    if (flippedCount === 2) {
      setIsProcessing(true);
      setMoves(prev => prev + 1);

      const { cards: matchedCards, isMatch } = checkMatch(newCards);
      
      if (isMatch) {
        setCards(matchedCards);
        setIsProcessing(false);
        
        // Check win condition
        if (matchedCards.every(c => c.isMatched)) {
          setWon(true);
        }
      } else {
        // Not a match, show briefly then flip back
        setTimeout(() => {
          setCards(resetFlipped(matchedCards)); // matchedCards here still has them flipped but not matched
          setIsProcessing(false);
        }, 1000);
      }
    }
  };

  const config = getGameConfig(difficulty);

  return (
    <div className="flex flex-col items-center justify-center p-2 w-full max-w-4xl mx-auto">
      <div className="flex flex-row justify-between items-center w-full max-w-md mb-2 gap-2">
        <h1 className="text-lg font-bold dark:text-white">Memory</h1>
        
        <div className="flex gap-1 bg-gray-200 dark:bg-zinc-800 p-0.5 rounded-lg">
          {(["EASY", "MEDIUM", "HARD"] as Difficulty[]).map((d) => (
            <button
              key={d}
              onClick={() => setDifficulty(d)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                difficulty === d
                  ? "bg-white dark:bg-zinc-600 text-blue-600 dark:text-white shadow-sm"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-zinc-700"
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-between items-center w-full max-w-md mb-2 px-1">
         <div className="text-sm font-semibold text-gray-700 dark:text-gray-300">
             Moves: <span className="text-blue-600 dark:text-blue-400">{moves}</span>
         </div>
         <button
            onClick={() => startNewGame(difficulty)}
            className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors text-xs font-bold"
         >
            Restart
         </button>
      </div>

      <div
        className="grid gap-1 w-full max-w-sm mx-auto p-1"
        style={{
            gridTemplateColumns: `repeat(${config.cols}, minmax(0, 1fr))`,
        }}
      >
        {cards.map((card) => {
          const isRevealed = card.isFlipped || card.isMatched;
          return (
            <div
              key={card.id}
              onClick={() => handleCardClick(card.id)}
              className={`
                  aspect-square relative cursor-pointer transition-all duration-300 [transform-style:preserve-3d]
                  ${isRevealed ? "[transform:rotateY(180deg)]" : ""}
              `}
            >
              <div className={`
                  absolute inset-0 rounded-md sm:rounded-lg shadow-sm flex items-center justify-center border-2
                  ${isRevealed
                      ? "bg-white dark:bg-zinc-800 [transform:rotateY(180deg)] " + (card.isMatched ? "border-green-500 bg-green-50 dark:bg-green-900/20" : "border-gray-200 dark:border-zinc-700")
                      : "bg-gradient-to-br from-blue-500 to-blue-600 border-blue-400/50"
                  }
              `}>
                 {isRevealed ? (
                     <span className="text-xl sm:text-3xl select-none">{card.content}</span>
                 ) : (
                     <span className="text-lg opacity-50 text-white select-none">?</span>
                 )}
              </div>
            </div>
          );
        })}
      </div>

      {won && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-zinc-900 p-8 rounded-2xl shadow-2xl max-w-sm w-full text-center transform scale-100 animate-in fade-in zoom-in duration-300">
                <div className="text-6xl mb-4">🎉</div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">You Won!</h2>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                    You completed the <strong>{difficulty}</strong> mode in <strong>{moves}</strong> moves.
                </p>
                <button
                    onClick={() => startNewGame(difficulty)}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-transform hover:scale-105"
                >
                    Play Again
                </button>
            </div>
         </div>
      )}
    </div>
  );
}