/**
 * Global game settings, initial coordinate mappings, direction definitions,
 * speed settings based on difficulty levels, and properties for the different food items.
 */

// Grid dimension settings
export const GRID_SIZE = 25;
export const CELL_SIZE = 20;

// Initial snake coordinate positions
export const INITIAL_SNAKE = [
  { x: 12, y: 12 },
  { x: 11, y: 12 },
  { x: 10, y: 12 },
];

// Initial direction vector (moving RIGHT)
export const INITIAL_DIRECTION = { x: 1, y: 0 };

// Direction vectors mapping to grid changes
export const DIRECTIONS = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
};

// Speed options in milliseconds between moves based on game difficulty settings
export const DIFFICULTY = {
  EASY: { label: 'Easy', speed: 200 },
  MEDIUM: { label: 'Medium', speed: 150 },
  HARD: { label: 'Hard', speed: 100 },
};

// Properties for the food varieties: points and colors
export const FOOD_TYPES = {
  NORMAL: { type: 'normal', points: 1, color: '#ef4444' }, // Red
  GOLDEN: { type: 'golden', points: 5, color: '#fbbf24' }, // Gold
};
