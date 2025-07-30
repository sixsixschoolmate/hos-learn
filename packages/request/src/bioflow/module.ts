import { getRestApiSet, type AxiosInstance } from '../utils'

export default (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BModule>(axios, 'modules')
  return {
    ...apiSet,
    run: async (pk: number, data: any) => {
      const urlpath = apiSet.getExtraUrl('running', pk)
      const resp = await axios.post(urlpath, data)
      return resp.data as BGraph
    },
  }
}
