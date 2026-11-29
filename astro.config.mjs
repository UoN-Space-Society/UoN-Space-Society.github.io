import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://uon-space-society.github.io',
  output: 'static',
  image: {
    // Instagram previews are downloaded at build time and served by GitHub Pages.
    remotePatterns: [
      { protocol: 'https', hostname: '**.fbcdn.net' },
      { protocol: 'https', hostname: '**.cdninstagram.com' },
    ],
  },
  // Preserve the society's existing public .html URLs on GitHub Pages.
  build: { format: 'file' },
});
