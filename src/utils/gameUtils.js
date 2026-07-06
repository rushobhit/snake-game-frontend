import { GRID_SIZE, FOOD_TYPES } from './constants';

export const CELL_SIZE = 20;

export const INITIAL_SNAKE = [
  { x: 8, y: 10 },
  { x: 7, y: 10 },
  { x: 6, y: 10 },
];

export const INITIAL_DIRECTION = { x: 1, y: 0 };

export function randomFood(snake) {
  let food;

  do {
    food = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
  } while (
    snake.some((segment) => segment.x === food.x && segment.y === food.y)
  );

  // 10% chance for a Golden Apple
  const isGolden = Math.random() < 0.1;
  const foodProps = isGolden ? FOOD_TYPES.GOLDEN : FOOD_TYPES.NORMAL;

  return { ...food, ...foodProps };
}

export function isSamePosition(a, b) {
  return a.x === b.x && a.y === b.y;
}

export function hasCollision(head, snake) {
  const wallCollision =
    head.x < 0 || head.y < 0 || head.x >= GRID_SIZE || head.y >= GRID_SIZE;

  const selfCollision = snake.some(
    (segment) => segment.x === head.x && segment.y === head.y
  );

  return wallCollision || selfCollision;
}