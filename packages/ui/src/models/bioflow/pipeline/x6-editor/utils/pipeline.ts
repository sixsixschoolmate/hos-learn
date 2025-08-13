import { layout, START_NODE_ID } from './graphx'

/** 连接步骤名称和样本名称形成子任务名称 */
const join = (stepName: string, sampleName: string | null) => (sampleName ? `${stepName}_${sampleName}` : stepName)

/** 从流程步骤列表中拆解出绘图需要的节点和边 */
export const convertPipelineToGraphData = (steps: BPipelineStep[], moduleQdict: Record<string, BModule>, sampleNames: string[] = []) => {
  const nodes: XNodeMetadata[] = [] // 不包含 START 节点
  const edges: XEdgeMetadata[] = [] // 包含 START 节点出发的边
  const nodeQdict: { [id: string]: XNodeMetadata } = {}
  const stepQdict = Object.fromEntries(steps.map(x => [x.id, x]))

  const createNode = (nodeId: string, step: BPipelineStep, module: BModule, ports: XPortMetadata[]) => {
    const node: XNodeMetadata = {
      id: nodeId,
      name: nodeId,
      shape: 'module-node', // TODO 是否可以移除此属性？
      ports,
      data: { name: nodeId, module, step, children: [] },
    }
    nodes.push(node)
    nodeQdict[nodeId] = node
  }

  const createTaskEdge = (dep: BPipelineStepDependency, fromNodeId: string, toNodeId: string) => {
    const fromNode = nodeQdict[fromNodeId]
    if (fromNode.data.children === undefined) fromNode.data.children = []
    fromNode.data.children.push(toNodeId)
    const edge: XEdgeMetadata = {
      data: {
        dependency: dep,
        sourceNodeId: fromNodeId,
        targetNodeId: toNodeId,
        sourceOutput: dep.outkey,
        targetParam: dep.inkey,
      },
    }
    edges.push(edge)
  }

  // 遍历步骤和样本列表，生成节点
  for (const step of steps) {
    const module = moduleQdict[step.module.id]
    const disableSample = sampleNames.length === 0 || step.is_merge

    // * 计算节点的输入输出端口
    const ports: XPortMetadata[] = []
    const iparams = module.params.filter(p => p.is_input)
    iparams.forEach(d =>
      ports.push({
        id: d.name,
        // label: d.name,
        group: 'input',
        attrs: { text: { text: d.name } },
        position: {},
        data: { required: d.required, param: d },
      })
    )
    module.outputs.forEach(d =>
      ports.push({
        id: d.name,
        // label: d.name,
        group: 'output',
        attrs: { text: { text: d.name } },
        position: {},
        data: { output: d },
      })
    )

    // * 基于样本名称列表创建或者复制节点
    if (disableSample) createNode(step.name, step, module, ports)
    else sampleNames.forEach(s => createNode(join(step.name, s), step, module, ports))
  }

  // 重新循环是为了保证生成边时所有节点均已存在
  for (const step of steps) {
    const samples = sampleNames.length === 0 || step.is_merge ? [null] : sampleNames
    // * 添加【开始节点】到【开始步骤】的边
    step.feeds.forEach(feed => {
      ;(Array.isArray(feed.source) ? feed.source : [feed.source])
        .filter(v => v !== '')
        .forEach(source => {
          samples.forEach(sample => {
            edges.push({
              data: {
                sourceNodeId: START_NODE_ID,
                targetNodeId: join(step.name, sample),
                isFromStartNode: true,
                sourceOutput: { name: source },
                targetParam: feed.param,
                dependency: {
                  prev: { name: START_NODE_ID } as BPipelineStep,
                  outkey: { name: source } as BModuleOutput,
                  inkey: feed.param,
                  adapter_type: 1,
                  adapter_code: '',
                },
              },
            })
          })
        })
    })

    // * 添加步骤间的依赖边
    step.dependencies.forEach(dep => {
      const prevStep = stepQdict[dep.prev.id!]
      if (sampleNames.length === 0 || (prevStep.is_merge && step.is_merge)) {
        // 无样本或者 M->M 边
        createTaskEdge(dep, prevStep.name, step.name)
      } else if (!step.is_merge && !prevStep.is_merge) {
        // 有样本且 R->R 边
        sampleNames.forEach(x => createTaskEdge(dep, join(prevStep.name, x), join(step.name, x)))
      } else if (!step.is_merge) {
        // 有样本且 M->R 边
        sampleNames.forEach(x => createTaskEdge(dep, prevStep.name, join(step.name, x)))
      } else {
        // 有样本且 R->M 边
        sampleNames.forEach(sample => createTaskEdge(dep, join(prevStep.name, sample), step.name))
      }
    })
  }

  return { nodes, edges }
}

/** 从流程对象构建 `graph.fromJSON()` 需要的 nodes 和 edges 数据 */
export const getSourceDataFromPipeline = async (pipeline: BPipeline, moduleQd: Record<string, BModule>, samples: string[] = []) => {
  const { nodes, edges } = convertPipelineToGraphData(pipeline.steps, moduleQd, samples)
  return await layout({ nodes, edges })
}
