import { defineConfig } from 'vite';

// GitHub Pages のサブディレクトリでも動くように base は './' にしています。
// 独自ドメインのルートに置く場合は '/' に変えてください。
export default defineConfig({
  base: './',
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
  },
  server: {
    host: true,
  },
});
