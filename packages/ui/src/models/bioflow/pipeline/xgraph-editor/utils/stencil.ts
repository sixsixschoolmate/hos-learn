/** 计算拖拽库的选项数据 */
export const getStencilData = (modules: BModule[]) => {
  const ALL_NAME = '所有'
  const data: { [group: string]: XNodeMetadata[] } = { [ALL_NAME]: [] }
  modules.forEach(module => {
    const xnode: XNodeMetadata = {
      id: module.name,
      shape: 'module-node',
      ports: [],
      data: {
        name: module.name,
        isStencil: true,
        module,
        children: [],
      },
    }
    if (module.tags.length === 0) {
      data[ALL_NAME].push(xnode)
    }
    // 每个标签创建一个分组
    module.tags.forEach(tag => {
      if (data[tag.label] === undefined) {
        data[tag.label] = []
      }
      data[tag.label].push(xnode)
    })
  })
  return data
}
