import { getAxiosInstance } from '@bios/request/utils'
import { getBioFlowApiSet } from '@bios/request/bioflow'
import { getBioAuthApiSet } from '@bios/request/bioauth'

export const axios = getAxiosInstance({
  isLogin: () => true,
  getToken: () => 'xxxxxxxxxxx',
})

const { userApi } = getBioAuthApiSet(axios)
const { moduleApi, graphApi, dataTagApi, moduleContainerApi, chartApi, subtaskApi, chartPreloadApi, chartComponentApi } = getBioFlowApiSet(axios)
export { moduleApi, graphApi, dataTagApi, moduleContainerApi, chartApi, subtaskApi, userApi, chartPreloadApi, chartComponentApi }

declare global {
  type UserApi = typeof userApi
}
