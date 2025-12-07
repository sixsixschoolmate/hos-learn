<script setup lang="ts">
import { UserLoginCard } from '@bios/ui/chore'
import { userApi } from '@/api'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 安全的获取 store
const getCurrentUserStore = () => {
  if (BIOS.pinia?.useCurrentUserStore) {
    return BIOS.pinia.useCurrentUserStore()
  }
  console.error('BIOS.pinia.useCurrentUserStore 未定义')
  return null
}

const userStore = getCurrentUserStore()

// 使用 ref 替代 useRequest
const organizations = ref<any[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

onMounted(async () => {
  console.log('登录页面 mounted，开始初始化...')
  
  if (!userStore) {
    error.value = '用户存储未初始化'
    loading.value = false
    return
  }
  
  try {
    console.log('正在获取 prelogin...')
    const prelogin = await userApi.prelogin()
    console.log('prelogin 完整响应:', prelogin)
    
    // 🔧 修复：检查 prelogin 的数据结构
    if (prelogin && typeof prelogin === 'object') {
      // 尝试不同的属性名访问 system_token
      const systemToken = prelogin.system_token || prelogin.data?.system_token
      
      if (systemToken) {
        userStore.stateData = { system_token: systemToken } as any
        console.log('正在获取组织列表...')
        const orgs = await userApi.getAvailableOrganizations()
        console.log('组织列表:', orgs)
        organizations.value = orgs || []
      } else {
        console.log('未获取到 system_token，尝试直接获取组织列表')
        // 🔧 即使没有 system_token，也尝试直接获取组织列表
        try {
          const orgs = await userApi.getAvailableOrganizations()
          organizations.value = orgs || []
          console.log('直接获取到的组织列表:', orgs)
        } catch (orgError) {
          console.error('获取组织列表失败:', orgError)
          // 提供默认的组织列表用于测试
          organizations.value = [
            { id: 1, name: '默认组织', description: '系统默认组织' }
          ]
        }
      }
    } else {
      console.warn('prelogin 返回非对象数据:', prelogin)
      // 提供默认的组织列表
      organizations.value = [
        { id: 1, name: '默认组织', description: '系统默认组织' }
      ]
    }
  } catch (err: any) {
    console.error('获取组织失败:', err)
    // 🔧 即使出错，也提供默认数据，让登录表单能显示
    organizations.value = [
      { id: 1, name: '测试组织', description: '用于测试的组织' }
    ]
    error.value = `获取组织失败，使用测试数据: ${err.message || '未知错误'}`
  } finally {
    loading.value = false
  }
})

// 登录处理函数
const handleLogin = async (data: { username: string; password: string; organization: number | null }) => {
  if (!userStore) {
    console.error('userStore 不存在')
    return
  }
  
  try {
    console.log('正在登录，数据:', data)
    await userStore.login(data)
    console.log('登录成功')
    
    // 登录成功后跳转到目标页面或首页
    const urlParams = new URLSearchParams(window.location.search)
    const redirect = urlParams.get('redirect') || urlParams.get('goto') || '/'
    console.log('登录成功，跳转到:', redirect)
    router.push(redirect)
  } catch (loginError) {
    console.error('登录失败:', loginError)
    throw loginError // 让登录组件处理错误
  }
}

// 修复类型错误：将 undefined 转换为 null
const getUserData = () => {
  const user = userStore?.user
  return user ?? null
}

// 测试 store 状态
const testStore = () => {
  console.log('测试 store 状态:')
  console.log('userStore:', userStore)
  console.log('isLoggedIn:', userStore?.isLoggedIn?.())
  console.log('stateData:', userStore?.stateData)
  console.log('user:', userStore?.user)
}
</script>

<template>
  <div v-if="loading" style="padding: 100px; text-align: center;">
    <p>正在初始化登录组件...</p>
  </div>
  
  <div v-else-if="error" style="padding: 100px; text-align: center; color: #f56c6c;">
    <p>警告: {{ error }}</p>
    <p>但仍可以尝试登录...</p>
    <UserLoginCard 
      v-if="organizations.length > 0"
      :organizations="organizations" 
      :login="handleLogin"
      :get-user-data="getUserData"
    />
    <button @click="testStore" style="margin-top: 20px; padding: 10px 20px;">
      测试 Store 状态
    </button>
  </div>
  
  <div v-else-if="organizations.length > 0">
    <UserLoginCard 
      :organizations="organizations" 
      :login="handleLogin"
      :get-user-data="getUserData"
    />
  </div>
  
  <div v-else style="padding: 100px; text-align: center;">
    <p>无法获取组织列表</p>
    <p>请检查 API 配置或联系管理员</p>
    <button @click="$router.go(0)" style="margin-top: 20px; padding: 10px 20px;">
      刷新重试
    </button>
  </div>
</template>

<route lang="yaml">
meta:
  layout: 'empty'
  
</route>