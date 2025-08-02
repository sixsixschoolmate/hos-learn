import { getRestApiSet, type AxiosInstance } from '../utils'

export default (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BChart>(axios, 'charts')
  return { ...apiSet }
}
