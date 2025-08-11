import { theme } from './theme'

/** 同时修改边和标签的颜色 */
const setColor = (edge: XEdge, fill?: string) => {
  const color = fill ?? theme.edge.default
  edge.setAttrs({ line: { stroke: color } })
}

export default { setColor }
