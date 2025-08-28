import { getAxiosInstance } from '@bios/request/utils'
import { getBioFlowApiSet } from '@bios/request/bioflow'
import { getBioAuthApiSet } from '@bios/request/bioauth'

export const axios = getAxiosInstance({
  isLogin: () => true,
  getToken: () => 'xxxxxxxxxxx',
})

const { userApi } = getBioAuthApiSet(axios)
const {
  // APIs for BioFlow
  moduleApi,
  graphApi,
  dataTagApi,
  moduleContainerApi,
  chartApi,
  subtaskApi,
  chartPreloadApi,
  chartComponentApi,
  chartInputAdapterApi,
  pipelineApi,
  serverApi,
  volumeApi,
} = getBioFlowApiSet(axios)

export {
  moduleApi,
  graphApi,
  dataTagApi,
  moduleContainerApi,
  chartApi,
  subtaskApi,
  chartPreloadApi,
  chartComponentApi,
  chartInputAdapterApi,
  pipelineApi,
  serverApi,
  volumeApi,
  // auth
  userApi,
}

declare global {
  type UserApi = typeof userApi
}
