import { getAxiosInstance } from '@bios/request/utils'
import { getBioflowApiSet } from '@bios/request/bioflow'

const axios = getAxiosInstance({
  isLogin: () => true,
  getToken: () => 'xxxxxxxxxxx',
})

export const { moduleApi, graphApi, dataTagApi, moduleContainerApi, chartApi, subtaskApi } = getBioflowApiSet(axios)
