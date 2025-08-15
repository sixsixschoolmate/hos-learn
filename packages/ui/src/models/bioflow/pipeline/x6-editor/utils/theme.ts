export const theme = {
  edge: {
    default: 'gray',
    disabled: 'red',
    /** 点击某个边时，这个边变为激活状态，其余边变为“虚弱”状态 */
    clicked: { active: 'yellowgreen', weak: 'lightgray' },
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
