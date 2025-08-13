export const createXPort = (id: string, group: 'input' | 'output', data: X6Port['data']): X6Port => ({
  id,
  group,
  attrs: { text: { text: id } },
  position: {},
  data,
})
