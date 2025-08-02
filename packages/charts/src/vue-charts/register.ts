import { registerPhyloTree } from './phylo-tree'

/** 注册 vue 类型的可视化图表到 BIOS.vueChartLoaders */
export const registerVueChartLoaders = () => {
  registerPhyloTree()
}
