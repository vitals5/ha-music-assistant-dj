import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    lib: {
      entry: 'src/guest/ma-dj-guest.ts',
      formats: ['es'],
      fileName: () => 'ma-dj-guest.js',
    },
    outDir: '../custom_components/ma_dj/frontend/pwa',
    emptyOutDir: false,
    target: 'es2021',
    minify: 'esbuild',
    sourcemap: false,
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
});
