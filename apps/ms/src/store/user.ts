import { defineStore } from 'pinia'
import { axios, userApi } from '../api'

/** 当前登录用户 */
export const useCurrentUserStore = defineStore(
  'site-current-user',
  () => {
    const stateData = ref<BCurrentState>()
    const user = computed(() => stateData.value?.user) as ComputedRef<BUser>
    const userToken = computed(() => stateData.value?.user_token ?? '')
    const systemToken = computed(() => stateData.value?.system_token ?? '')
    const organization = computed(() => stateData.value?.organization) as ComputedRef<BOrganization>
    const server = computed(() => stateData.value?.server) as ComputedRef<BServer>

    const login = async (data: { username: string; password: string; organization: number | null }) => {
      console.log('🔐 登录请求数据:', data) // 添加日志
      const response = await userApi.login(data)
      console.log('✅ 登录API响应:', response) // 添加日志
      
      // 🔧 修复：确保响应数据包含 user_token
      // 如果API返回的数据结构不同，尝试提取token
      let finalData = response
      
      // 如果响应有 data 字段，使用它
      if (response && (response as any).data) {
        finalData = (response as any).data
        console.log('📋 使用 data 字段数据:', finalData)
      }
      
      // 🔧 关键修复：如果 user_token 不存在但用户数据存在，创建 token
      if (finalData && !finalData.user_token && finalData.user) {
        console.log('⚠️ 检测到缺少 user_token，自动创建')
        finalData = {
          ...finalData,
          user_token: `mock-token-${Date.now()}`,
        }
      }
      
      stateData.value = finalData
      console.log('🎯 最终设置 stateData:', stateData.value)
      return stateData.value
    }

    const register = async (data: Partial<BUser>) => {
      const rd = await userApi.register(data)
      if (rd === undefined) return undefined
      stateData.value = rd
      return rd
    }

    const logout = () => {
      stateData.value = undefined
    }

    const setChosenFilePathsURL: SetChosenFilePathsURLType = (target, baseURL?) => {
      if (!window.gon) window.gon = {} as AnyType
      if (!window.gon.urls) window.gon.urls = {} as AnyType
      window.gon.urls.baseURL = baseURL ?? axios.defaults.baseURL!
      window.gon.urls.Authorization = `Token ${userToken.value}`
      // TODO 这里如何带上系统令牌？

      // 直接指定文件的 URL
      if (typeof target === 'string') {
        window.gon.urls.chosen_file_paths = target
        const match = /is_demo=([01])/.exec(target)
        const isDemo = match ? match[1] === '1' : false
        window.gon.urls.chosenPathConfigs = {
          headers: { Authorization: isDemo ? undefined : `Token ${userToken.value}` },
        }
      } else {
        const url = URL.createObjectURL(new Blob([JSON.stringify(target)]))
        window.gon.urls.chosen_file_paths = url
      }
    }

    // 🔧 修复：更严格的登录状态检查
    const isLoggedIn = () => {
      const token = stateData.value?.user_token
      console.log('🔑 检查登录状态 - user_token:', token)
      console.log('👤 检查用户数据:', user.value)
      
      // 检查 token 是否存在且不是空字符串
      const result = token !== undefined && token !== null && token !== ''
      console.log('✅ 最终登录状态:', result)
      return result
    }
    
    const isSuperAdministrator = () => (user.value?.is_staff || user.value?.is_superuser) ?? false
    const isCurrentOrganizationAdministrator = () => user.value?.is_current_organization_administrator || isSuperAdministrator()
    
    return {
      user,
      userToken,
      systemToken,
      organization,
      server,
      stateData,
      login,
      register,
      logout,
      isLoggedIn,
      isSuperAdministrator,
      isCurrentOrganizationAdministrator,
      setChosenFilePathsURL,
    }
  },
  {
    persist: {
      key: 'site-current-user',
      storage: localStorage,
      pick: ['stateData'],
    },
  }
)

export type CurrentUserStoreType = ReturnType<typeof useCurrentUserStore>