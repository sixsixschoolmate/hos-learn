import { getRestApiSet, type AxiosInstance } from '../utils'

export default (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BPipeline>(axios, 'pipelines')
  return { ...apiSet }
}
