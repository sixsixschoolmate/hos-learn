import { defineAsyncComponent } from 'vue'
import { default as SubtaskTargetTreeWrap } from './subtask-target-tree-wrap.vue'

export { SubtaskTargetTreeWrap }
export default SubtaskTargetTreeWrap

export const registerPhyloTree = () => {
  BIOS.vueChartLoaders.PhyloTree = () => defineAsyncComponent(() => import('./subtask-target-tree-wrap.vue'))
  BIOS.vueChartTransfers.PhyloTree = (dataset: any[]) => {
    const props: SARecord = {}
    props.getNewick = async () => dataset.find(item => item.filekey === 'newick').files[0]
    props.getDistdata = async () => JSON.parse(dataset.find(item => item.filekey === 'toTargetDist').files[0])
    props.getLeafInfos = async () => JSON.parse(dataset.find(item => item.filekey === 'leafInfos').files[0])
    return props
  }
}
