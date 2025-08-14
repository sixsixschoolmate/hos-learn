export const createStartPortMeta = (name: string) => {
  return {
    id: name,
    group: 'output',
    attrs: { text: { text: name } },
    position: {},
    data: { output: { name } },
  }
}
