import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://kiwiface.com',
  integrations: [preact()],
  vite: { plugins: [tailwindcss()] },
});
