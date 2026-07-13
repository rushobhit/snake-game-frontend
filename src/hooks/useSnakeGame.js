import { useState, useEffect, useRef, useCallback } from 'react';
import { INITIAL_SNAKE, INITIAL_DIRECTION, DIFFICULTY, DIRECTIONS } from '../utils/constants';
import { randomFood, hasCollision, isSamePosition } from '../utils/gameUtils';
import { soundManager } from '../utils/sounds';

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
  const [lastDifficulty, setLastDifficulty] = useState(null);
  const [countdown, setCountdown] = useState(null);

  // Competitive Systems
  const [combo, setCombo] = useState(1);
  const comboRef = useRef(1);
  const comboDecayTimer = useRef(null);
  
  // Analytics
  const [analytics, setAnalytics] = useState(null);
  const statsRef = useRef({
    startTime: 0,
    totalKeystrokes: 0,
    totalFoodEaten: 0,
    totalTimeBetweenFood: 0,
    lastFoodTime: 0,
    maxCombo: 1
  });

  const directionQueueRef = useRef([]);
  const currentDirectionRef = useRef(INITIAL_DIRECTION);

  const changeDirection = useCallback((newDirection) => {
    // Only queue if game is running and not paused
    if (!isRunning || isPaused || countdown !== null || gameOver) return;

    statsRef.current.totalKeystrokes += 1;

    // Get the last requested direction (or current if queue is empty)
    const lastQueuedDir = directionQueueRef.current.length > 0 
      ? directionQueueRef.current[directionQueueRef.current.length - 1] 
      : currentDirectionRef.current;

    const isOpposite =
      lastQueuedDir.x + newDirection.x === 0 &&
      lastQueuedDir.y + newDirection.y === 0;

    // Avoid 180 U-turns and don't queue multiple identical directions in a row
    if (!isOpposite && (lastQueuedDir.x !== newDirection.x || lastQueuedDir.y !== newDirection.y)) {
      if (directionQueueRef.current.length < 3) {
        directionQueueRef.current.push(newDirection);
      }
    }
  }, [isRunning, isPaused, countdown, gameOver]);

  const togglePause = useCallback(() => {
    if (isRunning && !gameOver && countdown === null) {
      setIsPaused((prev) => !prev);
      if (isPaused) {
        // Resuming, adjust timers
        statsRef.current.lastFoodTime = Date.now();
      }
    }
  }, [isRunning, gameOver, countdown, isPaused]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Space' || e.key === ' ') {
        if (document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA')) {
          return;
        }
        e.preventDefault();
        togglePause();
        return;
      }

      const keyMap = {
        ArrowUp: DIRECTIONS.UP,
        ArrowDown: DIRECTIONS.DOWN,
        ArrowLeft: DIRECTIONS.LEFT,
        ArrowRight: DIRECTIONS.RIGHT,
        w: DIRECTIONS.UP,
        s: DIRECTIONS.DOWN,
        a: DIRECTIONS.LEFT,
        d: DIRECTIONS.RIGHT,
      };

      const newDirection = keyMap[e.key.toLowerCase()] || keyMap[e.key];
      if (newDirection) {
        e.preventDefault();
        changeDirection(newDirection);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [changeDirection, togglePause]);

  // Countdown timer
  useEffect(() => {
    if (countdown === null) return;
    
    if (countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0) {
      const timer = setTimeout(() => {
        setCountdown(null);
        // Start timers
        const now = Date.now();
        statsRef.current.startTime = now;
        statsRef.current.lastFoodTime = now;
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const resetComboTimer = () => {
    if (comboDecayTimer.current) clearTimeout(comboDecayTimer.current);
    comboDecayTimer.current = setTimeout(() => {
      setCombo(1);
      comboRef.current = 1;
    }, 2500); // 2.5 seconds to maintain combo
  };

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

  // Game loop
  useEffect(() => {
    if (!isRunning || gameOver || isPaused || countdown !== null) return;

    const interval = setInterval(() => {
      // Process input queue
      if (directionQueueRef.current.length > 0) {
        const nextDir = directionQueueRef.current.shift();
        currentDirectionRef.current = nextDir;
        setDirection(nextDir);
      }

      setSnake((prevSnake) => {
        const newHead = {
          x: prevSnake[0].x + currentDirectionRef.current.x,
          y: prevSnake[0].y + currentDirectionRef.current.y,
        };

        const bodyToCheck = prevSnake.slice(0, -1);

        if (hasCollision(newHead, bodyToCheck)) {
          soundManager.playGameOver();
          setGameOver(true);
          setIsRunning(false);
          if (comboDecayTimer.current) clearTimeout(comboDecayTimer.current);
          calculateAnalytics();
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        if (isSamePosition(newHead, food)) {
          // Play Audio
          if (food.type === 'golden') {
            soundManager.playGoldenEat();
          } else {
            soundManager.playEat();
          }

          // Analytics
          const now = Date.now();
          statsRef.current.totalTimeBetweenFood += (now - statsRef.current.lastFoodTime);
          statsRef.current.lastFoodTime = now;
          statsRef.current.totalFoodEaten += 1;

          // Score & Combo
          const pointsEarned = Math.floor((food.points || 1) * comboRef.current);
          const newScore = score + pointsEarned;
          
          setScore(newScore);
          setHighScore((prev) => Math.max(prev, newScore));
          setFood(randomFood(newSnake));
          
          // Increment Combo
          const newCombo = Math.min(comboRef.current + 0.5, 4.0); // Max x4.0 multiplier
          comboRef.current = newCombo;
          setCombo(newCombo);
          if (newCombo > statsRef.current.maxCombo) {
            statsRef.current.maxCombo = newCombo;
          }
          
          resetComboTimer();

          return newSnake;
        }

        newSnake.pop();
        return newSnake;
      });
    }, difficulty.speed);

    return () => clearInterval(interval);
  }, [isRunning, gameOver, isPaused, countdown, food, score, difficulty]);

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