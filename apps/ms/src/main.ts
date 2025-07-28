import 'virtual:uno.css'
import './style.css'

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
const pinia = createPinia()
app.use(pinia)

import appConf from './app-conf'
window.bios = { ...appConf }
window.bios.ui = window.bios.ui ?? {}

app.mount('#app')
