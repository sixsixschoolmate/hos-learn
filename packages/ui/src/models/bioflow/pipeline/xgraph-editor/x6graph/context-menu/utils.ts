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
