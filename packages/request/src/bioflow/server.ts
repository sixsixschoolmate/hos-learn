import { getRestApiSet, type AxiosInstance } from '../utils'

export default (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BServer>(axios, 'servers')
  return {
    ...apiSet,
    /** 获取用户可以运行的服务器列表 */
    getRunnableList: async () => {
      const url = apiSet.getExtraUrl('runnable')
      const res = await axios.get(url)
      return res.data as BServer[]
    },
  }
}
