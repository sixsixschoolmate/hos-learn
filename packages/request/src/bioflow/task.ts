import { getRestApiSet, type AxiosInstance } from '../utils'

export default (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BTaskDownload>(axios, 'tasks')
  return { ...apiSet }
}
