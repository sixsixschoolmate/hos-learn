import { getRestApiSet, type AxiosInstance } from '../utils'

declare global {
  interface BDataTag {
    id: number
    label: string
    value: string
  }
}

export default (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BDataTag>(axios, 'tags')
  return { ...apiSet }
}
