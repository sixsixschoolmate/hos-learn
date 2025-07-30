import { getRestApiSet, type AxiosInstance } from '../utils'

export default (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BGraph>(axios, 'graphs')
  return { ...apiSet }
}
