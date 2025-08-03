import { register as registerPhyloTree } from './phylo-tree/register'

/** 注册 vue 类型的可视化图表到 BIOS.vueChartLoaders */
export const registerVueChartLoaders = () => {
  registerPhyloTree()
}
