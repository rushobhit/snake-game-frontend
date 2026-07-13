import React from 'react';

/**
 * React Concept: Lists and Keys
 * 
 * In React, when mapping an array of data into a list of HTML elements (using `.map()`), 
 * we must provide a unique identifier attribute called `key` to the outermost element in the loop.
 * 
 * Why? If the array updates (e.g. we add a new score at index 2), React compares the new list 
 * with the old one. If elements don't have keys, React will re-render every item. 
 * If they have unique keys (like `item.id`), React immediately knows exactly which item was 
 * inserted, modified, or removed, and updates ONLY that specific DOM node, making updates extremely fast!
 */
const Leaderboard = ({ leaderboard }) => {
  return (
    <div className="leaderboard">
      <h3>Top Scores</h3>
      <ul>
        {leaderboard.length > 0 ? (
          leaderboard.map((item, index) => {
            // Safety check for null entries
            if (!item) return null;

            // Apply different style classes dynamically
            let className = '';
            if (index === 0) className = 'gold';
            else if (index === 1) className = 'silver';
            else if (index === 2) className = 'bronze';

            return (
              // Providing the unique key (item.id) for rendering performance
              <li key={item.id || index} className={className}>
                <span className="rank">#{index + 1}</span>
                <span className="name">
                  {item.playerName} 
                  <small style={{ fontSize: '0.7em', color: 'gray', marginLeft: '5px' }}>
                    ({item.difficulty || 'Medium'})
                  </small>
                </span>
                <strong className="score">{item.score}</strong>
              </li>
            );
          })
        ) : (
          // Fallback static item if no array entries exist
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
