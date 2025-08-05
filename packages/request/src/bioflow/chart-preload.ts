import { getRestApiSet, type AxiosInstance } from '../utils'

export default (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BChartPreload>(axios, 'chart-preloads')
  return { ...apiSet }
}
