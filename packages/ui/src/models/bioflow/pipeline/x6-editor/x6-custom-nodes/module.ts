export const reCalcPortRegionSize = (node: X6Node) => {
  const inPortIds: string[] = []
  const outPortIds: string[] = []
  for (const port of node.ports.items) {
    if (port.group === 'input') inPortIds.push(port.id!)
    else if (port.group === 'output') outPortIds.push(port.id!)
  }

  const items: [string, string][] = []
  inPortIds.forEach((inPortId, index) => {
    const outPortId = outPortIds[index] || ''
    items.push([inPortId, outPortId])
  })
  if (outPortIds.length > inPortIds.length) {
    outPortIds.slice(inPortIds.length).forEach(outPortId => items.push(['', outPortId]))
  }

  const maxLen = Math.max(...inPortIds.map(id => id.length)) + Math.max(...outPortIds.map(id => id.length))
  const width = Math.max(maxLen * 11 * (1 - maxLen / (maxLen + 100)), 150)
  const height = items.length * 24
  return { width, height }
}

export const useResize = (node: X6Node) => {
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
