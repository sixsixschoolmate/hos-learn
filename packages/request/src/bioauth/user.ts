import { getRestApiSet, type AxiosInstance } from '../utils'

declare global {
  interface BUser {
    id: number
    name: string
    username: string
  }
}

export const getUserApiSet = (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BUser>(axios, 'users')
  return {
    ...apiSet,
    async login(data: { username: string; password: string }) {
      const url = apiSet.getExtraUrl('login')
      const res = await axios.post(url, data)
      return res.data as { token: string; user: BUser }
    },
    async register(data: Partial<BUser>) {
      const url = apiSet.getExtraUrl('register')
      const res = await axios.post(url, data)
      return res.data as { token: string; user: BUser }
    },
  }
}
