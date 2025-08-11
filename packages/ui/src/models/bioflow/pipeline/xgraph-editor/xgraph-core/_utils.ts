import { createXPort, VIRTUAL_IN_PORT, VIRTUAL_OUT_PORT } from './custom-nodes'

export const createPortsFromModule = (module: BModule) => {
  const ports: XPortMetadata[] = module.params
    .filter(param => param.is_input)
    .map(param => createXPort(param.name, 'input', { required: param.required }))
  module.outputs.forEach(output => ports.push(createXPort(output.name, 'output', {})))
  ports.unshift(VIRTUAL_IN_PORT)
  ports.unshift(VIRTUAL_OUT_PORT)
  return ports
}

export const generateUniqueID = (id: string, graph: XGraph) => {
  let count = 1
  let newID = id
  // 检查图中是否已存在相同名称的节点
  while (graph.getNodes().some(node => node.getData().name === newID)) {
    newID = `${id}_${count}`
    count++
  }
  return newID
}

export const validateGraph = (graph: XGraph) => {
  const nodes = graph.getNodes()
  const edges = graph.getEdges()

  const errors: { node: string; port: string }[] = []

  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i]
    if (node.id === 'START' || node.data.disabled) continue
    const inputPorts = node.getPorts().filter(v => v.group === 'input' && v.data?.required)
    for (let j = 0; j < inputPorts.length; j++) {
      const port = inputPorts[j]
      const hasInput = edges.find(edge => {
        if (edge.data?.disabled) return false
        if (edge.getTargetCellId() !== node.id || edge.getTargetPortId() !== port.id) return false
        return !edge.getSourceCell()?.data.disabled
      })
      if (!hasInput) errors.push({ node: node.data.name, port: port.id! })
    }
  }
  return { status: errors.length === 0, errors }
}
