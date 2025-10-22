import { getRestApiSet, type AxiosInstance } from '../utils'

declare global {
  interface BRole {
    id: number
    name: string
    permissions: string[]
  }
  interface BUser {
    id: number
    uuid: string
    name: string
    username: string
    sys_username: string
    first_name: string
    last_name: string
    email: string
    is_staff: boolean
    is_active: boolean
    is_superuser: boolean
    date_joined: number
    last_login: number
    /** 中文名 */
    chs_name: string
    phone: string | null
    roles: BRole[]
    conf: {
      active_organizations: { [DeviceUserAgent: string]: number }
    }
    readonly organization: { id: number; name: string }
    /** 该用户是否是当前组织的管理员 */
    readonly is_current_organization_administrator: boolean
  }

  interface BOrganization {
    id: number
    uuid: string
    name: string
  }

  interface BCurrentState {
    user: BUser
    user_token: string
    system_token: string
    /** maybe undefined */
    organization: BOrganization
    /** maybe undefined */
    server: BServer
  }
}

export const getUserApiSet = (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BUser>(axios, 'users')
  return {
    ...apiSet,
    /** 获取当前可用的所有组织列表 */
    async getAvailableOrganizations() {
      const url = apiSet.getExtraUrl('getAvailableOrganizations')
      const res = await axios.get(url)
      return res.data as { id: number; uuid: number; name: string }[]
    },
    async prelogin() {
      const url = apiSet.getExtraUrl('prelogin')
      const res = await axios.get(url)
      return res.data as { system_token: string }
    },
    async login(data: { username: string; password: string }) {
      const url = apiSet.getExtraUrl('login')
      const res = await axios.post(url, data)
      return res.data as BCurrentState
    },
    async register(data: Partial<BUser>) {
      const url = apiSet.getExtraUrl('register')
      const res = await axios.post(url, data)
      return res.data as BCurrentState
    },
  }
}
