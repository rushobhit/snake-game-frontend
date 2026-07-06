import { useState, useEffect, useRef, useCallback } from 'react';
import { INITIAL_SNAKE, INITIAL_DIRECTION, DIFFICULTY, DIRECTIONS } from '../utils/constants';
import { randomFood, hasCollision, isSamePosition } from '../utils/gameUtils';

export function useSnakeGame() {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState(randomFood(INITIAL_SNAKE));
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [difficulty, setDifficulty] = useState(DIFFICULTY.MEDIUM);

  const directionRef = useRef(INITIAL_DIRECTION);

  const changeDirection = useCallback((newDirection) => {
    const current = directionRef.current;
    const isOpposite =
      current.x + newDirection.x === 0 &&
      current.y + newDirection.y === 0;

    if (!isOpposite && !isPaused) {
      directionRef.current = newDirection;
      setDirection(newDirection);
    }
  }, [isPaused]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        togglePause();
        return;
      }

      const keyMap = {
        ArrowUp: DIRECTIONS.UP,
        ArrowDown: DIRECTIONS.DOWN,
        ArrowLeft: DIRECTIONS.LEFT,
        ArrowRight: DIRECTIONS.RIGHT,
      };

      const newDirection = keyMap[e.key];
      if (newDirection) {
        changeDirection(newDirection);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [changeDirection]);

  // Game loop
  useEffect(() => {
    if (!isRunning || gameOver || isPaused) return;

    const interval = setInterval(() => {
      setSnake((prevSnake) => {
        const newHead = {
          x: prevSnake[0].x + directionRef.current.x,
          y: prevSnake[0].y + directionRef.current.y,
        };

        const bodyToCheck = prevSnake.slice(0, -1);

        if (hasCollision(newHead, bodyToCheck)) {
          setGameOver(true);
          setIsRunning(false);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        if (isSamePosition(newHead, food)) {
          const newScore = score + (food.points || 1);
          setScore(newScore);
          setHighScore((prev) => Math.max(prev, newScore));
          setFood(randomFood(newSnake));
          return newSnake;
        }

        newSnake.pop();
        return newSnake;
      });
    }, difficulty.speed);

    return () => clearInterval(interval);
  }, [isRunning, gameOver, isPaused, food, score, difficulty]);

  const startGame = () => {
    const freshSnake = [...INITIAL_SNAKE];
    setSnake(freshSnake);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setFood(randomFood(freshSnake));
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
    setIsRunning(true);
  };

  const togglePause = () => {
    if (isRunning && !gameOver) {
      setIsPaused((prev) => !prev);
    }
  };

  const changeDifficulty = (newDifficulty) => {
    if (!isRunning) {
      setDifficulty(newDifficulty);
    }
  };

  return {
    snake,
    direction,
    food,
    score,
    highScore,
    isRunning,
    isPaused,
    gameOver,
    difficulty,
    changeDirection,
    startGame,
    togglePause,
    changeDifficulty,
  };
}
