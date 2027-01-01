import { existsSync, readdirSync, statSync, writeFileSync } from 'node:fs'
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

// worker/index.js has to know how big a video is before it can send a piece of it, so every build writes that down.
const sizes = {
  name: 'sizes',
  writeBundle() {
    const found: Record<string, number> = {}
    for (const folder of ['videos', 'music']) {
      const at = fileURLToPath(new URL(`./public/${folder}/`, import.meta.url))
      if (existsSync(at)) for (const file of readdirSync(at)) found[`/${folder}/${file}`] = statSync(at + file).size
    }
    writeFileSync(fileURLToPath(new URL('./worker/sizes.json', import.meta.url)), JSON.stringify(found))
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue(), sizes],
  css: { postcss: { plugins: [grow] } },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  base: '/',
  build: {
    // the browsers the site has always been built for, older iPhones included
    target: ['es2020', 'edge88', 'firefox78', 'chrome87', 'safari14'],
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
