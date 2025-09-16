import { getRestApiSet, type AxiosInstance } from '../utils'

export default (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BPipelineDownload>(axios, 'pipelines')
  return {
    ...apiSet,
    run: async (pk: number, data: any) => {
      const url = apiSet.getExtraUrl('running', pk)
      const resp = await axios.post(url, data)
      return resp.data as BTaskDownload
    },
  }
}
