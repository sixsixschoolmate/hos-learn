export const getUniqNodeId = (graph: X6Graph, rawId: string) => {
  let counter = 1
  let uniqId = rawId
  // 检查图中是否已存在相同名称的节点
  const exist = () => graph.getNodes().some(node => node.getData().name === uniqId)
  while (exist()) {
    uniqId = `${rawId}_${counter}`
    counter++
  }
  return uniqId
}

export const getPortsForModule = (module: BModule) => {
  const inParams = module.params.filter(param => param.is_input)
  const inPorts: X6Port[] = inParams.map(param => ({
    id: param.name,
    group: 'input',
    attrs: { text: { text: param.name } },
    position: {},
    data: { required: param.required },
  }))
  const outPorts: X6Port[] = module.outputs.map(output => ({
    id: output.name,
    group: 'output',
    attrs: { text: { text: output.name } },
    position: {},
    data: {},
  }))
  return [...inPorts, ...outPorts]
}
