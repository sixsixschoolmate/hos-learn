import { getRestApiSet, type AxiosInstance } from '../utils'

export default (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BSubtask>(axios, 'subtasks')

  type GetOutputTextFileOptions = { relpath?: string; outputkey?: string }

  const getOutputTextFile = async (pk: number, options: GetOutputTextFileOptions) => {
    const params = {
      paths: options.relpath ? [options.relpath] : [],
      keys: options.outputkey ? [options.outputkey] : [],
    }
    const rd = await axios.get(apiSet.getExtraUrl('download', pk), { params, responseType: 'blob' })
    const content: string = await rd.data.text()
    return content
  }

  const getOutputTextFileAsJson = async (pk: number, options: GetOutputTextFileOptions) => {
    const content = await getOutputTextFile(pk, options)
    return JSON.parse(content)
  }

  const getOutputTextFileAsList = async (pk: number, options: GetOutputTextFileOptions) => {
    const content = await getOutputTextFile(pk, options)
    return content.split('\n').filter(v => v !== '')
  }

  const getOutputTree = async (pk: number, params: { relpath?: string; depth?: number }) => {
    const url = apiSet.getExtraUrl('tree', pk)
    const resp = await axios.get(url, { params })
    return resp.data
  }

  return {
    ...apiSet,
    getOutputTextFile,
    getOutputTextFileAsJson,
    getOutputTextFileAsList,
    getOutputTree,
  }
}
