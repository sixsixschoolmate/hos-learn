import { DagreLayout } from '@antv/layout'
import { Graph as GraphLib } from '@antv/graphlib'
import { theme } from '../utils/theme'
import { uuidv4 } from '@bios/utils/exjs'

/** START 节点的 ID */
const START_NODE_ID = 'START'

const START_STEP = {
  _is_start: true,
  id: 0,
  uuid: uuidv4(),
  name: START_NODE_ID,
  feeds: [] as BPipelineStepFeed[],
  dependencies: [] as BPipelineStepDependency[],
  params: [] as BPipelineStepParamItem[],
  module: {
    id: 0,
    uuid: uuidv4(),
    params: [] as BModuleParam[],
    outputs: [] as BModuleOutput[],
  } as BModule,
} as X6Step

const getNodeMeta = (nodeId: string, step: X6Step, module: BModule, ports: X6Port[]): X6NodeMeta => {
  return step._is_start
    ? {
        id: START_NODE_ID,
        name: START_NODE_ID,
        shape: 'start-node',
        zIndex: 10,
        // 这里添加了一个看不见的虚拟节点占位
        ports: [{ id: 'IN', group: 'input' } as X6Port, ...ports],
        data: {
          name: START_NODE_ID,
          step: START_STEP,
          module: START_STEP.module,
          children: [],
        },
      }
    : {
        id: nodeId,
        name: nodeId,
        shape: 'module-node',
        ports,
        data: { name: nodeId, module, step, children: [] },
      }
}

const toList = (v: string | string[]) => (typeof v === 'string' ? [v] : v)

export const fixPipelineSteps = (steps: X6Step[], modules: BModule[], isDepFirst = true) => {
  const moduleQd = Object.fromEntries(modules.map(m => [m.id, m]))

  // 给定的步骤列表若包含 START 步骤，则说明是本地缓存的数据！
  const _result = steps.find(d => d._is_start)
  const useLocalData = !!_result
  if (useLocalData) moduleQd[_result.module.id] = _result.module
  const StartStep = _result ?? START_STEP

  // 1. 将 step.module 和 step.params 替换成引用;
  // 2. 计算各个模块的 param 和 output 的引用;
  // const paramQds = {} as { [moduleId: number]: { [name: string]: BModuleParam } }
  const outputQds = {} as { [moduleId: number]: { [name: string]: BModuleOutput } }
  steps.forEach(step => {
    // 将 step.module 替换成引用
    step.module = moduleQd[step.module.id]
    // 为 step.params 添加对 module.params 的引用
    const qd = Object.fromEntries(step.module.params.map(p => [p.name, p]))
    step.params.forEach(param => (param.$ref = qd[param.name]))
    // 按模块缓存参数和输出的对应引用
    // paramQds[step.module.id] = Object.fromEntries(step.module.params.map(p => [p.name, p]))
    outputQds[step.module.id] = Object.fromEntries(step.module.outputs.map(o => [o.name, o]))
  })

  const stepQd = Object.fromEntries(steps.map(step => [step.name, step]))

  steps.forEach(step => {
    const module = moduleQd[step.module.id]

    // 规范 step.feeds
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
    const paramQd = Object.fromEntries(module.params.map(p => [p.name, p]))
    step.dependencies.forEach(dep => {
      dep.inkey = paramQd[dep.inkey.name]
      dep.prev = stepQd[dep.prev.name]
      dep.outkey = outputQds[dep.prev.module.id][dep.outkey.name]
    })

    // 非缓存数据时需要单独设置开始节点
    if (!useLocalData) {
      // 各个输入参数存在多少非用户输入的依赖项
      const depCount = countBy(step.dependencies, d => d.inkey.name)
      // 处理用户节点和开始步骤节点之间的依赖项
      step.feeds.forEach(feed => {
        if (isEmpty(feed.source)) return
        // 什么时候将feed项添加到开始节点的outputs和步骤的dependencies中？
        if (!isDepFirst || (isDepFirst && depCount[feed.param.name] === undefined)) {
          toList(feed.source).forEach(v => {
            const res = StartStep.module.outputs.find(o => o.name === v)
            if (!res) StartStep.module.outputs.push({ name: v } as BModuleOutput)
          })
          step.dependencies.push({
            prev: StartStep,
            outkey: { name: feed.source } as BModuleOutput,
            inkey: feed.param,
            adapter_type: 1,
            adapter_code: '',
          } as BPipelineStepDependency)
        }
      })
    }
  })

  return useLocalData ? steps : [StartStep, ...steps]
}

const layoutCells = async (payload: { nodes: X6NodeMeta[]; edges: X6EdgeMeta[] }) => {
  const nodes: X6NodeMeta[] = payload.nodes.map(md => ({ ...md, zIndex: 5 }))
  const edges: X6EdgeMeta[] = payload.edges.map(({ data }) => ({
    source: { cell: data.sourceNodeId, port: data.sourceOutput.name },
    target: { cell: data.targetNodeId, port: data.targetParam.name },
    attrs: { line: { stroke: data.disabled ? theme.edge.disabled : theme.edge.default } },
    zIndex: -1,
    data,
  }))
  const graphlib = new GraphLib({
    nodes: nodes.map((n, i) => ({ id: n.id, data: { index: i, ...n.data } })),
    edges: edges.map((e, i) => ({ id: i.toString(), data: {}, source: e.source!.cell, target: e.target!.cell })),
  })
  const layout = new DagreLayout({ rankdir: 'LR', nodesep: 80, ranksep: 220 } as any)
  const position = await layout.execute(graphlib as any)
  position.nodes.forEach(n => (nodes[n.data.index].position = { x: n.data.x, y: n.data.y }))
  return { nodes, edges }
}

/** 连接步骤名称和样本名称形成子任务名称 */
const join = (stepName: string, sampleName: string | null) => (sampleName ? `${stepName}_${sampleName}` : stepName)

/** 从流程步骤列表中拆解出绘图需要的节点和边 */
const convertPipelineToGraphData = (steps: X6Step[], sampleNames: string[] = []) => {
  const nodes: X6NodeMeta[] = []
  const edges: X6EdgeMeta[] = []
  const nodeQdict: { [id: string]: X6NodeMeta } = {}
  const stepQdict = Object.fromEntries(steps.map(x => [x.id, x]))

  const createNode = (nodeId: string, step: X6Step, module: BModule, ports: X6Port[]) => {
    const node = getNodeMeta(nodeId, step, module, ports)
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
export const getSourceDataFromPipeline = async (steps: BPipelineStep[], samples: string[] = []) => {
  const { nodes, edges } = convertPipelineToGraphData(steps, samples)
  return await layoutCells({ nodes, edges })
}

export const getStencilData = (modules: BModule[]) => {
  const ALL_NAME = '所有'
  const data: { [group: string]: X6NodeMeta[] } = { [ALL_NAME]: [] }
  modules.forEach(module => {
    const xnode: X6NodeMeta = {
      id: module.name,
      shape: 'module-node',
      ports: [],
      data: {
        name: module.name,
        module,
        children: [],
      },
    }
    if (module.tags.length === 0) {
      data[ALL_NAME].push(xnode)
    }
    // 每个标签创建一个分组
    module.tags.forEach(tag => {
      if (data[tag.label] === undefined) {
        data[tag.label] = []
      }
      data[tag.label].push(xnode)
    })
  })
  return data
}
