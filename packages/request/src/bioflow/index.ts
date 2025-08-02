import type { AxiosInstance } from 'axios'
import { default as getModuleApiSet } from './module'
import { default as getModuleContainerApiSet } from './module-container'
import { default as getGraphApiSet } from './graph'
import { default as getDataTagApiSet } from './data-tag'
import { default as getChartApiSet } from './chart'
import { default as getSubtaskApiSet } from './subtask'

export const getBioflowApiSet = (axios: AxiosInstance) => {
  const moduleApi = getModuleApiSet(axios)
  const moduleContainerApi = getModuleContainerApiSet(axios)
  const graphApi = getGraphApiSet(axios)
  const dataTagApi = getDataTagApiSet(axios)
  const chartApi = getChartApiSet(axios)
  const subtaskApi = getSubtaskApiSet(axios)
  return { moduleApi, graphApi, dataTagApi, moduleContainerApi, chartApi, subtaskApi }
}
