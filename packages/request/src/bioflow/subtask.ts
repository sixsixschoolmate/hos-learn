import { getRestApiSet, type AxiosInstance } from '../utils'

export default (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BSubtask>(axios, 'subtasks')
  return { ...apiSet }
}
