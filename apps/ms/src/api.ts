import { getAxiosInstance } from '@bios/request/utils'
import { getBioFlowApiSet } from '@bios/request/bioflow'
import { getBioAuthApiSet } from '@bios/request/bioauth'

export const axios = getAxiosInstance({
  isLoggedIn: () => BIOS.pinia.useCurrentUserStore().isLoggedIn(),
  getUserToken: () => BIOS.pinia.useCurrentUserStore().userToken,
  getSystemToken: () => BIOS.pinia.useCurrentUserStore().systemToken,
  baseURL: import.meta.env.MODE === 'mock' ? '/api' : '/api/v1',
})

const { userApi } = getBioAuthApiSet(axios)
const {
  // APIs for BioFlow
  moduleApi,
  taskApi,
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
  reportApi,
  reportTemplateApi,
} = getBioFlowApiSet(axios)

import type { BrFileTreeSelectProps } from '@bios/ui-br'
/** 获取用户在当前服务器上可用的所有数据卷文件树数据, 支持自动查询当前服务器 ID */
const getAvailableVolumeTreeOptions = async (serverId?: number) => {
  if (serverId === undefined) {
    serverId = (await serverApi.getCachableCurrentServer()).id
  }
  const volumes = await serverApi.getAvailableVolumes(serverId)
  const rootNodes = volumes.map(vol => ({
    name: vol.name,
    type: 'dir',
    ctime: 0,
    mtime: 0,
    mod: '',
    path: `${vol.name}:${vol.id}:`,
    $volume: vol,
    children: [],
  }))
  return {
    rootNodes,
    checkedType: 'file',
    getSubTree: async (node: BVolumeDirNode) => volumeApi.tree(node),
  } as BrFileTreeSelectProps
}
const complexApi = { getAvailableVolumeTreeOptions }

export {
  moduleApi,
  taskApi,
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
  complexApi,
  // auth
  userApi,
  // report
  reportApi,
  reportTemplateApi,
}

declare global {
  type UserApi = typeof userApi
}
