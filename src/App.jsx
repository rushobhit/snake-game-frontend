import { useEffect, useRef, useState } from 'react';
import SnakeBoard from './components/SnakeBoard';
import ScoreBoard from './components/ScoreBoard';
import ControlsInfo from './components/ControlsInfo';
import { getTopScores, saveScore } from './services/scoreService';
import {
  INITIAL_DIRECTION,
  INITIAL_SNAKE,
  hasCollision,
  isSamePosition,
  randomFood,
} from './utils/gameUtils';
import './index.css';

export default function App() {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState(randomFood(INITIAL_SNAKE));
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [playerName, setPlayerName] = useState('Shobhit');
  const [leaderboard, setLeaderboard] = useState([]);

  const directionRef = useRef(INITIAL_DIRECTION);
  const scoreSavedRef = useRef(false);

  // Detect touch devices
  const isMobile =
  typeof window !== "undefined" &&
  window.matchMedia("(pointer: coarse)").matches;

  // Shared direction change function
  const changeDirection = (newDirection) => {
    const current = directionRef.current;

    const isOpposite =
      current.x + newDirection.x === 0 &&
      current.y + newDirection.y === 0;

    if (!isOpposite) {
      directionRef.current = newDirection;
      setDirection(newDirection);
    }
  };

  useEffect(() => {
    loadLeaderboard();
  }, []);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e) => {
      const keyMap = {
        ArrowUp: { x: 0, y: -1 },
        ArrowDown: { x: 0, y: 1 },
        ArrowLeft: { x: -1, y: 0 },
        ArrowRight: { x: 1, y: 0 },
      };

      const newDirection = keyMap[e.key];

      if (newDirection) {
        changeDirection(newDirection);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Game loop
  useEffect(() => {
    if (!isRunning || gameOver) return;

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
          const newScore = score + 1;
          setScore(newScore);
          setHighScore((prev) => Math.max(prev, newScore));
          setFood(randomFood(newSnake));
          return newSnake;
        }

        newSnake.pop();
        return newSnake;
      });
    }, 150);

    return () => clearInterval(interval);
  }, [isRunning, gameOver, food, score]);

  useEffect(() => {
    if (!gameOver || scoreSavedRef.current) return;

    scoreSavedRef.current = true;
    handleSaveScore(score);
  }, [gameOver, score]);

  const startGame = () => {
    const freshSnake = [...INITIAL_SNAKE];

    setSnake(freshSnake);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setFood(randomFood(freshSnake));
    setScore(0);
    setGameOver(false);
    setIsRunning(true);
    scoreSavedRef.current = false;
  };

  const handleSaveScore = async (finalScore) => {
    if (!playerName.trim()) return;

    try {
      await saveScore(playerName, finalScore);
      await loadLeaderboard();
    } catch (error) {
      console.error('Score save failed:', error);
    }
  };

  const loadLeaderboard = async () => {
    try {
      const data = await getTopScores();
      setLeaderboard(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Leaderboard fetch failed:', error);
      setLeaderboard([]);
    }
  };

  return (
    <div className="app">
      <div className="game-container">
        <div className="game-left">
          <h1 className="game-title">Snake Game</h1>

          <SnakeBoard snake={snake} food={food} />

          {isMobile && (
  <div className="mobile-controls">
    <button
      type="button"
      className="control-btn"
      onPointerDown={() => changeDirection({ x: 0, y: -1 })}
    >
      ↑
    </button>

    <div className="middle-row">
      <button
        type="button"
        className="control-btn"
        onPointerDown={() => changeDirection({ x: -1, y: 0 })}
      >
        ←
      </button>

      <button
        type="button"
        className="control-btn"
        onPointerDown={() => changeDirection({ x: 1, y: 0 })}
      >
        →
      </button>
    </div>

    <button
      type="button"
      className="control-btn"
      onPointerDown={() => changeDirection({ x: 0, y: 1 })}
    >
      ↓
    </button>
  </div>
)}
        </div>

        <div className="game-right">
          <div className="top-panel">
            <input
              className="player-input"
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Enter player name"
            />

            <button type="button" className="start-btn" onClick={startGame}>
              {gameOver ? 'Restart Game' : 'Start Game'}
            </button>
          </div>

          <ScoreBoard
            score={score}
            highScore={highScore}
            gameOver={gameOver}
          />

          <ControlsInfo />

          <div className="leaderboard">
            <h3>Top Scores</h3>

            <ul>
              {leaderboard.length > 0 ? (
                leaderboard.map((item) => (
                  <li key={item.id}>
                    <span>{item.playerName}</span>
                    <strong>{item.score}</strong>
                  </li>
                ))
              ) : (
                <li>
                  <span>No scores yet</span>
                  <strong>0</strong>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}