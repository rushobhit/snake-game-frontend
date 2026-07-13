import React from 'react';

const ScoreBoard = React.memo(({ score, highScore, combo, gameOver }) => {
  return (
    <div className="scoreboard" overflow-y: auto>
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