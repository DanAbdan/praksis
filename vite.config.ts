import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Use relative base when deploying to GitHub Pages project subpath (./ works on both root and /repo-name/)
export default defineConfig({
  base: './',
  plugins: [react()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts']
  }
});
