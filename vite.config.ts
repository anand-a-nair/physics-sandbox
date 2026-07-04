import { defineConfig } from 'vite';

// Relative base so the same build works at a domain root (Netlify/Vercel)
// and under a subpath (GitHub Pages project site) — see architecture/DEPLOYMENT.md.
export default defineConfig({
  base: './',
});
