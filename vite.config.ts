import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'node:path'
import { visualizer } from 'rollup-plugin-visualizer'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const shouldAnalyze = env.VITE_BUNDLE_ANALYZE === '1'

  return {
    plugins: [vue()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      host: '0.0.0.0',
      port: 5173,
      strictPort: true,
    },
    envPrefix: 'VITE_',
    build: {
      target: 'es2019',
      minify: 'esbuild',
      cssCodeSplit: true,
      reportCompressedSize: true,
      chunkSizeWarningLimit: 700,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('view-ui-plus')) {
                return 'vendor-ui'
              }
              if (id.includes('vue')) {
                return 'vendor-vue'
              }
              if (id.includes('axios') || id.includes('pinia') || id.includes('dayjs')) {
                return 'vendor-utils'
              }
            }
          },
        },
        plugins: shouldAnalyze
          ? [
            visualizer({
              filename: 'dist/bundle-stats.html',
              title: 'TMDB Frontend Bundle',
              gzipSize: true,
              brotliSize: true,
            }),
          ]
          : [],
      },
      sourcemap: false,
      assetsInlineLimit: 4096,
      emptyOutDir: true,
      esbuild: {
        drop: ['console', 'debugger'],
        legalComments: 'none',
      },
    },
    define: {
      __APP_VERSION__: JSON.stringify(process.env.npm_package_version ?? 'dev'),
    },
  }
})
