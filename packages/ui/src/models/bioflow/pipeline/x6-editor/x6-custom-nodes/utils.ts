export const createXPort = (id: string, group: 'input' | 'output', data: XPortMetadata['data']): XPortMetadata => ({
  id,
  group,
  attrs: { text: { text: id } },
  position: {},
  data,
})
