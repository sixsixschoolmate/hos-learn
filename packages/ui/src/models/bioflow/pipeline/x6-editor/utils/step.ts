import { filterComputingResouce } from '../../../server/scheduler/utils'
import { makeNodeMetadata, getStartStep, addChildToNode } from './x6-node'
import { layoutNodesAndEdges } from './x6-graph'

/** 连接步骤名称和样本名称形成子任务名称 */
export const join = (stepName: string, sampleName: string | null) => (sampleName ? `${stepName}_${sampleName}` : stepName)

/** 将后端流程步骤列表转换为前端 X6Graph 的节点列表 */
export const getGraphSteps = (pipeline: X6Pipeline, modules?: BModule[]) => {
  // 子任务图不需要提供模块列表
  const enableModuleData = modules !== undefined
  const { steps, x6data } = pipeline

  // steps 为空时需要单独添加一个开始步骤，并设置一个供显示的端点
  if (steps.length === 0) {
    const StartStep = getStartStep()
    StartStep.module.outputs = [{ name: 'user_input' } as BModuleOutput]
    return [StartStep]
  }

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
      const depends = [...step.dependencies]
      step.feeds.forEach(feed => {
        if (isEmpty(feed.source)) return
        // 开始节点是否已经存在相应的输出端口？
        const res = StartStep!.module.outputs.find(o => o.name === feed.source)
        // 不存在时为开始节点创建输出端口
        if (!res) StartStep!.module.outputs.push({ name: feed.source } as BModuleOutput)
        // 将依赖项添加到步骤的 dependencies 中
        const index = depends.findIndex(d => d.prev.name === StartStep!.name && d.outkey.name === feed.source && d.inkey.name === feed.param.name)
        if (index === -1) {
          depends.push({
            prev: StartStep,
            outkey: { name: feed.source } as BModuleOutput,
            inkey: feed.param,
            adapter_type: 1,
            adapter_code: '',
          } as BStepDependItem)
        }
      })
      step.dependencies = depends
    })
    // 如果 pipeline.x6data 提供了开始节点的端口列表，直接使用它
    if (x6data?.startstep.module.outputs) {
      StartStep.module.outputs = x6data.startstep.module.outputs
    }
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
        console.info('Step Query Dict: ', stepQd)
        console.info('Current Step: ', step)
        console.info('Current Dependency: ', dep)
        throw new Error(`步骤 ${step.name} 的依赖项 ${dep.prev} 未找到，请检查步骤名称是否正确`)
      }
      dep.outkey = outputQds[dep.prev.module.id][dep.outkey.name]
    })
  })

  return Object.values(stepQd)
}

/** 从流程步骤列表中拆解出绘图需要的节点和边 */
const convertGraphStepsToGraphElements = (steps: X6Step[]) => {
  const nodes: X6NodeMeta[] = []
  const edges: X6EdgeMeta[] = []
  const nodeQdict: { [id: string]: X6NodeMeta } = {}
  const stepQdict = Object.fromEntries(steps.map(x => [x.name, x]))

  const addStepNode = (id: string, step: X6Step) => {
    const node = makeNodeMetadata(id, step)
    nodes.push(node)
    nodeQdict[id] = node
  }

  const createTaskEdge = (dep: BStepDependItem, fromNodeId: string, toNodeId: string) => {
    const fromNode = nodeQdict[fromNodeId]
    addChildToNode(fromNode, toNodeId)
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

  // 生成节点数据
  steps.forEach(step => addStepNode(step.name, step))

  // 生成边数据
  steps.forEach(step => {
    step.dependencies.forEach(dep => {
      const prevStep = stepQdict[dep.prev.name!]
      createTaskEdge(dep, prevStep.name, step.name)
    })
  })

  return { nodes, edges }
}

/** 从流程对象构建 `graph.fromJSON()` 需要的 nodes 和 edges 数据 */
export const getGraphElementsFromSteps = async (steps: X6Step[]) => {
  const cells = convertGraphStepsToGraphElements(steps)
  // 这里调用了布局算法
  const { nodes, edges } = await layoutNodesAndEdges(cells)
  // #BOOKMARK pipeline.step.x6data: restore to x6 graph
  const x6dataDict = Object.fromEntries(steps.map(step => [step.name, step.x6data]))
  nodes.forEach(node => {
    if (x6dataDict[node.id]) {
      const { position, inports, outports } = x6dataDict[node.id]!
      node.position = position ?? undefined
      const portDict = Object.fromEntries(node.ports.map(d => [d.id, d]))
      const inPorts = inports ?? node.ports.filter(d => d.group === 'input').map(d => d.id)
      const outPorts = outports ?? node.ports.filter(d => d.group === 'output').map(d => d.id)
      node.ports = [...inPorts.map(v => portDict[v]), ...outPorts.map(v => portDict[v])]
    }
  })
  return { nodes, edges }
}

export const pruneRelationData = <T>(relation: T): T => {
  return pick(relation, ['id', 'name', 'uuid']) as T
}

export const pruneStep = (step: BStepUpload) => {
  step.module = pruneRelationData(step.module)
  step.dependencies = step.dependencies.map(dep => ({
    ...dep,
    prev: pruneRelationData(dep.prev),
    inkey: pruneRelationData(dep.inkey),
    outkey: pruneRelationData(dep.outkey),
  }))
  step.resources = filterComputingResouce(step.resources, 'subtask')
}
