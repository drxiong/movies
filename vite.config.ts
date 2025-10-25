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
      rollupOptions: {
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
    },
    define: {
      __APP_VERSION__: JSON.stringify(process.env.npm_package_version ?? 'dev'),
    },
  }
})
