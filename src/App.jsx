import { useEffect, useRef, useState } from 'react';
import SnakeBoard from './components/SnakeBoard';
import ScoreBoard from './components/ScoreBoard';
import ControlsInfo from './components/ControlsInfo';
import { getTopScores, saveScore } from './services/scoreService';
import { useSnakeGame } from './hooks/useSnakeGame';
import { DIRECTIONS, DIFFICULTY } from './utils/constants';
import './index.css';

export default function App() {
  const {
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
  } = useSnakeGame();

  const [playerName, setPlayerName] = useState('Shobhit');
  const [leaderboard, setLeaderboard] = useState([]);
  const scoreSavedRef = useRef(false);

  // Detect touch devices
  const isMobile =
    typeof window !== "undefined" &&
    window.matchMedia("(pointer: coarse)").matches;

  useEffect(() => {
    loadLeaderboard();
  }, []);

  useEffect(() => {
    if (!gameOver || scoreSavedRef.current) return;

    scoreSavedRef.current = true;
    handleSaveScore(score);
  }, [gameOver, score]);

  // Reset save ref on new game
  useEffect(() => {
    if (!gameOver) {
      scoreSavedRef.current = false;
    }
  }, [gameOver]);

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
          <div className="header-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h1 className="game-title">Snake Game</h1>
            {isRunning && !gameOver && (
              <button className="start-btn" style={{ width: 'auto' }} onClick={togglePause}>
                {isPaused ? 'Resume' : 'Pause'}
              </button>
            )}
          </div>

          <div style={{ position: 'relative' }}>
            <SnakeBoard snake={snake} food={food} />
            
            {gameOver && (
              <div className="game-over-modal" style={{
                position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', 
                background: 'rgba(0,0,0,0.8)', display: 'flex', flexDirection: 'column', 
                alignItems: 'center', justifyContent: 'center', borderRadius: '10px'
              }}>
                <h2 style={{ color: '#ef4444', fontSize: '2rem', marginBottom: '10px' }}>Game Over!</h2>
                <p style={{ fontSize: '1.2rem', marginBottom: '20px' }}>Score: {score}</p>
                <button className="start-btn" style={{ width: 'auto', padding: '12px 24px' }} onClick={startGame}>
                  Play Again
                </button>
              </div>
            )}
            
            {isPaused && !gameOver && (
              <div className="game-over-modal" style={{
                position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', 
                background: 'rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column', 
                alignItems: 'center', justifyContent: 'center', borderRadius: '10px'
              }}>
                <h2 style={{ color: '#fff', fontSize: '2rem' }}>Paused</h2>
              </div>
            )}
          </div>

          {isMobile && (
            <div className="mobile-controls">
              <button
                type="button"
                className="control-btn"
                onPointerDown={(e) => { e.preventDefault(); changeDirection(DIRECTIONS.UP); }}
              >
                ↑
              </button>
              <div className="middle-row">
                <button
                  type="button"
                  className="control-btn"
                  onPointerDown={(e) => { e.preventDefault(); changeDirection(DIRECTIONS.LEFT); }}
                >
                  ←
                </button>
                <button
                  type="button"
                  className="control-btn"
                  onPointerDown={(e) => { e.preventDefault(); changeDirection(DIRECTIONS.RIGHT); }}
                >
                  →
                </button>
              </div>
              <button
                type="button"
                className="control-btn"
                onPointerDown={(e) => { e.preventDefault(); changeDirection(DIRECTIONS.DOWN); }}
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
              disabled={isRunning && !gameOver}
            />

            {!isRunning && !gameOver && (
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px', marginBottom: '10px' }}>
                {Object.values(DIFFICULTY).map((level) => (
                  <button
                    key={level.label}
                    onClick={() => changeDifficulty(level)}
                    style={{
                      flex: 1,
                      padding: '8px',
                      background: difficulty.label === level.label ? '#3b82f6' : '#1f2937',
                      color: 'white',
                      border: 'none',
                      borderRadius: '5px',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      transition: 'background 0.2s'
                    }}
                  >
                    {level.label}
                  </button>
                ))}
              </div>
            )}

            <button type="button" className="start-btn" onClick={startGame}>
              {gameOver ? 'Restart Game' : isRunning ? 'Restart Game' : 'Start Game'}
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