import React from 'react';

const Leaderboard = ({ leaderboard }) => {
  return (
    <div className="leaderboard">
      <h3>Top Scores</h3>
      <ul>
        {leaderboard.length > 0 ? (
          leaderboard.map((item, index) => {
            if (!item) return null;
            let className = '';
            if (index === 0) className = 'gold';
            else if (index === 1) className = 'silver';
            else if (index === 2) className = 'bronze';

            return (
              <li key={item.id} className={className}>
                <span className="rank">#{index + 1}</span>
                <span className="name">{item.playerName} <small style={{fontSize: '0.7em', color: 'gray'}}>({item.difficulty || 'Medium'})</small></span>
                <strong className="score">{item.score}</strong>
              </li>
            );
          })
        ) : (
          <li>
            <span>No scores yet</span>
            <strong>0</strong>
          </li>
        )}
      </ul>
    </div>
  );
};

export default React.memo(Leaderboard);
