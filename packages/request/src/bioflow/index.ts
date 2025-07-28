import type { AxiosInstance } from 'axios'
import { default as getModuleApiSet } from './module'
import { default as getGraphApiSet } from './graph'
import { default as getDataTagApiSet } from './data-tag'

export const getBioflowApiSet = (axios: AxiosInstance) => {
  const moduleApi = getModuleApiSet(axios)
  const graphApi = getGraphApiSet(axios)
  const dataTagApi = getDataTagApiSet(axios)
  return { moduleApi, graphApi, dataTagApi }
}

declare global {
  interface BDataTag {
    id: number
    label: string
    value: string
  }
}
