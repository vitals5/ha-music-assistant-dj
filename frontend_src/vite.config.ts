import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    lib: {
      entry: 'src/ma-dj-panel.ts',
      formats: ['es'],
      fileName: () => 'ma-dj-panel.js',
    },
    outDir: '../custom_components/ma_dj/frontend',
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
