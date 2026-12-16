import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { readingDevPlugin } from './server/dev-reading-plugin.mjs'

// https://vitejs.dev/config/
export default defineConfig(async ({ command, mode }) => {
  const plugins = [react(), readingDevPlugin({ env: loadEnv(mode, process.cwd(), '') })]
  if (command === 'serve' && mode === 'nomo-lan') {
    const { default: nomoDevPlugin } = await import('./server/dev-nomo-plugin.mjs')
    plugins.push(nomoDevPlugin())
  }

  return {
    plugins,
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            astronomy: ['astronomy-engine'],
          },
        },
      },
    },
    server: {
      port: 5180,
      host: '0.0.0.0',
    },
  }
})
