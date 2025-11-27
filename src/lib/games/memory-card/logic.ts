export interface Card {
  id: number;
  content: string;
  isFlipped: boolean;
  isMatched: boolean;
}

export type Difficulty = "EASY" | "MEDIUM" | "HARD";

// Emojis for card content
const EMOJIS = [
  "🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼",
  "🐨", "🐯", "🦁", "🐮", "🐷", "🐸", "🐵", "🐔",
  "🐧", "🐦", "🐤", "🦆", "🦅", "🦉", "🦇", "🐺",
  "🐗", "🐴", "🦄", "🐝", "🐛", "🦋", "🐌", "🐞",
];

export const getGameConfig = (difficulty: Difficulty) => {
  switch (difficulty) {
    case "EASY":
      return { pairs: 6, cols: 3 }; // 12 cards
    case "MEDIUM":
      return { pairs: 10, cols: 4 }; // 20 cards
    case "HARD":
      return { pairs: 15, cols: 5 }; // 30 cards
    default:
      return { pairs: 6, cols: 3 };
  }
};

export const initializeGame = (difficulty: Difficulty): Card[] => {
  const { pairs } = getGameConfig(difficulty);
  const selectedEmojis = EMOJIS.slice(0, pairs);
  
  // Create pairs
  const cards: Card[] = [
    ...selectedEmojis.map((emoji, index) => ({
      id: index * 2,
      content: emoji,
      isFlipped: false,
      isMatched: false,
    })),
    ...selectedEmojis.map((emoji, index) => ({
      id: index * 2 + 1,
      content: emoji,
      isFlipped: false,
      isMatched: false,
    })),
  ];

  // Shuffle
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }

  return cards;
};

export const flipCard = (cards: Card[], id: number): { cards: Card[], flippedCount: number } => {
    const newCards = cards.map(card => {
        if (card.id === id) {
            return { ...card, isFlipped: true };
        }
        return card;
    });

    const flippedCount = newCards.filter(c => c.isFlipped && !c.isMatched).length;
    return { cards: newCards, flippedCount };
}

export const checkMatch = (cards: Card[]): { cards: Card[], isMatch: boolean } => {
    const flippedCards = cards.filter(c => c.isFlipped && !c.isMatched);
    
    if (flippedCards.length !== 2) {
        return { cards, isMatch: false };
    }

    const [card1, card2] = flippedCards;
    const isMatch = card1.content === card2.content;

    const newCards = cards.map(card => {
        if (card.id === card1.id || card.id === card2.id) {
             if (isMatch) {
                 return { ...card, isMatched: true };
             } else {
                 return { ...card, isFlipped: true }; // Keep them flipped briefly
             }
        }
        return card;
    });

    return { cards: newCards, isMatch };
}

export const resetFlipped = (cards: Card[]): Card[] => {
    return cards.map(card => {
        if (card.isFlipped && !card.isMatched) {
            return { ...card, isFlipped: false };
        }
        return card;
    });
}