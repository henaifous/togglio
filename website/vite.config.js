import { defineConfig } from 'vite';

// Relative addresses, so the built site works at a domain's root or in a folder such as /togglio/.
export default defineConfig({ base: './', build: { chunkSizeWarningLimit: 700 } });
