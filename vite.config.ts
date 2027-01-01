import { fileURLToPath } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Sizes in the stylesheet are written in px as they look on a 1920 wide window. They are built as rem, so that on
// bigger windows (large screens, or the browser zoomed out) everything grows together. See html{font-size} in main.css.
// Hairlines stay as they are, and so do the widths in media queries.
const grow = {
  postcssPlugin: 'grow',
  Declaration(decl: { value: string; parent?: { selector?: string } }) {
    if (decl.parent?.selector === 'html' || !decl.value.includes('px')) return
    decl.value = decl.value.replace(/(url\([^)]*\))|(?<![\w.#-])(-?\d*\.?\d+)px/g, (all, url, size) =>
      url || Math.abs(size) <= 2 ? all : `${+(size / 16).toFixed(5)}rem`
    )
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  css: { postcss: { plugins: [grow] } },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  base: '/',
  build: {
    assetsDir: 'assets',
    assetsInlineLimit: 4096,
    rollupOptions: {
      output: {
        entryFileNames: 'js/[name].[hash].js',
        chunkFileNames: 'js/[name].[hash].js',
        assetFileNames: 'assets/[name].[hash][extname]'
      }
    }
  }
})
