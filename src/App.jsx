import { useEffect, useRef, useState } from 'react';
import SnakeBoard from './components/SnakeBoard';
import ScoreBoard from './components/ScoreBoard';
import ControlsInfo from './components/ControlsInfo';
import Leaderboard from './components/Leaderboard';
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
  } = useSnakeGame();

  const [playerName, setPlayerName] = useState(() => {
    try {
      return localStorage.getItem('snakePlayerName') || '';
    } catch (e) {
      console.warn("localStorage is not accessible:", e);
      return '';
    }
  });
  
  useEffect(() => {
    try {
      localStorage.setItem('snakePlayerName', playerName);
    } catch (e) {
      console.warn("localStorage is not accessible:", e);
    }
  }, [playerName]);

  const [leaderboard, setLeaderboard] = useState([]);
  const scoreSavedRef = useRef(false);

  const [theme, setTheme] = useState('dark');
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  // Detect touch devices
  const isMobile =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(pointer: coarse)") &&
    window.matchMedia("(pointer: coarse)").matches;

  useEffect(() => {
    document.body.className = theme === 'light' ? 'light-theme' : '';
  }, [theme]);

  // Hardcore Hotkeys
  useEffect(() => {
    const handleGlobalKey = (e) => {
      // 'r' to restart
      if (e.key.toLowerCase() === 'r') {
        if (!document.activeElement || (document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA')) {
          handleStartGame();
        }
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [playerName, difficulty]);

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
      const difficultyLabel = lastDifficulty ? lastDifficulty.label : 'Medium';
      await saveScore(playerName, finalScore, difficultyLabel);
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

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const handleStartGame = (e) => {
    if (e && e.target && typeof e.target.blur === 'function') {
      e.target.blur();
    } else if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }

    if (!playerName.trim()) {
      alert("Please enter a player name first!");
      return;
    }
    if (!difficulty) {
      alert("Please select a difficulty level first!");
      return;
    }
    startGame();
  };

  return (

    <div className="app">
      <div className="game-container">
        <div className="game-left">
          <div className="header-row">
            <h1 className="game-title">Snake Game</h1>
            <div className="actions">
              <button className="start-btn" onClick={() => {
                if (!document.fullscreenElement) {
                  document.documentElement.requestFullscreen().catch(err => {
                    console.error(`Error attempting to enable full-screen mode: ${err.message}`);
                  });
                } else {
                  if (document.exitFullscreen) {
                    document.exitFullscreen();
                  }
                }
              }} title="Toggle Fullscreen" style={{ width: 'auto', background: 'var(--bg-panel)', color: 'var(--text-main)', border: '1px solid var(--border-list)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '8px' }}>
                {isFullscreen ? (
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                    <path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"/>
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                    <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>
                  </svg>
                )}
              </button>
              <button className="start-btn" style={{ width: 'auto', background: 'var(--bg-panel)', color: 'var(--text-main)', border: '1px solid var(--border-list)' }} onClick={toggleTheme} title="Toggle Theme">
                {theme === 'dark' ? '☀️' : '🌙'}
              </button>
              {isRunning && !gameOver && isMobile && (
                <button className="start-btn" style={{ width: 'auto' }} onClick={togglePause}>
                  {isPaused ? 'Resume' : 'Pause'}
                </button>
              )}
            </div>
          </div>

          <div style={{ position: 'relative', display: 'flex', minHeight: 0, justifyContent: 'center', alignItems: 'center' }}>
            <SnakeBoard snake={snake} food={food} score={score} gameOver={gameOver} />
            
            {gameOver && (
              <div className="game-over-modal" style={{
                position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', 
                background: 'rgba(0,0,0,0.8)', display: 'flex', flexDirection: 'column', 
                alignItems: 'center', justifyContent: 'center', borderRadius: '10px'
              }}>
                <h2 style={{ color: '#ef4444', fontSize: '2rem', margin: '0 0 10px 0' }}>Game Over!</h2>
                <p style={{ fontSize: '1.2rem', margin: '0 0 10px 0' }}>Score: {score}</p>
                
                {analytics && (
                  <div className="analytics-panel" style={{ background: 'var(--bg-panel)', padding: '12px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      <span><strong>APM:</strong> {analytics.apm}</span>
                      <span><strong>Max Combo:</strong> x{analytics.maxCombo.toFixed(1)}</span>
                      <span><strong>Avg Time/Food:</strong> {(analytics.avgFoodTimeMs / 1000).toFixed(2)}s</span>
                    </div>
                  </div>
                )}

                <button className="start-btn" style={{ width: 'auto', padding: '12px 24px' }} onClick={handleStartGame}>
                  Play Again (Press R)
                </button>
              </div>
            )}
            
            {isPaused && !gameOver && countdown === null && (
              <div className="game-over-modal" style={{
                position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', 
                background: 'rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column', 
                alignItems: 'center', justifyContent: 'center', borderRadius: '10px'
              }}>
                <h2 style={{ color: '#fff', fontSize: '2rem' }}>Paused</h2>
              </div>
            )}

            {countdown !== null && (
              <div className="game-over-modal" style={{
                position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', 
                background: 'rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column', 
                alignItems: 'center', justifyContent: 'center', borderRadius: '10px'
              }}>
                <h2 style={{ color: '#fbbf24', fontSize: '4rem', fontFamily: '"Press Start 2P", cursive' }}>
                  {countdown > 0 ? countdown : 'GO!'}
                </h2>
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
            <button type="button" className="start-btn" onClick={handleStartGame}>
              {gameOver ? 'Restart' : isRunning ? 'Restart' : 'Start'}
            </button>
          </div>

          {!isRunning && (
            <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
              {Object.values(DIFFICULTY).map((level) => (
                <button
                  key={level.label}
                  onClick={() => changeDifficulty(level)}
                  style={{
                    flex: 1,
                    padding: '8px',
                    background: difficulty?.label === level.label ? '#3b82f6' : 'var(--bg-panel)',
                    color: 'var(--text-main)',
                    border: '1px solid var(--border-list)',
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

          <ScoreBoard
            score={score}
            highScore={Math.max(score, leaderboard.length > 0 && leaderboard[0] ? leaderboard[0].score || 0 : 0)}
            combo={combo}
            gameOver={gameOver}
          />

          <ControlsInfo />

          <Leaderboard leaderboard={leaderboard} />
        </div>
      </div>
    </div>
  );
}