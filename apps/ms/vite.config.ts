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
  // 有mock时不会触发下面的代理
  const proxy: Record<string, ProxyOptions> = {
    '/api': {
      target: env.VITE_BASE_API,
      changeOrigin: true,
      rewrite: p => p.replace(/^\/api/, env.VITE_API_PREFIX),
    },
    '/media': {
      target: env.VITE_BASE_API,
      changeOrigin: true,
    },
    '/tgrpc': {
      target: env.VITE_TGRPC_HTTP_API,
      changeOrigin: true,
      rewrite: p => p.replace(/^\/tgrpc/, ''),
    },
  }
  if (env.VITE_USE_STATIC_MEDIA_FILES === 'true') {
    delete proxy['/media']
  }
  return {
    plugins: [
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
      mode === 'mock' ? viteMockServe({ mockPath: './mock', enable: true, logger: true }) : undefined,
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
      proxy,
    },
  }
})
