import { getRestApiSet, type AxiosInstance } from '../utils'

export default (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BModule>(axios, 'modules')
  return {
    ...apiSet,
    run: async (pk: number, data: any) => {
      const url = apiSet.getExtraUrl('running', pk)
      const resp = await axios.post(url, data)
      return resp.data as BTaskDownload
    },
    getImageList: async (pk: number) => {
      const url = apiSet.getExtraUrl('images', pk)
      const resp = await axios.get(url)
      return resp.data as BModuleContainer[]
    },
    getReportTemplateList: async (pk: number) => {
      const url = apiSet.getExtraUrl('reports', pk)
      const resp = await axios.get(url)
      return resp.data as BReportTemplate[]
    },
  }
}
