import { makeNodeMetadata, getStartStep } from './x6-node'
import { layoutNodesAndEdges } from './x6-graph'

/** 连接步骤名称和样本名称形成子任务名称 */
export const join = (stepName: string, sampleName: string | null) => (sampleName ? `${stepName}_${sampleName}` : stepName)

export const getGraphSteps = (steps: BPipelineStep[], modules?: BModule[]) => {
  // 子任务图不需要提供模块列表
  const enableModuleData = modules !== undefined

  // 此时必定不包含 StartModule, 无modules时从步骤中读取模块对象
  const moduleQd = enableModuleData
    ? Object.fromEntries(modules!.map(m => [m.id, m]))
    : Object.fromEntries(steps.map(step => [step.module.id, step.module]))

  // steps 可能是直接请求的数据，也可能是本地缓存的数据
  const stepQd = Object.fromEntries(steps.map(step => [step.name, step])) // 此时可能包含 StartStep
  let StartStep = steps.find(d => d._is_start) // 给定的步骤列表若包含 START 步骤，则说明是本地缓存的数据！

  if (StartStep === undefined) {
    StartStep = getStartStep()
    stepQd[StartStep.name] = StartStep // 此时必定包含 StartStep
    // 处理用户节点和开始步骤节点之间的依赖项
    steps.forEach(step => {
      step.feeds.forEach(feed => {
        if (isEmpty(feed.source)) return
        // 开始节点是否已经存在相应的输出端口？
        const res = StartStep!.module.outputs.find(o => o.name === feed.source)
        // 不存在时为开始节点创建输出端口
        if (!res) StartStep!.module.outputs.push({ name: feed.source } as BModuleOutput)
        // 将依赖项添加到步骤的 dependencies 中
        const index = step.dependencies.findIndex(
          d => d.prev.name === StartStep!.name && d.outkey.name === feed.source && d.inkey.name === feed.param.name
        )
        if (index === -1) {
          step.dependencies.push({
            prev: StartStep,
            outkey: { name: feed.source } as BModuleOutput,
            inkey: feed.param,
            adapter_type: 1,
            adapter_code: '',
          } as BPipelineStepDependency)
        }
      })
    })
  }
  moduleQd[StartStep.module.id] = StartStep.module // 此时必定包含 StartModule

  // 1. 将 step.module 和 step.params 替换成引用;
  // 2. 计算各个模块的 param 和 output 的引用;
  const outputQds = {} as { [moduleId: number]: { [name: string]: BModuleOutput } }
  Object.values(stepQd).forEach(step => {
    step.module = moduleQd[step.module.id]
    outputQds[step.module.id] = Object.fromEntries(step.module.outputs.map(o => [o.name, o]))
  })

  // 将依赖项替换成引用
  // dep: {prev:{name},outkey:{name},inkey:{name}}
  steps.forEach(step => {
    const module = moduleQd[step.module.id]
    const paramQd = Object.fromEntries(module.params.map(p => [p.name, p]))
    step.dependencies.forEach(dep => {
      dep.inkey = paramQd[dep.inkey.name]
      dep.prev = stepQd[dep.prev.name]
      if (dep.prev === undefined) {
        console.log('Step Query Dict: ', stepQd)
        console.log('Current Step: ', step)
        console.log('Current Dependency: ', dep)
        throw new Error(`步骤 ${step.name} 的依赖项 ${dep.prev} 未找到，请检查步骤名称是否正确`)
      }
      dep.outkey = outputQds[dep.prev.module.id][dep.outkey.name]
    })
  })

  return Object.values(stepQd)
}

/** 从流程步骤列表中拆解出绘图需要的节点和边 */
const convertGraphStepsToGraphElements = (steps: X6Step[], sampleNames: string[] = []) => {
  const nodes: X6NodeMeta[] = []
  const edges: X6EdgeMeta[] = []
  const nodeQdict: { [id: string]: X6NodeMeta } = {}
  const stepQdict = Object.fromEntries(steps.map(x => [x.name, x]))

  const createNode = (nodeId: string, step: X6Step, module: BModule, ports: X6Port[]) => {
    const node = makeNodeMetadata(nodeId, step, module, ports)
    nodes.push(node)
    nodeQdict[nodeId] = node
  }

  const createTaskEdge = (dep: BPipelineStepDependency, fromNodeId: string, toNodeId: string) => {
    const fromNode = nodeQdict[fromNodeId]
    if (fromNode.data.children === undefined) fromNode.data.children = []
    fromNode.data.children.push(toNodeId)
    const edge: X6EdgeMeta = {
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
    const module = step.module
    const disableSample = sampleNames.length === 0 || step.is_merge

    // * 计算节点的输入输出端口
    const ports: X6Port[] = []
    const iparams = module.params.filter(p => p.is_input)
    iparams.forEach(d =>
      ports.push({
        id: d.name,
        group: 'input',
        attrs: { text: { text: d.name } },
        position: {},
        data: { required: d.required, param: d },
      })
    )
    module.outputs.forEach(output =>
      ports.push({
        id: output.name,
        group: 'output',
        attrs: { text: { text: output.name } },
        position: {},
        data: { output },
      })
    )

    // * 基于样本名称列表创建或者复制节点
    if (disableSample) createNode(step.name, step, module, ports)
    else sampleNames.forEach(s => createNode(join(step.name, s), step, module, ports))
  }

  for (const step of steps) {
    // * 添加步骤间的依赖边
    step.dependencies.forEach(dep => {
      const prevStep = stepQdict[dep.prev.name!]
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
export const getGraphElementsFromSteps = async (steps: X6Step[], samples: string[] = []) => {
  const { nodes, edges } = convertGraphStepsToGraphElements(steps, samples)
  return await layoutNodesAndEdges({ nodes, edges })
}
