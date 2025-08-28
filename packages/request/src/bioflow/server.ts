import { getRestApiSet, type AxiosInstance } from '../utils'

export default (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BServer>(axios, 'servers')
  return {
    ...apiSet,
    /** 获取当前使用的服务器信息 */
    getCurrentServer: async () => {
      const url = apiSet.getExtraUrl('current')
      const res = await axios.get(url)
      return res.data as BServer
    },
    /** 获取用户在当前服务器上的可访问数据卷列表 */
    getAvailableVolumes: async (pk: number) => {
      const url = apiSet.getExtraUrl('volumes', pk)
      const res = await axios.get(url)
      return res.data as BVolume[]
    },
  }
}
