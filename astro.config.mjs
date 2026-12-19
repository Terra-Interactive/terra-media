// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Ganti dengan domain asli saat deploy
  site: 'https://terramedia.example',
  vite: {
    plugins: [tailwindcss()],
  },
});
