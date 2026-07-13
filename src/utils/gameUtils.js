import { GRID_SIZE, FOOD_TYPES } from './constants';

export const CELL_SIZE = 20;

export const INITIAL_SNAKE = [
  { x: 8, y: 10 },
  { x: 7, y: 10 },
  { x: 6, y: 10 },
];

export const INITIAL_DIRECTION = { x: 1, y: 0 };

/**
 * Generates a random coordinate for food that doesn't overlap the snake or obstacles.
 * Has a 10% chance to generate a Golden Apple.
 *
 * @param {Array} snake Array of snake coordinate segments
 * @param {Array} obstacles Array of obstacle coordinates
 * @returns {Object} Food coordinates with type, points, and color properties
 */
export function randomFood(snake, obstacles = []) {
  let food;
  const occupiedSet = new Set([
    ...snake.map(s => `${s.x},${s.y}`),
    ...obstacles.map(o => `${o.x},${o.y}`)
  ]);

  do {
    food = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
  } while (occupiedSet.has(`${food.x},${food.y}`));

  // 10% chance for a Golden Apple
  const isGolden = Math.random() < 0.1;
  const foodProps = isGolden ? FOOD_TYPES.GOLDEN : FOOD_TYPES.NORMAL;

  return { ...food, ...foodProps };
}

/**
 * Generate random coordinate list representing obstacles on the grid based on difficulty.
 *
 * @param {Object} difficulty Difficulty config level
 * @param {Array} snake Snake segment list
 * @returns {Array} Obstacle coordinate list
 */
export function generateObstacles(difficulty, snake) {
  let obstacleCount = 0;
  if (difficulty.label === 'Medium') obstacleCount = 3;
  if (difficulty.label === 'Hard') obstacleCount = 8;

  const obstacles = [];
  const occupiedSet = new Set(snake.map(s => `${s.x},${s.y}`));
  
  // Don't spawn obstacles too close to the snake's initial head position
  const safeZoneX = [INITIAL_SNAKE[0].x - 2, INITIAL_SNAKE[0].x + 2];
  const safeZoneY = [INITIAL_SNAKE[0].y - 2, INITIAL_SNAKE[0].y + 2];

  while (obstacles.length < obstacleCount) {
    const obs = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    
    const isSafeZone = obs.x >= safeZoneX[0] && obs.x <= safeZoneX[1] &&
                       obs.y >= safeZoneY[0] && obs.y <= safeZoneY[1];

    if (!occupiedSet.has(`${obs.x},${obs.y}`) && !isSafeZone) {
      obstacles.push(obs);
      occupiedSet.add(`${obs.x},${obs.y}`);
    }
  }

  return obstacles;
}

/**
 * Utility check if two coordinates are exactly equal.
 */
export function isSamePosition(a, b) {
  return a.x === b.x && a.y === b.y;
}

/**
 * Check if the snake head coordinates hit a wall, snake body segment, or obstacle.
 *
 * @param {Object} head Head coordinates
 * @param {Array} snake Snake segment list
 * @param {Array} obstacles Obstacle list
 * @param {boolean} wallWrap Toggle boundary wrapping behavior instead of solid walls
 * @returns {boolean} True if collision is detected
 */
export function hasCollision(head, snake, obstacles = [], wallWrap = false) {
  const isWallCollision =
    head.x < 0 || head.y < 0 || head.x >= GRID_SIZE || head.y >= GRID_SIZE;

  if (!wallWrap && isWallCollision) {
    return true;
  }

  // Optimized O(1) lookups via Set
  const bodySet = new Set(snake.map(segment => `${segment.x},${segment.y}`));
  if (bodySet.has(`${head.x},${head.y}`)) return true;

  const obstacleSet = new Set(obstacles.map(obs => `${obs.x},${obs.y}`));
  if (obstacleSet.has(`${head.x},${head.y}`)) return true;

  return false;
}

/**
 * Wrap coordinates around boundaries if wrapping is enabled.
 */
export function wrapPosition(head) {
  return {
    x: (head.x + GRID_SIZE) % GRID_SIZE,
    y: (head.y + GRID_SIZE) % GRID_SIZE,
  };
}