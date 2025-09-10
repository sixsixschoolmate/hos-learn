import { defineStore } from 'pinia'
import { axios, userApi } from '../api'

/** 当前登录用户 */
export const useCurrentUserStore = defineStore(
  'bios-current-user',
  () => {
    const token = ref('')
    const user = ref<BUser>()

    const login = async (data: { username: string; password: string; organization: number | null }) => {
      const rd = await userApi.login(data)
      token.value = rd.token
      user.value = rd.user
    }

    const register = async (data: Partial<BUser>) => {
      const rd = await userApi.register(data)
      if (rd === undefined) return undefined
      user.value = { username: rd.user.username } as any
      return rd
    }

    const logout = () => {
      token.value = ''
      user.value = undefined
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

    const isLoggedIn = () => token.value.length > 0
    const isSuperAdministrator = () => (user.value?.is_staff || user.value?.is_superuser) ?? false
    const isCurrentOrganizationAdministrator = () => user.value?.is_current_organization_administrator || isSuperAdministrator()
    return {
      token,
      /** 此成员类型被标记为非空，但实际上可能为空类型 */
      user: user as Ref<BUser>,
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
      pick: ['token', 'user'],
    },
  }
)

export type CurrentUserStoreType = ReturnType<typeof useCurrentUserStore>
