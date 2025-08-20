export const theme = {
  edge: {
    default: { stroke: 'gray', strokeWidth: 1 },
    disabled: { stroke: 'red', strokeWidth: 1 },
    clicked_active: { stroke: 'black', strokeWidth: 3 },
    clicked_weak: { stroke: 'lightgray', strokeWidth: 1 },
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
