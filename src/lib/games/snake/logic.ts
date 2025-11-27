export type Point = { x: number; y: number };
export type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";

export const GRID_SIZE = 20;
export const INITIAL_SPEED = 150;

export interface GameState {
  snake: Point[];
  food: Point;
  direction: Direction;
  gameOver: boolean;
  score: number;
}

export const getRandomFood = (snake: Point[], gridSize: number): Point => {
  let food: Point;
  while (true) {
    food = {
      x: Math.floor(Math.random() * gridSize),
      y: Math.floor(Math.random() * gridSize),
    };
    const isOnSnake = snake.some((segment) => segment.x === food.x && segment.y === food.y);
    if (!isOnSnake) break;
  }
  return food;
};

export const initializeGame = (gridSize: number): GameState => {
  const initialSnake = [
    { x: 10, y: 10 },
    { x: 10, y: 11 },
    { x: 10, y: 12 },
  ];
  return {
    snake: initialSnake,
    food: getRandomFood(initialSnake, gridSize),
    direction: "UP",
    gameOver: false,
    score: 0,
  };
};

export const moveSnake = (
  currentState: GameState,
  gridSize: number
): GameState => {
  if (currentState.gameOver) return currentState;

  const head = { ...currentState.snake[0] };

  switch (currentState.direction) {
    case "UP":
      head.y -= 1;
      break;
    case "DOWN":
      head.y += 1;
      break;
    case "LEFT":
      head.x -= 1;
      break;
    case "RIGHT":
      head.x += 1;
      break;
  }

  // Check collision with walls
  if (head.x < 0 || head.x >= gridSize || head.y < 0 || head.y >= gridSize) {
    return { ...currentState, gameOver: true };
  }

  // Check collision with self
  if (currentState.snake.some((segment) => segment.x === head.x && segment.y === head.y)) {
    return { ...currentState, gameOver: true };
  }

  const newSnake = [head, ...currentState.snake];
  let newFood = currentState.food;
  let newScore = currentState.score;

  // Check if food eaten
  if (head.x === currentState.food.x && head.y === currentState.food.y) {
    newScore += 1;
    newFood = getRandomFood(newSnake, gridSize);
  } else {
    newSnake.pop();
  }

  return {
    ...currentState,
    snake: newSnake,
    food: newFood,
    score: newScore,
  };
};