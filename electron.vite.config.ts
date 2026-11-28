import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'electron-vite'

const root = import.meta.dirname

// pnpm run dev rebuilds the main process and the preload, and restarts Electron, only after their inputs stayed unchanged
// for 60 s: each change starts the 60 s again, so an agent editing one file after another restarts the app once. The
// renderer keeps its immediate hot reload. A build error is printed and the next change builds again.
const restartQuiet = { buildDelay: 60_000 }

export default defineConfig({
  main: {
    build: {
      watch: restartQuiet,
      outDir: resolve(root, 'out/main'),
      rollupOptions: {
        // electron-updater stays external so electron-builder ships it from node_modules;
        // bundling it would pull in its dynamic requires.
        external: ['electron', 'electron-updater'],
        input: { index: resolve(root, 'src/main/index.ts') },
        output: { entryFileNames: '[name].js' },
      },
    },
  },
  preload: {
    build: {
      watch: restartQuiet,
      outDir: resolve(root, 'out/preload'),
      rollupOptions: {
        external: ['electron'],
        input: { index: resolve(root, 'src/preload/index.ts') },
        output: { format: 'cjs', entryFileNames: '[name].cjs' },
      },
    },
  },
  renderer: {
    root: resolve(root, 'src/renderer'),
    plugins: [react()],
    build: {
      outDir: resolve(root, 'out/renderer'),
      rollupOptions: { input: { index: resolve(root, 'src/renderer/index.html') } },
    },
  },
})
