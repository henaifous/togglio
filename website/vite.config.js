import { defineConfig, loadEnv } from 'vite';
import { blog, writePages } from './scripts/blog.js';

// Relative addresses, so the built site works at a domain's root or in a folder such as /togglio/.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [blog(loadEnv(mode, '.').VITE_SITE_URL)],
  build: { chunkSizeWarningLimit: 700, rolldownOptions: { input: writePages() } },
}));
