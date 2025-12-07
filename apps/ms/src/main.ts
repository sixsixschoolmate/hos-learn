import 'virtual:uno.css'
import './style.css'
import '@bios/interfaces/globals'
import './bios-typed'
import '@bios/charts'
import DebugTest from './pages/debug-test.vue'

import App from './App.vue'
import { createApp, ref } from 'vue'
const app = createApp(App)

// 🔧 1. 首先创建 Pinia，确保它在路由守卫之前可用
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

// 确保 BIOS 对象存在
if (typeof window !== 'undefined' && !window.BIOS) {
  window.BIOS = {} as any
}

// 🔧 2. 直接导入 store，避免通过 BIOS.pinia 的间接访问问题
import { useCurrentUserStore } from './store/user'

// 将 Pinia 挂载到 BIOS，以便其他组件使用
BIOS.pinia = {
  ...BIOS.pinia,
  useCurrentUserStore: () => useCurrentUserStore()
}

// 安装 pinia 到 Vue 应用
app.use(pinia)

/** 自动页面路由和自动布局 */
import { createRouter, createWebHistory } from 'vue-router'
import { routes } from 'vue-router/auto-routes'
import { setupLayouts } from 'virtual:generated-layouts'

// 添加诊断代码：
console.log('自动生成的路由:', routes)
console.log('路由数量:', routes.length)

// 检查是否有登录路由
const loginRoute = routes.find(route => 
  route.path === '/login' || 
  route.name === 'login' || 
  (route.path && route.path.includes('login'))
)
console.log('登录路由:', loginRoute)

// 检查所有路由路径
console.log('所有路由路径:')
routes.forEach((route, index) => {
  console.log(`[${index}] path: ${route.path}, name: ${String(route.name)}, component: ${route.component}`)
})

// const router = createRouter({
//   history: createWebHistory(),
//   routes: setupLayouts(routes),
// })修改成下面
const router = createRouter({
  history: createWebHistory(),
  routes: [
    // 调试路由 - 放在第一个
    {
      path: '/debug-test-route',
      name: 'DebugTestRoute',
      component: () => import('./pages/debug-test.vue'),
      meta: { noLayout: true }
    },
    
    // 原有路由
    ...setupLayouts(routes)
  ],
})//就是这里

import { SUPER_ADMIN_PAGES, ORGAN_ADMIN_PAGES } from './menus'

// 🔧 3. 修复后的路由守卫 - 使用直接导入的 store
router.beforeEach((to, _, next) => {
  console.log('🚦 路由守卫 - 访问路径:', to.path, '完整路径:', to.fullPath)
  
  try {
    // 🔧 关键：直接使用导入的 store，确保是同一个实例
    const store = useCurrentUserStore()
    const isLoggedIn = store.isLoggedIn()
    
    console.log('🔍 路由守卫状态检查:', {
      路径: to.path,
      登录状态: isLoggedIn,
      user_token: store.stateData?.user_token,
      完整的stateData: JSON.stringify(store.stateData)
    })
    
    // 定义公开页面（不需要登录就能访问的页面）
    const publicPages = ['/login', '/register']
    
    // 如果访问的是公开页面，直接允许
    if (publicPages.includes(to.path)) {
      console.log('✅ 访问公开页面，允许:', to.path)
      next()
      return
    }
    
    // 非公开页面，需要登录
    if (!isLoggedIn) {
      console.log('🔒 需要登录，重定向到登录页:', to.path)
      
      // 如果已经有 goto 参数，避免重复添加
      const currentQuery = to.query
      let redirectPath = to.fullPath
      
      // 如果当前已经在登录页，避免循环
      if (to.path === '/login' || to.path.startsWith('/login')) {
        console.log('⚠️ 已经在登录页，避免循环')
        next()
        return
      }
      
      // 重定向到登录页，带上原来的目标地址
      next({
        path: '/login',
        query: { 
          redirect: redirectPath,
          ...currentQuery
        }
      })
      return
    }
    
    // 已登录用户：禁止访问登录/注册页（虽然前面已经处理，但保留作为双重检查）
    if (publicPages.includes(to.path)) {
      console.log('✅ 已登录用户访问公开页面，重定向到首页')
      next('/')
      return
    }
    
    // 管理员权限检查
    if (to.name && ORGAN_ADMIN_PAGES.some(v => String(to.name).includes(v))) {
      if (store.isCurrentOrganizationAdministrator()) {
        next()
      } else {
        console.log('⛔ 组织管理员权限不足')
        next('/')
      }
      return
    }
    
    if (to.name && SUPER_ADMIN_PAGES.some(v => String(to.name).includes(v))) {
      if (store.isSuperAdministrator()) {
        next()
      } else {
        console.log('⛔ 超级管理员权限不足')
        next('/')
      }
      return
    }
    
    // 默认允许访问
    console.log('✅ 允许访问:', to.path)
    next()
    
  } catch (error) {
    console.error('❌ 路由守卫出错:', error)
    // 出错时至少让用户能看到登录页
    if (to.path !== '/login') {
      next('/login')
    } else {
      next()
    }
  }
})

// 错误处理
router.onError((error) => {
  console.error('❌ 路由错误:', error)
})

app.use(router)

// 添加全局错误处理
app.config.errorHandler = (err, instance, info) => {
  console.error('Vue 应用错误:', err)
  console.log('组件实例:', instance)
  console.log('错误信息:', info)
}

import { useMonacoEditor } from '@bios/ui-br'
useMonacoEditor(app)

// 延迟挂载，确保一切就绪
setTimeout(() => {
  console.log('🎬 挂载 Vue 应用...')
  try {
    app.mount('#app')
    console.log('✅ Vue 应用已挂载')
    
    // 挂载后检查初始状态
    const store = useCurrentUserStore()
    console.log('📋 应用启动时登录状态:', {
      isLoggedIn: store.isLoggedIn(),
      user_token: store.stateData?.user_token,
      stateData: store.stateData
    })
  } catch (error) {
    console.error('❌ 应用挂载失败:', error)
  }
}, 100)