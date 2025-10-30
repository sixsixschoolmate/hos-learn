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

  const getStatus = async (pk: number) => {
    const url = apiSet.getExtraUrl('status', pk)
    const resp = await axios.get(url)
    return resp.data as BSubtask
  }

  const getLogs = async (pk: number, offsetInfo: [number, number], length?: number) => {
    const url = apiSet.getExtraUrl('logs', pk)
    const offsets = `${offsetInfo[0]},${offsetInfo[1]}`
    const resp = await axios.get(url, { params: { offsets, length } })
    return resp.data as { stdout: string; stderr: string; offsets: [number, number] }
  }

  const download = async (pk: number, relpath: string) => {
    const url = apiSet.getExtraUrl('download', pk)
    const resp = await axios.get(url, { params: { relpath }, responseType: 'blob' })
    return resp.data as Blob
  }

  const getFileUrl = (pk: number, relpath: string) => {
    const base = axios.defaults.baseURL
    const url = apiSet.getExtraUrl('download', pk)
    return `${base}/${url}?relpath=${encodeURIComponent(relpath)}`
  }

  return {
    ...apiSet,
    getOutputTextFile,
    getOutputTextFileAsJson,
    getOutputTextFileAsList,
    getOutputTree,
    getStatus,
    getLogs,
    download,
    getFileUrl,
  }
}
