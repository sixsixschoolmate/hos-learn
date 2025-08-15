import { reCalcPortRegionSize } from '../utils/x6-node'

export const useResizeNode = (node: X6Node) => {
  const { width, height } = reCalcPortRegionSize(node)
  const resizeNode = async () => {
    const ports = node.getPorts() || []
    ports.forEach(port => {
      node.setPortProp(port.id!, 'attrs/circle', { fill: '#fff', stroke: '#85A5FF' })
    })
    node.resize(width, height)
  }
  return { resizeNode }
}
