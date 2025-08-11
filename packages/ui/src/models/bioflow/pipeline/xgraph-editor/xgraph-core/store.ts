import { defineStore } from 'pinia'
import { Graph as X6Graph } from '@antv/x6'
import { DagreLayout } from '@antv/layout'
import { Graph as GraphLib } from '@antv/graphlib'
import { Stencil } from '@antv/x6-plugin-stencil'
import { Selection as X6PluginSelection } from '@antv/x6-plugin-selection'
import { Snapline as X6PluginSnapline } from '@antv/x6-plugin-snapline'
import { Keyboard as X6PluginKeyboard } from '@antv/x6-plugin-keyboard'
import { Clipboard as X6PluginClipboard } from '@antv/x6-plugin-clipboard'

import { PortManager } from '@antv/x6/lib/model/port'

import { raise, uuidv4 } from '@bios/utils/exjs'
import { createPortsFromModule, generateUniqueID } from './_utils'
import { createXPort, VIRTUAL_IN_PORT, VIRTUAL_OUT_PORT } from './custom-nodes'
import { theme, edgeUtils } from './utils'

/** 检查步骤输入参数的用户输入设置 */
const checkPipelineSteps = (pipeline: BPipeline, moduleQd: { [id: number]: BModule }) => {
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
  })

  return pipeline
}

