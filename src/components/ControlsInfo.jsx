/**
 * Simple informational component displaying basic movement directions
 * and pause key mappings for gameplay instructions.
 */
export default function ControlsInfo() {
  return (
    <div className="controls-box">
      <h3>Controls</h3>
      <p>Use Arrow Keys to move.</p>
      <p>Press Space to Pause/Resume.</p>
      <p>Eat food to grow.</p>
      <p>Avoid walls and yourself.</p>
    </div>
  );
}