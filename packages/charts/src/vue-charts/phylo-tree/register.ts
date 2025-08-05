import { defineAsyncComponent } from 'vue'
import type { TargetTreeOptions } from './types'

const UUID = '12e09fdc-9fba-4eef-a390-25c97e89f53a'

export const register = () => {
  BIOS.vueChartLoaders[UUID] = {
    meta: { name: 'Pathogen Strain Tree', uuid: UUID },
    getVueComponent: () => defineAsyncComponent(() => import('./target-tree.vue')),
    formatDemoDataSet: (dataSetList: BDemoDataItem['datasets']) => {
      return {
        getNewick: async () => dataSetList.find(ds => ds.filekey === 'newick')!.files[0],
        getDistData: async () => JSON.parse(dataSetList.find(ds => ds.filekey === 'toTargetDist')!.files[0]),
        getLeafInfos: async () => JSON.parse(dataSetList.find(ds => ds.filekey === 'leafInfos')!.files[0]),
      } as TargetTreeOptions
    },
  }
}
