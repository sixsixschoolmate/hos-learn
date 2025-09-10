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

import { useCurrentUserStore } from './store/user'
import { SUPER_ADMIN_PAGES, ORGAN_ADMIN_PAGES } from './menus'
router.beforeEach((to, _, next) => {
  const store = useCurrentUserStore()
  if (store.isLoggedIn()) {
    if (to.name === '/login') {
      BIOS.$message.info('您已登录, 无需重复登录。如需切换用户, 请先退出登录')
      next('/')
    } else if (to.name === '/register') {
      BIOS.$message.info('注册新账号请先退出登录')
      next('/')
    } else if (ORGAN_ADMIN_PAGES.some(v => to.name.includes(v))) {
      if (store.isCurrentOrganizationAdministrator()) next()
      else BIOS.$message.info('您没有权限访问此页面')
    } else if (SUPER_ADMIN_PAGES.some(v => to.name.includes(v))) {
      if (store.isSuperAdministrator()) next()
      else BIOS.$message.info('您没有权限访问此页面')
    } else next()
  } else if (to.meta.allowUnauthenticatedAccess === false) next()
  else {
    BIOS.$message.info('访问此页面需要您登录')
    if (to.path === '/') next('/login')
    else next(`/login?goto=${to.path}`)
  }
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
