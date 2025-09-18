import { defineStore } from 'pinia'
import { axios, userApi } from '../api'

/** 当前登录用户 */
export const useCurrentUserStore = defineStore(
  'bios-current-user',
  () => {
    const stateData = ref<BCurrentState>()
    const token = computed(() => stateData.value?.token ?? '')
    const user = computed(() => stateData.value?.user) as ComputedRef<BUser>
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
      window.gon.urls.Authorization = `Token ${token.value}`

      // 直接指定文件的 URL
      if (typeof target === 'string') {
        window.gon.urls.chosen_file_paths = target
        const match = /is_demo=([01])/.exec(target)
        const isDemo = match ? match[1] === '1' : false
        window.gon.urls.chosenPathConfigs = {
          headers: { Authorization: isDemo ? undefined : `Token ${token.value}` },
        }
      } else {
        const url = URL.createObjectURL(new Blob([JSON.stringify(target)]))
        window.gon.urls.chosen_file_paths = url
      }
    }

    const isLoggedIn = () => stateData.value !== undefined
    const isSuperAdministrator = () => (user.value?.is_staff || user.value?.is_superuser) ?? false
    const isCurrentOrganizationAdministrator = () => user.value?.is_current_organization_administrator || isSuperAdministrator()
    return {
      token,
      user,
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
      key: 'bios-current-user',
      storage: localStorage,
      pick: ['stateData'],
    },
  }
)

export type CurrentUserStoreType = ReturnType<typeof useCurrentUserStore>
