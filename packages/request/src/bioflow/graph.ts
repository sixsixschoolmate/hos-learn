import { getRestApiSet, type AxiosInstance } from '../utils'

declare global {
  interface BfGraph {
    id: number
  }
}

export default (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BfGraph>(axios, 'graphs')
  return { ...apiSet }
}
