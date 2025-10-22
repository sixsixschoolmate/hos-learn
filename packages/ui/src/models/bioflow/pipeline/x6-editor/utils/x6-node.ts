export const START_NODE_ID = 'START'

let cachedStartStep: X6Step | null = null

export const getStartStep = (): X6Step => {
  if (cachedStartStep) return cachedStartStep
  cachedStartStep = {
    // 下面这些是开始节点需要用到的字段
    _is_start: true,
    uuid: 'e6cbfc02-139d-469e-b9b6-99258148b9f1',
    name: START_NODE_ID,
    feeds: [],
    dependencies: [],
    params: [],
    module: {
      id: 0,
      uuid: 'c3b7425b-cb47-47c1-ac46-004753086167',
      params: [] as BModuleParam[],
      outputs: [] as BModuleOutput[],
    } as BModule,
    // 下面这些是为了满足类型要求加上的字段
    description: '',
    is_merge: false,
    resources: {} as BStepResources,
    running_mode: 'DEFAULT',
    running_docker_container: null,
    running_docker_custom_image: null,
    x6data: null,
    templates: [],
  }
  return cachedStartStep
}

/** 构造生成 Node 实例需要的数据对象 */
export const makeNodeMetadata = (nodeId: string, step: X6Step): X6NodeMeta => {
  // * 计算节点的输入输出端口
  const ports: X6Port[] = []
  const params = step.module.params.filter(p => p.is_input)
  params.forEach(d =>
    ports.push({
      id: d.name,
      group: 'input',
      attrs: { text: { text: d.name } },
      position: {},
      data: { required: d.required, param: d },
    })
  )
  step.module.outputs.forEach(output =>
    ports.push({
      id: output.name,
      group: 'output',
      attrs: { text: { text: output.name } },
      position: {},
      data: { output },
    })
  )

  if (step._is_start) {
    const startStep = getStartStep()
    return {
      id: startStep.name,
      name: startStep.name,
      shape: 'start-node',
      zIndex: 10,
      // 这里添加了一个看不见的虚拟节点占位
      ports: [{ id: 'IN', group: 'input' } as X6Port, ...ports],
      data: {
        name: startStep.name,
        step: startStep,
        module: startStep.module,
        children: [],
      },
    }
  } else {
    return {
      id: nodeId,
      name: nodeId,
      shape: 'module-node',
      ports,
      data: { name: nodeId, module: step.module, step, children: [] },
      // 这里设置了也会被布局算法重写
      // position: step.x6data.position ?? undefined,
    }
  }
}

/** 为 START 节点新建一个输出端口对象 */
export const createStartPortMeta = (name: string) => {
  return {
    id: name,
    group: 'output',
    attrs: { text: { text: name } },
    position: {},
    data: { output: { name } },
  }
}

/** 为节点分配唯一的 ID */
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

/** 计算模块的输入、输出端口 */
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

/** 估算节点端口区盒子的尺寸 */
export const reCalcPortRegionSize = (node: X6Node) => {
  const inPortIds: string[] = []
  const outPortIds: string[] = []
  for (const port of node.ports.items) {
    if (port.group === 'input') inPortIds.push(port.id!)
    else if (port.group === 'output') outPortIds.push(port.id!)
  }

  const items: [string, string][] = []
  inPortIds.forEach((inPortId, index) => {
    const outPortId = outPortIds[index] || ''
    items.push([inPortId, outPortId])
  })
  if (outPortIds.length > inPortIds.length) {
    outPortIds.slice(inPortIds.length).forEach(outPortId => items.push(['', outPortId]))
  }

  const maxLen = Math.max(...inPortIds.map(id => id.length)) + Math.max(...outPortIds.map(id => id.length))
  const width = Math.max(maxLen * 11 * (1 - maxLen / (maxLen + 100)), 150)
  const height = items.length * 24
  return { width, height }
}

/** 向目标节点的 children 中添加一个子节点 */
export const addChildToNode = (target: X6Node | X6NodeMeta, child: X6Node | X6NodeMeta | string) => {
  const data = target.data as X6NodeData
  const childId = typeof child === 'string' ? child : child.id
  if (!data.children) data.children = []
  if (!data.children.includes(childId)) data.children.push(childId)
}
