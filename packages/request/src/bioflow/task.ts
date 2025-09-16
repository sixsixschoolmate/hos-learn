import { getRestApiSet, type AxiosInstance } from '../utils'

export default (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BTask>(axios, 'tasks')
  return { ...apiSet }
}
