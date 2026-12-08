import { defineConfig } from 'vite';
import tailwind from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  plugins: [tailwind()],
  publicDir: false,
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  build: {
    outDir: 'public/.ui',
    minify: true,
    emptyOutDir: true,
    lib: { entry: fileURLToPath(new URL('./ui/navigation.tsx', import.meta.url)), formats: ['es'], fileName: () => 'navigation.js', cssFileName: 'navigation' },
  },
});
