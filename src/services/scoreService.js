const API_BASE = 'https://snake-game-backend-b21h.onrender.com/api/scores';

export async function saveScore(playerName, score) {
  const response = await fetch(API_BASE, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ playerName, score }),
  });

  if (!response.ok) {
    throw new Error(`Failed to save score: ${response.status}`);
  }

  return response.json();
}

export async function getTopScores() {
  const response = await fetch(`${API_BASE}/top`);

  if (!response.ok) {
    throw new Error(`Failed to fetch leaderboard: ${response.status}`);
  }

  return response.json();
}