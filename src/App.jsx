import { useEffect, useRef, useState } from 'react';
import SnakeBoard from './components/SnakeBoard';
import ScoreBoard from './components/ScoreBoard';
import ControlsInfo from './components/ControlsInfo';
import Leaderboard from './components/Leaderboard';
import { getTopScores, saveScore } from './services/scoreService';
import { useSnakeGame } from './hooks/useSnakeGame';
import { DIRECTIONS, DIFFICULTY } from './utils/constants';
import './index.css';

/**
 * React Concept: Functional Components
 * 
 * In React, a UI is broken down into small, reusable building blocks called "Components".
 * A Functional Component is simply a JavaScript function that takes inputs (called "props") 
 * and returns JSX (which looks like HTML but is a template of how the UI should look).
 * 
 * When this function runs, React renders the JSX. If anything in the component changes 
 * (like state), the function runs again (re-renders) to update the visual output.
 */
export default function App() {
  
  /**
   * React Concept: Custom Hooks
   * 
   * A "Hook" is a special function that allows us to tap into React's core systems 
   * (like state and lifecycle events). A Custom Hook (like useSnakeGame) is a custom function 
   * we wrote to bundle up complex logic so it doesn't clutter this component.
   * 
   * Here, useSnakeGame manages the entire snake movement timer, collision detection, and score.
   * By calling it, we extract the reactive values we need to render the scoreboard and board.
   */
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

  /**
   * React Concept: Component State (useState)
   * 
   * In plain JavaScript, if you update a variable (e.g. `let name = 'Alice'; name = 'Bob';`), 
   * the webpage doesn't automatically show the new name. In React, we use "State".
   * 
   * useState returns two things:
   * 1. The current state value (e.g. `playerName`).
   * 2. A setter function (e.g. `setPlayerName`).
   * 
   * When we call the setter function, React automatically alerts the system that the value changed 
   * and triggers a re-render of this component so the visual screen displays the new value.
   * 
   * Below, we initialize playerName using a "lazy initializer function". This function runs 
   * only once when the component mounts, checking localStorage for an existing saved player name.
   */
  const [playerName, setPlayerName] = useState(() => {
    try {
      return localStorage.getItem('snakePlayerName') || '';
    } catch (e) {
      console.warn("localStorage is not accessible:", e);
      return '';
    }
  });
  
  /**
   * React Concept: Side Effects (useEffect)
   * 
   * A "side effect" is anything that happens outside the scope of rendering the UI—like 
   * saving data to localStorage, fetching database records, or setting up key listeners.
   * 
   * useEffect takes two arguments:
   * 1. A callback function containing the code to run.
   * 2. A "dependency array" (e.g. `[playerName]`).
   * 
   * The effect runs after the component renders. If the variables inside the dependency array 
   * change between renders, React runs the effect again. Here, every time `playerName` changes, 
   * we synchronize it by saving it to the browser's localStorage.
   */
  useEffect(() => {
    try {
      localStorage.setItem('snakePlayerName', playerName);
    } catch (e) {
      console.warn("localStorage is not accessible:", e);
    }
  }, [playerName]);

  // State to hold the fetched leaderboard array
  const [leaderboard, setLeaderboard] = useState([]);
  
  /**
   * React Concept: Mutable References (useRef)
   * 
   * A "ref" is like state, but with one crucial difference: updating a ref's value 
   * does NOT trigger a component re-render. It is ideal for storing data that persists 
   * across renders but doesn't affect the visual layout.
   * 
   * Here, we use scoreSavedRef (initially false) to remember whether we have already saved 
   * the current game over score to the database, preventing duplicate HTTP requests.
   */
  const scoreSavedRef = useRef(false);

  // States to control active dark/light mode and full-screen state indicators
  const [theme, setTheme] = useState('dark');
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Synchronize screen state changes with full-screen change events
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    
    // Clean-up: Always return a cleanup function in effects that register global listeners.
    // This runs when the component is unmounted to prevent memory leaks!
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  // Detect touch devices using CSS media queries
  const isMobile =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(pointer: coarse)") &&
    window.matchMedia("(pointer: coarse)").matches;

  // Toggle theme body class names
  useEffect(() => {
    document.body.className = theme === 'light' ? 'light-theme' : '';
  }, [theme]);

  // Global key bindings. Automatically checks focus before executing gameplay commands
  useEffect(() => {
    const handleGlobalKey = (e) => {
      if (e.key.toLowerCase() === 'r') {
        const isInputField = document.activeElement && 
          (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA');
        if (!isInputField) {
          handleStartGame();
        }
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [playerName, difficulty]);

  // Fetch leaderboard on mount (empty dependency array [] runs this ONLY once)
  useEffect(() => {
    loadLeaderboard();
  }, []);

  // Check game over triggers to invoke score database records save
  useEffect(() => {
    if (!gameOver || scoreSavedRef.current) return;

    scoreSavedRef.current = true;
    handleSaveScore(score);
  }, [gameOver, score]);

  // Reset the save ref latch whenever a new game loop starts
  useEffect(() => {
    if (!gameOver) {
      scoreSavedRef.current = false;
    }
  }, [gameOver]);

  // Async database save function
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

  // Fetch database records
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

  // Blur button focus on game start to prevent accidental click triggers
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

  /**
   * React Concept: JSX Templates & Props Passing
   * 
   * JSX allows us to declare our templates. Notice custom components like:
   * `<SnakeBoard snake={snake} food={food} score={score} gameOver={gameOver} />`
   * 
   * The custom attributes (e.g. `snake={snake}`) are called "Props". They are read-only variables 
   * passed down from the parent (App) to the child (SnakeBoard) component, allowing the child 
   * to render dynamic content based on parent state.
   */
  return (
    <div className="app">
      <div className="game-container">
        
        {/* Left Section: Controls dashboard panel and actual visual board canvas */}
        <div className="game-left">
          <div className="header-row">
            <h1 className="game-title">Snake Game</h1>
            <div className="actions">
              
              {/* Fullscreen Trigger */}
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

              {/* Light/Dark Toggle */}
              <button className="start-btn" style={{ width: 'auto', background: 'var(--bg-panel)', color: 'var(--text-main)', border: '1px solid var(--border-list)' }} onClick={toggleTheme} title="Toggle Theme">
                {theme === 'dark' ? '☀️' : '🌙'}
              </button>

              {/* Touch mobile resume/pause button */}
              {isRunning && !gameOver && isMobile && (
                <button className="start-btn" style={{ width: 'auto' }} onClick={togglePause}>
                  {isPaused ? 'Resume' : 'Pause'}
                </button>
              )}
            </div>
          </div>

          {/* Board layer. Overlay modals are conditionally rendered inside this container */}
          <div style={{ position: 'relative', display: 'flex', minHeight: 0, justifyContent: 'center', alignItems: 'center' }}>
            <SnakeBoard snake={snake} food={food} score={score} gameOver={gameOver} />
            
            {/**
             * React Concept: Conditional Rendering
             * 
             * In React, we can conditionally choose to render components using logical operators.
             * `{condition && <Component />}` means if the condition is true, React will render the 
             * component; if false, React ignores it entirely.
             */}
            
            {/* Game Over modal overlay */}
            {gameOver && (
              <div className="game-over-modal" style={{
                position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', 
                background: 'rgba(0,0,0,0.8)', display: 'flex', flexDirection: 'column', 
                alignItems: 'center', justifyContent: 'center', borderRadius: '10px'
              }}>
                <h2 style={{ color: '#ef4444', fontSize: '2rem', margin: '0 0 10px 0' }}>Game Over!</h2>
                <p style={{ fontSize: '1.2rem', margin: '0 0 10px 0' }}>Score: {score}</p>
                
                {/* Performance Analytics */}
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
            
            {/* Paused Screen Overlay */}
            {isPaused && !gameOver && countdown === null && (
              <div className="game-over-modal" style={{
                position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', 
                background: 'rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column', 
                alignItems: 'center', justifyContent: 'center', borderRadius: '10px'
              }}>
                <h2 style={{ color: '#fff', fontSize: '2rem' }}>Paused</h2>
              </div>
            )}

            {/* Ready/GO Countdown Overlay */}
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

          {/* Virtual buttons for touch screen controls */}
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

        {/* Right Section: Configuration widgets, scoreboard charts, and leaderboard scores */}
        <div className="game-right">
          
          {/* Player Configuration Card */}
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

          {/* Difficulty options wrapper */}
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

          {/* Scoreboard stats card */}
          <ScoreBoard
            score={score}
            highScore={Math.max(score, leaderboard.length > 0 && leaderboard[0] ? leaderboard[0].score || 0 : 0)}
            combo={combo}
            gameOver={gameOver}
          />

          {/* Mapping settings details */}
          <ControlsInfo />

          {/* Top scores dashboard */}
          <Leaderboard leaderboard={leaderboard} />
        </div>
      </div>
    </div>
  );
}