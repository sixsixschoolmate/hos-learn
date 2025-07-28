import { getRestApiSet, type AxiosInstance } from '../utils'

declare global {
  interface BfDataTag {
    id: number
  }
}

export default (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BfDataTag>(axios, 'modules')
  return { ...apiSet }
}
