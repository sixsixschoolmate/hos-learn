import { getRestApiSet, type AxiosInstance } from '../utils'

export default (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BModule>(axios, 'modules')
  return {
    ...apiSet,
    run: async (pk: number, data: any) => {
      const url = apiSet.getExtraUrl('running', pk)
      const resp = await axios.post(url, data)
      return resp.data as BPipelineTask
    },
    // 获取模块容器列表
    getContainerList: async (pk: number) => {
      const url = apiSet.getExtraUrl('containers', pk)
      const resp = await axios.get(url)
      return resp.data as BModuleContainer[]
    },
  }
}
