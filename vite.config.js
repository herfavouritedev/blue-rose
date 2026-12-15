import { defineConfig } from 'vite';

export default defineConfig({
  // For GitHub Pages under https://<user>.github.io/<repo>/, change base to '/<repo>/'
  // For Vercel, Netlify, or a custom domain, keep './' or '/'
  base: './',
  build: {
    outDir: 'dist',
    assetsInlineLimit: 2048,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('languages.json')) {
            return 'languages';
          }
          if (id.includes('@fontsource/noto-sans')) {
            return 'fonts-noto';
          }
        }
      }
    }
  }
});
