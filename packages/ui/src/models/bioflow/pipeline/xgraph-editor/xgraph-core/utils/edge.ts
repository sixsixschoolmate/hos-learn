import { theme } from './theme'

const getLabel = (fill?: string) => ({
  position: 0.5,
  markup: [{ tagName: 'circle', selector: 'dot' }],
  attrs: { dot: { r: 4, fill: fill ?? theme.edge.default, cursor: 'pointer' } },
})

const setLabel = (edge: XEdge, fill?: string) => {
  const color = fill ?? theme.edge.default
  edge.setLabels([getLabel(color)])
}

/** 同时修改边和标签的颜色 */
const setColor = (edge: XEdge, fill?: string) => {
  const color = fill ?? theme.edge.default
  edge.setAttrs({ line: { stroke: color } })
  edge.setLabels([getLabel(color)])
}

export default { getLabel, setLabel, setColor }
