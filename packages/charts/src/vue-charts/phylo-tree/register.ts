import { defineAsyncComponent } from 'vue'

export const register = () => {
  BIOS.vueChartLoaders.PhyloTree = () => defineAsyncComponent(() => import('./target-tree-ex.vue'))
  BIOS.vueChartTransfers.PhyloTree = (dataSetList: BDemoDataItem['datasets']) => {
    const data = {} as any
    data.getNewick = async () => dataSetList.find(ds => ds.filekey === 'newick')!.files[0]
    data.getDistdata = async () => JSON.parse(dataSetList.find(ds => ds.filekey === 'toTargetDist')!.files[0])
    data.getLeafInfos = async () => JSON.parse(dataSetList.find(ds => ds.filekey === 'leafInfos')!.files[0])
    return data
  }
}
