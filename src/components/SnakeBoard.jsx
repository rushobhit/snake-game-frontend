import React, { useEffect, useRef, useState } from 'react';
import { CELL_SIZE, GRID_SIZE } from '../utils/constants';

const SnakeBoard = React.memo(({ snake, food, obstacles, score, gameOver }) => {
  const canvasRef = useRef(null);
  
  // Animation states
  const [shake, setShake] = useState(false);

  useEffect(() => {
    if (gameOver) {
      setShake(true);
      const timer = setTimeout(() => setShake(false), 400);
      return () => clearTimeout(timer);
    }
  }, [gameOver]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const styles = getComputedStyle(document.body);
    const gridColor = styles.getPropertyValue('--border-board').trim() || '#334155';

    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;

    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL_SIZE, 0);
      ctx.lineTo(i * CELL_SIZE, GRID_SIZE * CELL_SIZE);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i * CELL_SIZE);
      ctx.lineTo(GRID_SIZE * CELL_SIZE, i * CELL_SIZE);
      ctx.stroke();
    }

    ctx.fillStyle = food.color || '#ef4444';
    if (food.type === 'golden') {
      ctx.shadowBlur = 15;
      ctx.shadowColor = food.color;
    } else {
      ctx.shadowBlur = 8;
      ctx.shadowColor = food.color;
    }
    
    // Draw food
    ctx.beginPath();
    ctx.arc(
      food.x * CELL_SIZE + CELL_SIZE / 2,
      food.y * CELL_SIZE + CELL_SIZE / 2,
      CELL_SIZE / 2.2,
      0,
      Math.PI * 2
    );
    ctx.fill();
    
    // Reset shadow
    ctx.shadowBlur = 0;

    // Draw obstacles
    if (obstacles && obstacles.length > 0) {
      ctx.fillStyle = '#64748b'; // Slate gray for obstacles
      obstacles.forEach(obs => {
        ctx.fillRect(obs.x * CELL_SIZE, obs.y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
        // Inner detail
        ctx.fillStyle = '#475569';
        ctx.fillRect(obs.x * CELL_SIZE + 4, obs.y * CELL_SIZE + 4, CELL_SIZE - 8, CELL_SIZE - 8);
        ctx.fillStyle = '#64748b';
      });
    }

    // Draw snake
    snake.forEach((segment, index) => {
      ctx.fillStyle = index === 0 ? '#10b981' : '#34d399'; // Emerald green
      
      if (index === 0) {
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#10b981';
      } else {
        ctx.shadowBlur = 0;
      }
      
      // Draw rounded rect for snake segments
      const radius = 4;
      const x = segment.x * CELL_SIZE + 1;
      const y = segment.y * CELL_SIZE + 1;
      const width = CELL_SIZE - 2;
      const height = CELL_SIZE - 2;

      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + width - radius, y);
      ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
      ctx.lineTo(x + width, y + height - radius);
      ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
      ctx.lineTo(x + radius, y + height);
      ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.closePath();
      ctx.fill();
      
      // Snake eyes for the head
      if (index === 0) {
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(x + width / 3, y + height / 3, 2, 0, Math.PI * 2);
        ctx.arc(x + width * 2 / 3, y + height / 3, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.shadowBlur = 0; // Reset
  }, [snake, food, obstacles]);

  let containerClass = "game-board";
  if (shake) containerClass += " shake-animation";

  return (
    <div className="game-board-wrapper">
      <canvas
        ref={canvasRef}
        width={GRID_SIZE * CELL_SIZE}
        height={GRID_SIZE * CELL_SIZE}
        className={containerClass}
      />
    </div>
  );
});

export default SnakeBoard;