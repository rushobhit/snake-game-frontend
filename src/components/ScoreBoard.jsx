import React from 'react';

const ScoreBoard = React.memo(({ score, highScore, gameOver }) => {
  return (
    <div className="scoreboard">
      <div className="score-card">
        <span>Score</span>
        <strong>{score}</strong>
      </div>

      <div className="score-card">
        <span>Best</span>
        <strong>{highScore}</strong>
      </div>

      <div className="score-status">
        {gameOver ? 'Game Over' : 'Running'}
      </div>
    </div>
  );
});

export default ScoreBoard;