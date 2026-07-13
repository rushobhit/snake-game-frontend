import React, { useEffect, useRef, useState } from 'react';
import { CELL_SIZE, GRID_SIZE } from '../utils/constants';

/**
 * React Concept: Component Memoization (React.memo)
 * 
 * By default, when a parent component renders, all of its children components render too.
 * Sometimes a child component (like this board) does a lot of heavy work (like drawing 
 * on a canvas). If none of its inputs (props) have changed, this work is wasted.
 * 
 * React.memo wraps a component and does a shallow comparison of its props. If the props 
 * (snake, food, obstacles, score, gameOver) are identical to the last render, React skips 
 * rendering this component completely, saving CPU power!
 */
const SnakeBoard = React.memo(({ snake, food, obstacles, score, gameOver }) => {
  
  /**
   * React Concept: DOM References (useRef)
   * 
   * Normally, React developers write templates and let React handle the actual DOM updates.
   * However, when dealing with HTML5 `<canvas>` elements, we need direct access to the actual 
   * DOM node so we can call native drawing methods (like `getContext('2d')`).
   * 
   * useRef holds a reference to the element. By setting `ref={canvasRef}` on the `<canvas>` tag below,
   * React automatically populates `canvasRef.current` with the DOM node once it mounts.
   */
  const canvasRef = useRef(null);
  
  // Local state to trigger screen shake animation classes
  const [shake, setShake] = useState(false);

  // Trigger shake animation effect on game over
  useEffect(() => {
    if (gameOver) {
      setShake(true);
      const timer = setTimeout(() => setShake(false), 400);
      return () => clearTimeout(timer);
    }
  }, [gameOver]);

  // Redraw the canvas content every time the snake coordinate positions or food changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Get 2D rendering context
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear board before repainting
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Fetch theme colors dynamically from body CSS variables
    const styles = getComputedStyle(document.body);
    const gridColor = styles.getPropertyValue('--border-board').trim() || '#334155';

    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;

    // Draw the checkerboard grid lines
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

    // Set glow shadow styles and draw food circle
    ctx.fillStyle = food.color || '#ef4444';
    if (food.type === 'golden') {
      ctx.shadowBlur = 15;
      ctx.shadowColor = food.color;
    } else {
      ctx.shadowBlur = 8;
      ctx.shadowColor = food.color;
    }
    
    ctx.beginPath();
    ctx.arc(
      food.x * CELL_SIZE + CELL_SIZE / 2,
      food.y * CELL_SIZE + CELL_SIZE / 2,
      CELL_SIZE / 2.2,
      0,
      Math.PI * 2
    );
    ctx.fill();
    
    // Clear shadow blur to prevent leaking glow styles to the snake segments
    ctx.shadowBlur = 0;

    // Draw obstacles (if any)
    if (obstacles && obstacles.length > 0) {
      ctx.fillStyle = '#64748b';
      obstacles.forEach(obs => {
        ctx.fillRect(obs.x * CELL_SIZE, obs.y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
        ctx.fillStyle = '#475569';
        ctx.fillRect(obs.x * CELL_SIZE + 4, obs.y * CELL_SIZE + 4, CELL_SIZE - 8, CELL_SIZE - 8);
        ctx.fillStyle = '#64748b';
      });
    }

    // Draw snake body coordinates
    snake.forEach((segment, index) => {
      ctx.fillStyle = index === 0 ? '#10b981' : '#34d399'; // Emerald head, lighter green body
      
      if (index === 0) {
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#10b981';
      } else {
        ctx.shadowBlur = 0;
      }
      
      // Paint rounded rectangle coordinates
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
      
      // Draw eyes on head
      if (index === 0) {
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(x + width / 3, y + height / 3, 2, 0, Math.PI * 2);
        ctx.arc(x + width * 2 / 3, y + height / 3, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.shadowBlur = 0;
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