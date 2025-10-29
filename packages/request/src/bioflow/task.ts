import { getRestApiSet, type AxiosInstance } from '../utils'

export default (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BTask>(axios, 'tasks')
  const getStatusForTask = async (id: number) => {
    const url = apiSet.getExtraUrl('status', id)
    const resp = await axios.get(url)
    return resp.data as BTask
  }
  const getStatusForTaskList = async (ids: number[]) => {
    const url = apiSet.getExtraUrl('status')
    const resp = await axios.get(url, { params: { ids } })
    return resp.data as BTask[]
  }
  return { ...apiSet, getStatusForTask, getStatusForTaskList }
}
