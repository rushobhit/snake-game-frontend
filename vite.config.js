import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/snake-game-frontend/',
  plugins: [react()],
});