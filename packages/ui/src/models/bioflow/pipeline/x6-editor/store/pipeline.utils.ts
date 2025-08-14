import { DagreLayout } from '@antv/layout'
import { Graph as GraphLib } from '@antv/graphlib'
import { theme } from '../utils/theme'
import { uuidv4 } from '@bios/utils/exjs'

/** START 节点的 ID */
const START_NODE_ID = 'START'

const layout = async (payload: { nodes: X6NodeMeta[]; edges: X6EdgeMeta[] }) => {
  const START: X6NodeMeta = {
    id: START_NODE_ID,
    shape: 'start-node',
    data: {
      name: '开始',
      isStartNode: true,
      step: { uuid: uuidv4(), name: START_NODE_ID } as X6Step,
    },
    ports: [],
    zIndex: 10,
  }
  const nodes: X6NodeMeta[] = payload.nodes.map(md => ({
    id: md.id,
    shape: md.shape,
    data: md.data,
    ports: md.ports,
    zIndex: 5,
  }))
  nodes.unshift(START)

  const edges: X6EdgeMeta[] = payload.edges.map(({ data }) => {
    if (data.isFromStartNode) {
      const outPort = START.ports.find(p => p.id === data.sourceOutput.name)
      if (!outPort) {
        START.ports.push({
          id: data.sourceOutput.name,
          group: 'output',
          attrs: { text: { text: data.sourceOutput.name } },
          position: {},
          data: {},
        })
      }
    }

    return {
      source: { cell: data.sourceNodeId, port: data.sourceOutput.name },
      target: { cell: data.targetNodeId, port: data.targetParam.name },
      attrs: { line: { stroke: data.disabled ? theme.edge.disabled : theme.edge.default } },
      zIndex: -1,
      data,
    }
  })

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
const convertPipelineToGraphData = (steps: X6Step[], moduleQdict: Record<string, BModule>, sampleNames: string[] = []) => {
  const nodes: X6NodeMeta[] = [] // 不包含 START 节点
  const edges: X6EdgeMeta[] = [] // 包含 START 节点出发的边
  const nodeQdict: { [id: string]: X6NodeMeta } = {}
  const stepQdict = Object.fromEntries(steps.map(x => [x.id, x]))

  const createNode = (nodeId: string, step: X6Step, module: BModule, ports: X6Port[]) => {
    const node: X6NodeMeta = {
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
    const module = moduleQdict[step.module.id]
    const disableSample = sampleNames.length === 0 || step.is_merge

    // * 计算节点的输入输出端口
    const ports: X6Port[] = []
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
                  prev: { name: START_NODE_ID } as X6Step,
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
export const getSourceDataFromPipeline = async (steps: BPipelineStep[], moduleQd: Record<string, BModule>, samples: string[] = []) => {
  const { nodes, edges } = convertPipelineToGraphData(steps, moduleQd, samples)
  return await layout({ nodes, edges })
}

export const fixPipelineSteps = (steps: X6Step[], moduleQd: { [id: number]: BModule }, isDepFirst = true) => {
  const paramQds = {} as { [moduleId: number]: { [paramId: number]: BModuleParam } }
  const outputQds = {} as { [moduleId: number]: { [outputId: number]: BModuleOutput } }
  steps.forEach(step => {
    // 将 step.module 替换成引用
    step.module = moduleQd[step.module.id]
    // 为 step.params 添加对 module.params 的引用
    const qd = Object.fromEntries(step.module.params.map(p => [p.name, p]))
    step.params.forEach(param => (param.$ref = qd[param.name]))
    // 按模块缓存参数和输出的对应引用
    paramQds[step.module.id] = Object.fromEntries(step.module.params.map(p => [p.id, p]))
    outputQds[step.module.id] = Object.fromEntries(step.module.outputs.map(o => [o.id, o]))
  })

  const stepQd = Object.fromEntries(steps.map(step => [step.id, step]))

  steps.forEach(step => {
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

  return steps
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
