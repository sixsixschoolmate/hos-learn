import 'virtual:uno.css'
import './style.css'
import '@bios/interfaces/globals'
import './bios-typed'
import '@bios/charts'

import App from './App.vue'
import { createApp } from 'vue'
const app = createApp(App)

/** 自动页面路由和自动布局 */
import { createRouter, createWebHistory } from 'vue-router'
import { routes } from 'vue-router/auto-routes'
import { setupLayouts } from 'virtual:generated-layouts'
const router = createRouter({
  history: createWebHistory(),
  routes: setupLayouts(routes),
})
app.use(router)

import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)
app.use(pinia)

import { useMonacoEditor } from '@bios/ui-br'
useMonacoEditor(app)

app.mount('#app')
