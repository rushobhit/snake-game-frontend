import { useState, useEffect, useRef, useCallback } from 'react';
import { INITIAL_SNAKE, INITIAL_DIRECTION, DIFFICULTY, DIRECTIONS } from '../utils/constants';
import { randomFood, hasCollision, isSamePosition } from '../utils/gameUtils';
import { soundManager } from '../utils/sounds';

/**
 * React Concept: Custom Hooks & State Managers
 * 
 * In React, we extract stateful logic into functions prefixing with "use" (like useSnakeGame).
 * This separates visual presentation (App.jsx) from pure operational logic (game timers, coordinates).
 */
export function useSnakeGame() {
  
  // Coordinates representing the snake's body segments: [{x, y}, ...]
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  
  // Active speed vector direction: {x, y}
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  
  // Active food item position: {x, y, points, color}
  const [food, setFood] = useState(randomFood(INITIAL_SNAKE));
  
  // Game scores tracking
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  
  // Game status coordinates
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [difficulty, setDifficulty] = useState(DIFFICULTY.MEDIUM);
  const [lastDifficulty, setLastDifficulty] = useState(null);
  
  // Countdown overlay timer counter (3 -> 2 -> 1 -> GO)
  const [countdown, setCountdown] = useState(null);

  // Combo mechanics: multiplier increases with rapid consumption
  const [combo, setCombo] = useState(1);
  
  /**
   * React Concept: State vs References (useRef)
   * 
   * A reference (`useRef`) holds a value in memory like state, but:
   * 1. Modifying a ref does NOT cause a component repaint/re-render.
   * 2. It keeps the same object reference across renders.
   * 
   * Below, we use comboRef to mutate the combo value immediately during the 
   * frame tick calculation without waiting for a state batch render update.
   */
  const comboRef = useRef(1);
  const comboDecayTimer = useRef(null);
  
  // Track metrics logs across the active play session
  const statsRef = useRef({
    startTime: 0,
    totalKeystrokes: 0,
    totalFoodEaten: 0,
    totalTimeBetweenFood: 0,
    lastFoodTime: 0,
    maxCombo: 1
  });

  // Input direction queues to prevent double-press direction collision (e.g. self-bite on fast left->up)
  const directionQueueRef = useRef([]);
  const currentDirectionRef = useRef(INITIAL_DIRECTION);

  /**
   * React Concept: Memoized Callbacks (useCallback)
   * 
   * In React, every time a component re-renders, all functions declared inside it 
   * are recreated. This is usually fine, but if we pass these functions to subcomponents, 
   * the subcomponents will re-render thinking the function is a new prop!
   * 
   * useCallback wraps the function and returns a "memoized" version. As long as the variables 
   * in the dependency array (here, [isRunning, isPaused, countdown, gameOver]) do not change, 
   * React returns the exact same function reference, avoiding unnecessary child re-renders.
   */
  const changeDirection = useCallback((newDirection) => {
    // Disable inputs if game is inactive
    if (!isRunning || isPaused || countdown !== null || gameOver) return;

    statsRef.current.totalKeystrokes += 1;

    // Fetch the last direction coordinate in queue (or the active direction)
    const lastQueuedDir = directionQueueRef.current.length > 0 
      ? directionQueueRef.current[directionQueueRef.current.length - 1] 
      : currentDirectionRef.current;

    // Check if the input is opposite (180 degree U-turn)
    const isOpposite =
      lastQueuedDir.x + newDirection.x === 0 &&
      lastQueuedDir.y + newDirection.y === 0;

    // Prevent U-turns and duplicates in queue
    if (!isOpposite && (lastQueuedDir.x !== newDirection.x || lastQueuedDir.y !== newDirection.y)) {
      if (directionQueueRef.current.length < 3) {
        directionQueueRef.current.push(newDirection);
      }
    }
  }, [isRunning, isPaused, countdown, gameOver]);

  // Pause / Resume triggers
  const togglePause = useCallback(() => {
    if (isRunning && !gameOver && countdown === null) {
      setIsPaused((prev) => !prev);
      if (isPaused) {
        statsRef.current.lastFoodTime = Date.now();
      }
    }
  }, [isRunning, gameOver, countdown, isPaused]);

  // Key Event listeners setup
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore keys if focusing on inputs
      if (document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA')) {
        return;
      }

      // Spacebar triggers pause
      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        togglePause();
        return;
      }

      // Map arrow inputs
      const keyMap = {
        ArrowUp: DIRECTIONS.UP,
        ArrowDown: DIRECTIONS.DOWN,
        ArrowLeft: DIRECTIONS.LEFT,
        ArrowRight: DIRECTIONS.RIGHT,
      };

      const newDirection = keyMap[e.key];
      if (newDirection) {
        e.preventDefault();
        changeDirection(newDirection);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [changeDirection, togglePause]);

  // Countdown timer scheduler
  useEffect(() => {
    if (countdown === null) return;
    
    if (countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      return () => clearTimeout(timer); // Clean up timeout to prevent ticks on fast unmounts
    } else if (countdown === 0) {
      const timer = setTimeout(() => {
        setCountdown(null);
        const now = Date.now();
        statsRef.current.startTime = now;
        statsRef.current.lastFoodTime = now;
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  // Reset combo decay timer
  const resetComboTimer = () => {
    if (comboDecayTimer.current) clearTimeout(comboDecayTimer.current);
    comboDecayTimer.current = setTimeout(() => {
      setCombo(1);
      comboRef.current = 1;
    }, 2500);
  };

  // Compile final game stats
  const calculateAnalytics = () => {
    const timePlayedMins = (Date.now() - statsRef.current.startTime) / 60000;
    const apm = timePlayedMins > 0 ? Math.round(statsRef.current.totalKeystrokes / timePlayedMins) : 0;
    const avgFoodTimeMs = statsRef.current.totalFoodEaten > 0 
      ? Math.round(statsRef.current.totalTimeBetweenFood / statsRef.current.totalFoodEaten) 
      : 0;
    
    setAnalytics({
      apm,
      avgFoodTimeMs,
      maxCombo: statsRef.current.maxCombo
    });
  };

  // Core gameplay interval loop
  useEffect(() => {
    if (!isRunning || gameOver || isPaused || countdown !== null) return;

    const interval = setInterval(() => {
      // Dequeue next queued direction input
      if (directionQueueRef.current.length > 0) {
        const nextDir = directionQueueRef.current.shift();
        currentDirectionRef.current = nextDir;
        setDirection(nextDir);
      }

      setSnake((prevSnake) => {
        // Calculate new head coordinates
        const newHead = {
          x: prevSnake[0].x + currentDirectionRef.current.x,
          y: prevSnake[0].y + currentDirectionRef.current.y,
        };

        // Exclude tail tip segment from checks to allow trailing moves
        const bodyToCheck = prevSnake.slice(0, -1);

        // Check self/wall collisions
        if (hasCollision(newHead, bodyToCheck)) {
          soundManager.playGameOver();
          setGameOver(true);
          setIsRunning(false);
          if (comboDecayTimer.current) clearTimeout(comboDecayTimer.current);
          calculateAnalytics();
          return prevSnake;
        }

        // Shift head into snake array
        const newSnake = [newHead, ...prevSnake];

        // Check if food eaten
        if (isSamePosition(newHead, food)) {
          if (food.type === 'golden') {
            soundManager.playGoldenEat();
          } else {
            soundManager.playEat();
          }

          const now = Date.now();
          statsRef.current.totalTimeBetweenFood += (now - statsRef.current.lastFoodTime);
          statsRef.current.lastFoodTime = now;
          statsRef.current.totalFoodEaten += 1;

          const pointsEarned = Math.floor((food.points || 1) * comboRef.current);
          const newScore = score + pointsEarned;
          
          setScore(newScore);
          setHighScore((prev) => Math.max(prev, newScore));
          setFood(randomFood(newSnake));
          
          // Increment Combo (Max x4.0)
          const newCombo = Math.min(comboRef.current + 0.5, 4.0);
          comboRef.current = newCombo;
          setCombo(newCombo);
          if (newCombo > statsRef.current.maxCombo) {
            statsRef.current.maxCombo = newCombo;
          }
          
          resetComboTimer();

          return newSnake;
        }

        // Remove tail element if no food was eaten
        newSnake.pop();
        return newSnake;
      });
    }, difficulty.speed);

    // Clean-up: clear interval immediately on pause/game-over/unmount
    return () => clearInterval(interval);
  }, [isRunning, gameOver, isPaused, countdown, food, score, difficulty]);

  // Restart trigger
  const startGame = () => {
    const freshSnake = [...INITIAL_SNAKE];
    setSnake(freshSnake);
    setDirection(INITIAL_DIRECTION);
    currentDirectionRef.current = INITIAL_DIRECTION;
    directionQueueRef.current = [];
    setFood(randomFood(freshSnake));
    setScore(0);
    setCombo(1);
    comboRef.current = 1;
    setGameOver(false);
    setIsPaused(false);
    setIsRunning(true);
    setLastDifficulty(difficulty);
    setCountdown(3);
    setAnalytics(null);
    
    statsRef.current = {
      startTime: 0,
      totalKeystrokes: 0,
      totalFoodEaten: 0,
      totalTimeBetweenFood: 0,
      lastFoodTime: 0,
      maxCombo: 1
    };
  };

  const changeDifficulty = (newDifficulty) => {
    if (!isRunning && countdown === null) {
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
    lastDifficulty,
    countdown,
    combo,
    analytics,
    changeDirection,
    startGame,
    togglePause,
    changeDifficulty,
  };
}