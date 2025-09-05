import { getRestApiSet, type AxiosInstance } from '../utils'

export default (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BPipelineTask>(axios, 'graphs')
  return { ...apiSet }
}
