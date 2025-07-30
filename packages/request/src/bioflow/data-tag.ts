import { getRestApiSet, type AxiosInstance } from '../utils'

export default (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BDataTag>(axios, 'tags')
  return { ...apiSet }
}
