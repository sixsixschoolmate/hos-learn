import path from 'path'
import { defineConfig, loadEnv, type ProxyOptions } from 'vite'

import vue from '@vitejs/plugin-vue'
import AutoImport from 'unplugin-auto-import/vite'
// https://github.com/posva/unplugin-vue-router
import VueRouter from 'unplugin-vue-router/vite'
import Layouts from 'vite-plugin-vue-layouts-next'
// https://github.com/unplugin/unplugin-vue-components
import AutoComponents from 'unplugin-vue-components/vite'
import { NaiveUiResolver } from 'unplugin-vue-components/resolvers'
// https://github.com/unplugin/unplugin-icons
// https://icon-sets.iconify.design/
import AutoIcons from 'unplugin-icons/vite'
import IconsResolver from 'unplugin-icons/resolver'
// https://windicss.org/
// https://github.com/windicss/vite-plugin-windicss
import UnoCSS from 'unocss/vite'

import { viteMockServe } from 'vite-plugin-mock'
import vueDevTools from 'vite-plugin-vue-devtools'
import { createHtmlPlugin } from 'vite-plugin-html'

const VITE_DATA = '.vitedata'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())

  // === 添加调试信息开始 ===
  console.log('🔧 === Vite 配置调试信息 ===')
  console.log('当前模式:', mode)
  console.log('Mock 插件是否启用:', mode === 'mock')
  console.log('Mock 路径:', './mock')
  console.log('当前工作目录:', process.cwd())
  console.log('环境变量 VITE_BASE_API:', env.VITE_BASE_API)
  // === 添加调试信息结束 ===
  
   // 设置默认值，避免 undefined
  const VITE_BASE_API = env.VITE_BASE_API || 'http://127.0.0.1:8000'
  const VITE_API_PREFIX = env.VITE_API_PREFIX || '/api'
  const VITE_TGRPC_HTTP_API = env.VITE_TGRPC_HTTP_API || 'http://127.0.0.1:8001'
  // 有mock时不会触发下面的代理
  const proxy: Record<string, ProxyOptions> | {} = mode === 'mock' ? {
      // 处理常见的不带 /api 前缀的 API 请求
  '/chart-input-adapters': {
    target: 'http://127.0.0.1:38371',
    changeOrigin: true,
    // rewrite: (p: string) => '/api/chart-input-adapters/', //添加到下一行
     rewrite: (path) => path.replace(/^\/chart-input-adapters/, '/api/chart-input-adapters')
  },
  server: {
  proxy: {
    // ========== 新增：处理无前缀的 API 请求 ==========
    '/chart-input-adapters': {
      target: 'http://127.0.0.1:38371',
      changeOrigin: true,
      rewrite: (path: string) => path.replace(/^\/chart-input-adapters/, '/api/chart-input-adapters'),
    },
  '/servers': {
    target: 'http://127.0.0.1:38371',
    changeOrigin: true,
    //rewrite: (p: string) => '/api/servers/',   //添加到下一行
    rewrite: (path: string) => path.replace(/^\/servers/, '/api/servers')
  },  }
}
  } : {
    '/api': {
      // target: VITE_BASE_API, //修改到下行，指向本地 Mock 服务器
      target: 'http://127.0.0.1:38371',
      changeOrigin: true,
      rewrite: (p: string) => p.replace(/^\/api/, VITE_API_PREFIX),
    },
    '/media': {
      target: VITE_BASE_API,
      changeOrigin: true,
    },
    '/tgrpc': {
      target: VITE_TGRPC_HTTP_API,
      changeOrigin: true,
      rewrite: (p: string) => p.replace(/^\/tgrpc/, ''),
    },
  }
  if (env.VITE_USE_STATIC_MEDIA_FILES === 'true') {
    delete (proxy as Record<string, ProxyOptions>)['/media']
  }
  return {
    plugins: [
      mode === 'mock' ? viteMockServe({ mockPath: './mock', enable: true, logger: true }) : undefined,
      vue(),
      VueRouter({ dts: VITE_DATA + '/typed-router.d.ts' }),
      Layouts(),
      AutoImport({
        imports: [
          'vue',
          {
            'vue-router': ['useRouter', 'useRoute'],
            'vue-request': ['useRequest'],
            '@vueuse/core': ['useLocalStorage', 'watchOnce'],
            lodash: ['cloneDeep', 'isNil', 'isEmpty', 'debounce', 'pick', 'omit', 'get', 'countBy'],
          },
        ],
        eslintrc: {
          enabled: true,
          filepath: VITE_DATA + '/eslintrc-auto-import.json',
        },
        dts: VITE_DATA + '/auto-imports.d.ts',
      }),
      AutoComponents({
        dts: VITE_DATA + '/auto-components.d.ts',
        resolvers: [NaiveUiResolver(), IconsResolver()],
      }),
      AutoIcons({ autoInstall: true }),
      UnoCSS(),
      //mode === 'mock' ? viteMockServe({ mockPath: './mock', enable: true, logger: true }) : undefined,
      //尝试把mock顺序提前
      // logger: true  这个会输出 Mock 日志
      vueDevTools(),
      createHtmlPlugin({}),
    ],
    resolve: {
      alias: {
        vue: 'vue/dist/vue.esm-bundler.js',
        '@': path.resolve(__dirname, 'src'),
      },
    },
    server: {
      host: env.VITE_HOST,
      port: parseInt(env.VITE_PORT),
      proxy: proxy as Record<string, ProxyOptions>,
    },
  }
})
