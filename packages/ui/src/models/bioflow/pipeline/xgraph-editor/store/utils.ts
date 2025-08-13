/** 检查步骤输入参数的用户输入设置 */
export const fixPipelineInnerReferences = (pipeline: BPipeline, moduleQd: { [id: number]: BModule }, isDepFirst = true) => {
  const paramQds = {} as { [moduleId: number]: { [paramId: number]: BModuleParam } }
  const outputQds = {} as { [moduleId: number]: { [outputId: number]: BModuleOutput } }
  pipeline.steps.forEach(step => {
    // 将 step.module 替换成引用
    step.module = moduleQd[step.module.id]
    // 为 step.params 添加对 module.params 的引用
    const qd = Object.fromEntries(step.module.params.map(p => [p.name, p]))
    step.params.forEach(param => (param.$ref = qd[param.name]))
    // 按模块缓存参数和输出的对应引用
    paramQds[step.module.id] = Object.fromEntries(step.module.params.map(p => [p.id, p]))
    outputQds[step.module.id] = Object.fromEntries(step.module.outputs.map(o => [o.id, o]))
  })

  const stepQd = Object.fromEntries(pipeline.steps.map(step => [step.id, step]))

  pipeline.steps.forEach(step => {
    const module = moduleQd[step.module.id]

    // 本步骤关联的模块的所有输入参数
    const iparams = moduleQd[step.module.id].params.filter(p => p.is_input)
    iparams.forEach(param => {
      const feed = step.feeds.find(x => x.param.id === param.id)
      if (feed) {
        feed.param = param
        feed.required = param.required
        // 参数支持多文件组输入时确保 feed.source 是数组，否则确保其为单值
        if (param.is_multi_feeds) {
          if (!Array.isArray(feed.source)) {
            feed.source = feed.source ? [feed.source] : []
          }
        } else {
          if (Array.isArray(feed.source)) {
            feed.source = feed.source.length > 0 ? feed.source[0] : ''
          } else {
            feed.source = isEmpty(feed.source) ? '' : feed.source
          }
        }
      } else {
        const source = param.is_multi_feeds ? [] : ''
        step.feeds.push({ param, required: param.required, source })
      }
    })

    // 将依赖项替换成引用
    const paramQd = Object.fromEntries(module.params.map(p => [p.id, p]))
    step.dependencies.forEach(dep => {
      dep.inkey = paramQd[dep.inkey.id!]
      dep.prev = stepQd[dep.prev.id!]
      dep.outkey = outputQds[dep.prev.module.id][dep.outkey.id!]
    })

    // 仅在输入接口没有上游依赖步骤时连接到开始节点
    // 如果某个输入端口同时存在feed和dep，则只保留dep
    if (isDepFirst) {
      const depCount = countBy(step.dependencies, d => d.inkey.id) // 计算输入参数存在的依赖项数目
      step.feeds = step.feeds.filter(feed => feed.source && depCount[feed.param.id] === undefined)
    }
  })

  return pipeline
}

// validateGraph
/** 检查图中所有节点的必需输入端口是否都已连接 */
export const checkRequiredInputPorts = (graph: XGraph) => {
  const nodes = graph.getNodes()
  const edges = graph.getEdges()

  const errors: { node: XNode; data: XNodeData; port: XPortMetadata }[] = []

  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i]
    const nodeData = node.data as XNodeData
    // 跳过对于起始节点和禁用节点的检查
    if (nodeData.isStartNode || nodeData.disabled) continue

    const requiredInputPorts = node.getPorts().filter(v => v.group === 'input' && v.data?.required)
    for (let j = 0; j < requiredInputPorts.length; j++) {
      const port = requiredInputPorts[j] as XPortMetadata
      // 尝试找到连接到该必须输入端口的有效边
      const existValidInputEdge = edges.find(edge => {
        const edgeData = edge.data as XEdgeData
        // 被禁用的边视为无效边
        if (edgeData?.disabled) return false
        // 目标边的到达节点和端口必须匹配
        if (edge.getTargetCellId() !== node.id || edge.getTargetPortId() !== port.id) return false
        // 目标边的起始节点不能被禁用
        const srcNodeData = edge.getSourceCell()?.data as XNodeData
        return !srcNodeData?.disabled
      })
      if (!existValidInputEdge) {
        errors.push({ node, data: nodeData, port })
      }
    }
  }
  return { ready: errors.length === 0, errors }
}

/** 计算图中节点的唯一ID */
export const getUniqNodeId = (graph: XGraph, rawId: string) => {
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
  const inPorts: XPortMetadata[] = inParams.map(param => ({
    id: param.name,
    group: 'input',
    attrs: { text: { text: param.name } },
    position: {},
    data: { required: param.required },
  }))
  const outPorts: XPortMetadata[] = module.outputs.map(output => ({
    id: output.name,
    group: 'output',
    attrs: { text: { text: output.name } },
    position: {},
    data: {},
  }))
  return [...inPorts, ...outPorts]
}
