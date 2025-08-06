import { getRestApiSet, type AxiosInstance } from '../utils'

export default (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BChartInputAdapter>(axios, 'chart-input-adapters')
  return { ...apiSet }
}
