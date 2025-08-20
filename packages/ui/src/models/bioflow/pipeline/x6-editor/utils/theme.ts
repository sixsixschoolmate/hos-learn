const STENCIL_WIDTH = 220 // 拖拽库面板的宽度
const STENCIL_DIFF = 65 // 拖拽库内部节点宽度需要减掉的经验值

export const theme = {
  edge: {
    default: { stroke: 'gray', strokeWidth: 1 },
    disabled: { stroke: 'red', strokeWidth: 1 },
    clicked_active: { stroke: 'black', strokeWidth: 3 },
    clicked_weak: { stroke: 'lightgray', strokeWidth: 1 },
  },
  stencil: {
    width: STENCIL_WIDTH,
    column: { width: STENCIL_WIDTH - STENCIL_DIFF },
    row: { height: 40 },
    rect: { width: STENCIL_WIDTH - STENCIL_DIFF, height: 35 },
    text: { fontSize: 12, truncatedLength: 24 },
  },
}

type T1 = {
  showResourcesSetting: boolean
  nodeContextMenu: string[]
  edgeContextMenu: string[]
}

export const SETTINGS: Record<string, T1> = {
  running: {
    showResourcesSetting: true,
    nodeContextMenu: ['disable', 'multiDisable', 'remove'],
    edgeContextMenu: ['disable', 'adapter', 'remove'],
  },
}
