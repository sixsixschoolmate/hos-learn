import { defineAsyncComponent } from 'vue'
import type { TargetTreeOptions } from './types'

export const register = () => {
  BIOS.vueChartLoaders.PhyloTree = () => defineAsyncComponent(() => import('./target-tree.vue'))
  BIOS.vueChartTransfers.PhyloTree = (dataSetList: BDemoDataItem['datasets']) => {
    return {
      getNewick: async () => dataSetList.find(ds => ds.filekey === 'newick')!.files[0],
      getDistData: async () => JSON.parse(dataSetList.find(ds => ds.filekey === 'toTargetDist')!.files[0]),
      getLeafInfos: async () => JSON.parse(dataSetList.find(ds => ds.filekey === 'leafInfos')!.files[0]),
    } as TargetTreeOptions
  }
}
