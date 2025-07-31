import { getRestApiSet, type AxiosInstance } from '../utils'

export default (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BModuleContainer>(axios, 'module-containers')
  return { ...apiSet }
}
