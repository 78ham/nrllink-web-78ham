import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import { createSvgIconsPlugin } from 'vite-plugin-svg-icons'
import viteCompression from 'vite-plugin-compression'
import path from 'path'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const baseApi = env.VITE_BASE_API || '/dev-api'
  const generateDts = mode !== 'production'

  const isTest = Boolean(process.env.VITEST || mode === 'test')

  return {
    plugins: [
      vue(),
      AutoImport({
        resolvers: [ElementPlusResolver({ importStyle: isTest ? false : 'css' })],
        dts: generateDts ? 'src/auto-imports.d.ts' : false
      }),
      Components({
        resolvers: [ElementPlusResolver({ importStyle: isTest ? false : 'css', directives: true })],
        dts: generateDts ? 'src/components.d.ts' : false
      }),
      createSvgIconsPlugin({
        iconDirs: [path.resolve(process.cwd(), 'src/icons/svg')],
        symbolId: 'icon-[name]'
      }),
      // 构建期预压缩产物，配合 nginx gzip_static/brotli 直接下发静态压缩文件
      viteCompression({ verbose: false, threshold: 10240, algorithm: 'gzip', ext: '.gz' }),
      viteCompression({ verbose: false, threshold: 10240, algorithm: 'brotliCompress', ext: '.br' })
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
        '@ui': path.resolve(__dirname, 'src/ui')
      }
    },
    server: {
      port: 9527,
      open: false,
      proxy: {
        [baseApi]: {
          target: 'https://js.nrlptt.com/',
          ws: true,
          changeOrigin: true,
          rewrite: (pathValue) => pathValue.replace(new RegExp(`^${baseApi}`), '')
        }
      }
    },
    css: {
      preprocessorOptions: {
        scss: {
          silenceDeprecations: ['legacy-js-api']
        }
      }
    },
    build: {
      outDir: 'dist',
      assetsDir: 'static',
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('/xlsx/')) return 'xlsx'
              if (id.includes('/echarts/')) return 'echarts'
              if (id.includes('/element-plus/')) return 'element-plus'
              if (id.includes('/codemirror/')) return 'codemirror'
              // Vue core runtime gets its own chunk for stable long-term caching
              if (
                id.includes('/@vue/') ||
                id.includes('/vue/') ||
                id.includes('/vue-router/') ||
                id.includes('/vue-demi/') ||
                id.includes('/pinia/') ||
                id.includes('/vue-i18n/') ||
                id.includes('/@intlify/')
              ) {
                return 'vue-core'
              }
              return 'vendor'
            }
            return undefined
          }
        },
        input: {
          main: 'index.html'
        }
      },
      chunkSizeWarningLimit: 800
    },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['tests/setup.js']
    }
  }
})
