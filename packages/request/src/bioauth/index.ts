import type { AxiosInstance } from 'axios'
import { getUserApiSet } from './user'

export const getBioAuthApiSet = (axios: AxiosInstance) => {
  const userApi = getUserApiSet(axios)
  return { userApi }
}
