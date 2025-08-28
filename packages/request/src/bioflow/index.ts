import type { AxiosInstance } from 'axios'
import { default as getModuleApiSet } from './module'
import { default as getModuleContainerApiSet } from './module-container'
import { default as getGraphApiSet } from './graph'
import { default as getSubtaskApiSet } from './subtask'
import { default as getDataTagApiSet } from './data-tag'
import { default as getChartApiSet } from './chart'
import { default as getChartPreloadApiSet } from './chart-preload'
import { default as getChartComponentApiSet } from './chart-component'
import { default as getChartInputAdaterApiSet } from './chart-input-adapter'
import { default as getPipelineApiSet } from './pipeline'
import { default as getServerApiSet } from './server'
import { default as getVolumeApiSet } from './volume'

export const getBioFlowApiSet = (axios: AxiosInstance) => {
  const moduleApi = getModuleApiSet(axios)
  const moduleContainerApi = getModuleContainerApiSet(axios)
  const graphApi = getGraphApiSet(axios)
  const subtaskApi = getSubtaskApiSet(axios)
  const dataTagApi = getDataTagApiSet(axios)
  const chartApi = getChartApiSet(axios)
  const chartPreloadApi = getChartPreloadApiSet(axios)
  const chartComponentApi = getChartComponentApiSet(axios)
  const chartInputAdapterApi = getChartInputAdaterApiSet(axios)
  const pipelineApi = getPipelineApiSet(axios)
  const serverApi = getServerApiSet(axios)
  const volumeApi = getVolumeApiSet(axios)

  return {
    moduleApi,
    moduleContainerApi,
    graphApi,
    subtaskApi,
    dataTagApi,
    chartApi,
    chartPreloadApi,
    chartComponentApi,
    chartInputAdapterApi,
    pipelineApi,
    serverApi,
    volumeApi,
  }
}
