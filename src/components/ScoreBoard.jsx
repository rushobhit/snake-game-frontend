import React from 'react';

/**
 * React Concept: Props Destructuring
 * 
 * Instead of taking a single parameter `props` and writing `props.score`, `props.combo`, 
 * we can use JavaScript destructuring directly in the argument list: `{ score, highScore, combo, gameOver }`.
 * This extracts the properties directly as variables, making the code much shorter and cleaner.
 */
const ScoreBoard = React.memo(({ score, highScore, combo, gameOver }) => {
  return (
    <div className="scoreboard">
      {/* Current and Best score widgets */}
      <div className="score-main">
        <div className="score-card">
          <span>Score</span>
          <strong>{score}</strong>
        </div>
        <div className="score-card">
          <span>Best</span>
          <strong>{highScore}</strong>
        </div>
      </div>

      {/* Conditional rendering depending on gameplay state */}
      <div className="score-status" style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
        <div>{gameOver ? 'Game Over' : 'Running'}</div>
        {!gameOver && combo > 1 && (
          <div style={{ color: '#f59e0b', fontSize: '0.85rem' }}>Combo: x{combo.toFixed(1)}</div>
        )}
      </div>
    </div>
  );
});

export default ScoreBoard;