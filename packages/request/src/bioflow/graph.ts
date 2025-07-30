import { getRestApiSet, type AxiosInstance } from '../utils'

declare global {
  interface BGraph {
    id: number
  }
}

export default (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BGraph>(axios, 'graphs')
  return { ...apiSet }
}
