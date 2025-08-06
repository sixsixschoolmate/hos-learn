import { getRestApiSet, type AxiosInstance } from '../utils'

export default (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BChartComponent>(axios, 'chart-components')
  return { ...apiSet }
}
