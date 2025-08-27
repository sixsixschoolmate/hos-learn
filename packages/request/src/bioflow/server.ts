import { getRestApiSet, type AxiosInstance } from '../utils'

export default (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BServer>(axios, 'servers')
  return {
    ...apiSet,
    // 获取当前使用的服务器信息
    getCurrentServer: async () => {
      const url = apiSet.getExtraUrl('current')
      const res = await axios.get(url)
      return res.data as BServer
    },
  }
}
