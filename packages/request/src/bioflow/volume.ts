import { getRestApiSet, type AxiosInstance } from '../utils'

export default (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BVolume>(axios, 'volumes')
  return {
    ...apiSet,
  }
}
