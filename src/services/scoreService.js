const API_BASE = import.meta.env.VITE_API_BASE_URL || 'https://snake-game-backend-b21h.onrender.com/api/scores';

export async function saveScore(playerName, score, difficulty) {
  const response = await fetch(API_BASE, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ playerName, score, difficulty }),
  });

  if (!response.ok) {
    throw new Error(`Failed to save score: ${response.status}`);
  }

  return response.json();
}

export async function getTopScores() {
  try {
    const response = await fetch(`${API_BASE}/top`, {
      cache: 'no-store', // Prevent browser caching
      headers: {
        'Accept': 'application/json',
      }
    });

    if (!response.ok) {
      console.error(`Backend returned error: ${response.status} ${response.statusText}`);
      throw new Error(`Failed to fetch leaderboard: ${response.status}`);
    }

    const data = await response.json();
    console.log("Fetched leaderboard data:", data);
    return data;
  } catch (error) {
    console.error("Network or parsing error in getTopScores:", error);
    throw error;
  }
}