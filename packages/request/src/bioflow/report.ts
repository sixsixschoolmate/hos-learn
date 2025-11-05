import { getRestApiSet, type AxiosInstance } from '../utils'

export default (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BTaskReport>(axios, 'reports')
  return {
    ...apiSet,
  }
}
