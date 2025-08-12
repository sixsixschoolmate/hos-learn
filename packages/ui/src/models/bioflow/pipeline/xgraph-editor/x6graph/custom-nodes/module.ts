/** 计算成对端口中的最大长度 */
const calcMaxLength = (node: XNode) => {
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
  return { maxLen, numRows: items.length }
}

export const useResize = (node: XNode) => {
  const rootRef = useTemplateRef<HTMLElement>('root')

  const { maxLen, numRows } = calcMaxLength(node)
  const resizeNode = async () => {
    const ports = node.getPorts() || []
    ports.forEach(port => {
      node.setPortProp(port.id!, 'attrs/circle', { fill: '#fff', stroke: '#85A5FF' })
    })
    const width = maxLen * 11 * (1 - maxLen / (maxLen + 100))
    const height = numRows * 24
    node.resize(width, height)
  }
  return { rootRef, resizeNode }
}
