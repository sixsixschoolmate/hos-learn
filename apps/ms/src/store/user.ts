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
      stateData.value = await userApi.login(data)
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

    // const isLoggedIn = () => stateData.value?.user_token !== undefined
const isLoggedIn = () => {
  console.log('🔑 检查登录状态 - user_token:', stateData.value?.user_token)
  console.log('👤 检查用户数据:', user.value)
  const result = stateData.value?.user_token !== undefined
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