/** 计算拖拽库的选项数据 */
export const getStencilData = (modules: BModule[]) => {
  const ALL_NAME = '所有'
  const data: { [group: string]: XNodeMetadata[] } = { [ALL_NAME]: [] }
  modules.forEach(module => {
    const xnode: XNodeMetadata = {
      id: module.name,
      shape: 'module-node',
      ports: [],
      data: {
        name: module.name,
        isStencil: true,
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

/** 连接步骤名称和样本名称形成子任务名称 */
const join = (stepName: string, sampleName: string | null) => (sampleName ? `${stepName}_${sampleName}` : stepName)

/** START 节点的 ID */
const START_NODE_ID = 'START'

/** 从流程步骤列表中拆解出绘图需要的节点和边 */
export const getGraphData = (steps: BPipelineStep[], moduleQdict: Record<string, BModule>, sampleNames: string[] = []) => {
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
    const depCount = countBy(step.dependencies, d => d.inkey.id) // 计算输入参数存在的依赖项数目
    // * 添加【开始节点】到【开始步骤】的边
    step.feeds
      .filter(feed => feed.source && depCount[feed.param.id] === undefined) // 仅在输入接口没有上游依赖步骤时连接到开始节点
      .forEach(feed => {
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

const usePipeline = () => {
  const prepared = ref(false)
  const pipeline = ref<BPipeline>()
  const modules = ref<BModule[]>([])
  const moduleQueryDict = computed(() => Object.fromEntries(modules.value.map(m => [m.id, m])))
  const moduleOptions = computed(() => modules.value.map(m => ({ value: m.id, label: m.name })))

  const setup = (pipeline_: BPipeline, modules_: BModule[]) => {
    modules.value = modules_
    pipeline.value = checkPipelineSteps(pipeline_, moduleQueryDict.value)
    prepared.value = true
  }

  const createStep = (moduleId: number) => {
    const steps = pipeline.value!.steps
    const module = moduleQueryDict.value[moduleId]

    let suffixIndex = 1
    let expectedNewStepName = module.name
    while (steps.find(step => step.name === expectedNewStepName)) {
      expectedNewStepName = `${module.name}_${suffixIndex++}`
    }

    const feeds: BPipelineStepFeed[] = []
    const params: BPipelineStepParamItem[] = []
    module.params.forEach(param => {
      if (param.is_input) {
        feeds.push({ param, source: param.is_multi_feeds ? [] : '', required: param.required })
      } else {
        params.push({ name: param.name, value: param.default })
      }
    })

    const step: BPipelineStep = {
      uuid: uuidv4(),
      name: expectedNewStepName,
      description: '',
      is_merge: false,
      module: module,
      params,
      feeds,
      dependencies: [],
      computing_resource: { snakemake_threads: -1, snakemake_runtime: '', snakemake_mem_mb: -1, snakemake_disk_mb: -1 },
      running_mode: 1,
      running_docker_container: null,
      running_docker_custom_image: null,
    }
    steps.push(step)
    return step
  }

  return {
    prepared,
    pipeline: pipeline as Ref<BPipeline>,
    modules,
    moduleOptions,
    moduleQueryDict,
    setup,
    createStep,
  }
}

const useX6Graph = () => {
  const graphInstRef = shallowRef<X6Graph>()
  const nodeInstDict: Record<string, XNode> = {}
  const edgeInstDict: Record<string, XEdge> = {}

  const createGraph = (container: HTMLElement) => {
    const graph: X6Graph = new X6Graph({
      container,
      grid: true,
      width: 500,
      height: 500,
      panning: true,
      mousewheel: {
        enabled: true,
        zoomAtMousePosition: true,
        modifiers: 'ctrl',
        minScale: 0.5,
        maxScale: 3,
      },
      connecting: {
        snap: true,
        allowBlank: false,
        allowLoop: false,
        highlight: true,
        connector: { name: 'smooth', args: { direction: 'H' } },
        validateConnection({ sourceMagnet, targetMagnet }) {
          if (!sourceMagnet || sourceMagnet.getAttribute('port-group') === 'input') return false
          if (!targetMagnet || targetMagnet.getAttribute('port-group') === 'output') return false
          return true
        },
        createEdge: () => graph.createEdge({ label: edgeUtils.getLabel(), zIndex: -1 }),
      },
      highlighting: {
        magnetAdsorbed: { name: 'stroke', args: { attrs: { fill: '#5F95FF', stroke: '#5F95FF' } } },
      },
    })
    graph.use(new X6PluginSelection())
    graph.use(new X6PluginSnapline())
    graph.use(new X6PluginKeyboard())
    graph.use(new X6PluginClipboard())
    graphInstRef.value = graph
    return graph
  }

  const setupGraph = async (payload: { nodes: XNodeMetadata[]; edges: XEdgeMetadata[] }) => {
    const graph = graphInstRef.value!

    const START: XNodeMetadata = {
      id: START_NODE_ID,
      shape: 'start-node',
      data: { name: '开始', isStartNode: true, children: [] },
      ports: [VIRTUAL_OUT_PORT],
      zIndex: 10,
    }
    const nodes: XNodeMetadata[] = payload.nodes.map(md => ({
      id: md.id,
      shape: md.shape,
      data: { isStencil: false, ...md.data },
      ports: [VIRTUAL_IN_PORT, VIRTUAL_OUT_PORT, ...md.ports],
      zIndex: 5,
    }))
    nodes.unshift(START)

    const edges: XEdgeMetadata[] = payload.edges.map(({ data }) => {
      if (data.isFromStartNode) {
        const outPort = START.ports.find(p => p.id === data.sourceOutput.name)
        if (!outPort) START.ports.push(createXPort(data.sourceOutput.name, 'output', {}))
      }
      // if (data.sourceOutput === undefined) {
      //   console.log(data)
      // }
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

    graph.fromJSON({ nodes, edges })
    graph.getEdges().forEach(edge => {
      edgeUtils.setLabel(edge)
      edgeInstDict[edge.id] = edge
    })
    graph.getNodes().forEach(node => {
      nodeInstDict[node.id] = node
    })
  }

  const setupStencil = (containerId: string, data: XStencilGroupData) => {
    const graph = graphInstRef.value!
    const stencil = new Stencil({
      title: '流程图',
      target: graph,
      stencilGraphWidth: 240,
      stencilGraphHeight: 0,
      collapsable: true,
      groups: Object.keys(data).map(tag => ({ title: tag, name: tag })),
      layoutOptions: { columns: 2, columnWidth: 90, rowHeight: 60 },
      placeholder: '搜索节点',
      search: (cell, keyword) => cell.id.toLowerCase().includes(keyword.toLowerCase()),
      getDragNode: node => {
        const id = generateUniqueID(node.data.name, graph)
        const newNode = graph.createNode({ ...node.toJSON() })
        updateNodeData(newNode, { name: id, isStencil: false })
        newNode.addPorts(createPortsFromModule(node.data.module))
        return newNode
      },
    })

    document.getElementById(containerId)!.appendChild(stencil.container)
    Object.entries(data).forEach(([key, data]) => stencil.load(data, key))
  }

  const updateNodeData = (node: XNode, data: Partial<XNodeData>) => {
    const cachedNode = nodeInstDict[node.id]
    if (cachedNode) {
      Object.assign(cachedNode.data, data)
    } else {
      node.data = data
      nodeInstDict[node.id] = node
    }
  }

  const updateEdgeData = (edge: XEdge, data: Partial<XEdgeData>) => {
    const cachedEdge = edgeInstDict[edge.id]
    if (cachedEdge) {
      Object.assign(cachedEdge.data, data)
    } else {
      edge.data = data
      edgeInstDict[edge.id] = edge
    }
  }

  const setEdgeDisabled = (edge: XEdge, disabled: boolean) => {
    updateEdgeData(edge, { disabled })
    edgeUtils.setColor(edge, disabled ? theme.edge.disabled : theme.edge.default)
  }

  const setNodeDisabled = (node: XNode, disabled: boolean) => {
    const graph = graphInstRef.value!
    const nd = node.data as XNodeData

    if (disabled) {
      if (nd.disabled) return
      updateNodeData(node, { disabled: true })
      // 禁用节点时，同时禁用相关的边
      graph
        .getEdges()
        .filter(edge => {
          const { source, target } = edge as any
          return source.cell === node.id || target.cell === node.id
        })
        .forEach(edge => setEdgeDisabled(edge, true))
    } else {
      if (!nd.disabled) return
      updateNodeData(node, { disabled: false })
      graph
        .getEdges()
        .filter(edge => {
          const { source, target } = edge as any
          const srcNode = graph.getCellById(source.cell)
          const dstNode = graph.getCellById(target.cell)
          const srcNodeData = srcNode.data as XNodeData
          const dstNodeData = dstNode.data as XNodeData
          // 以当前节点为起点且终点未被禁用的边 + 以当前节点为终点且起点未被禁用的边
          return (srcNode.id === node.id && !dstNodeData.disabled) || (dstNode.id === node.id && !srcNodeData.disabled)
        })
        .forEach(edge => setEdgeDisabled(edge, false))
    }
  }

  const redraw = () => {
    const graph = graphInstRef.value!
    const cells = [...Object.values(nodeInstDict), ...Object.values(edgeInstDict)]
    graph.resetCells(cells)
  }

  return {
    graphInstRef: graphInstRef as Ref<X6Graph>,
    nodeInstDict,
    createGraph,
    setupGraph,
    setupStencil,
    updateNodeData,
    updateEdgeData,
    setEdgeDisabled,
    setNodeDisabled,
    redraw,
  }
}

export const useX6GraphStore = defineStore('x6-graph', () => {
  const use_pipeline = usePipeline()
  const use_x6_graph = useX6Graph()
  return { pipe: use_pipeline, ...use_x6_graph }
})

declare global {
  type X6GraphStore = ReturnType<typeof useX6GraphStore>
}
