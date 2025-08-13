import { defineStore } from 'pinia'
import { Graph as GraphCls } from '@antv/x6'
import { Stencil } from '@antv/x6-plugin-stencil'
import { Selection as X6PluginSelection } from '@antv/x6-plugin-selection'
import { Snapline as X6PluginSnapline } from '@antv/x6-plugin-snapline'
import { Keyboard as X6PluginKeyboard } from '@antv/x6-plugin-keyboard'
import { Clipboard as X6PluginClipboard } from '@antv/x6-plugin-clipboard'

import { uuidv4 } from '@bios/utils/exjs'

import { reCalcPortRegionSize } from '../../x6-custom-nodes/module'
import { theme } from '../../utils/theme'
import { setEdgeColor } from '../../utils/x6-edge'
import { getStencilData } from './stencil'
import { fixPipelineInnerReferences, getUniqNodeId, getPortsForModule } from './utils'

type StencilGroupData = { [groupName: string]: X6NodeMeta[] }

const usePipeline = () => {
  const prepared = ref(false)
  const pipeline = ref<BPipeline>()
  const modules = ref<BModule[]>([])
  const moduleQueryDict = computed(() => Object.fromEntries(modules.value.map(m => [m.id, m])))
  const moduleOptions = computed(() => modules.value.map(m => ({ value: m.id, label: m.name })))

  const setup = (payload: { pipeline: BPipeline; modules: BModule[]; isDepFirst?: boolean }) => {
    modules.value = payload.modules
    pipeline.value = fixPipelineInnerReferences(payload.pipeline, moduleQueryDict.value, payload.isDepFirst)
    prepared.value = true
  }

  const createStep = (nodeData: X6NodeData) => {
    const steps = pipeline.value!.steps
    const module = moduleQueryDict.value[nodeData.module!.id]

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

    const step: X6Step = {
      uuid: uuidv4(),
      name: nodeData.name,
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

  const removeStep = (nodeData: X6NodeData) => {
    const step_uuid = nodeData.step!.uuid
    pipeline.value!.steps = pipeline.value!.steps.filter(s => s.uuid !== step_uuid)
    // 同时删除其他步骤对该步骤的依赖
    pipeline.value!.steps.forEach(s => {
      s.dependencies = s.dependencies.filter(d => d.prev.uuid !== step_uuid)
    })
  }

  return {
    prepared,
    pipeline: pipeline as Ref<BPipeline>,
    modules,
    moduleOptions,
    moduleQueryDict,
    setup,
    createStep,
    removeStep,
  }
}

const useX6Graph = () => {
  const graphInstRef = shallowRef<X6Graph>()
  const nodeInstDict: Record<string, X6Node> = {}
  const edgeInstDict: Record<string, X6Edge> = {}

  const createGraph = (container: HTMLElement) => {
    const graph: X6Graph = new GraphCls({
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
        createEdge: () => graph.createEdge({ zIndex: -1 }),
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

  const setupStencil = (containerId: string, data: StencilGroupData) => {
    const graph = graphInstRef.value!
    const stencil = new Stencil({
      title: '流程图',
      target: graph,
      stencilGraphWidth: 200, // 不生效
      stencilGraphHeight: 0,
      collapsable: true,
      groups: Object.keys(data).map(tag => ({ title: tag, name: tag })),
      layoutOptions: { columns: 1, columnWidth: 150, rowHeight: 40 },
      placeholder: '搜索节点',
      search: (cell, keyword) => cell.id.toLowerCase().includes(keyword.toLowerCase()),
      getDragNode: stencilNode => {
        const nodeMeta = stencilNode.toJSON().data as X6NodeMeta
        nodeMeta.id = getUniqNodeId(graph, nodeMeta.id) // 不生效
        nodeMeta.ports = getPortsForModule(nodeMeta.data.module!)
        const node = graph.createNode(nodeMeta)
        const { width, height } = reCalcPortRegionSize(node)
        node.setSize(width, height)
        return node
      },
    })

    document.getElementById(containerId)!.appendChild(stencil.container)
    Object.entries(data).forEach(([key, items]) => {
      const snodes = items.map(item => ({
        id: item.id,
        shape: 'rect',
        width: 130,
        height: 35,
        label: item.data.name,
        data: item,
      }))
      stencil.load(snodes, key)
    })
  }

  const updateNodeData = (node: X6Node, data: Partial<X6NodeData>) => {
    const cachedNode = nodeInstDict[node.id]
    if (cachedNode) {
      Object.assign(cachedNode.data, data)
    } else {
      node.data = data
      nodeInstDict[node.id] = node
    }
  }

  const updateEdgeData = (edge: X6Edge, data: Partial<X6EdgeData>) => {
    const cachedEdge = edgeInstDict[edge.id]
    if (cachedEdge) {
      Object.assign(cachedEdge.data, data)
    } else {
      edge.data = data
      edgeInstDict[edge.id] = edge
    }
  }

  const setEdgeDisabled = (edge: X6Edge, disabled: boolean) => {
    updateEdgeData(edge, { disabled })
    setEdgeColor(edge, disabled ? theme.edge.disabled : theme.edge.default)
  }

  const setNodeDisabled = (node: X6Node, disabled: boolean) => {
    const graph = graphInstRef.value!
    const nd = node.data as X6NodeData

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
          const srcNodeData = srcNode.data as X6NodeData
          const dstNodeData = dstNode.data as X6NodeData
          // 以当前节点为起点且终点未被禁用的边 + 以当前节点为终点且起点未被禁用的边
          return (srcNode.id === node.id && !dstNodeData.disabled) || (dstNode.id === node.id && !srcNodeData.disabled)
        })
        .forEach(edge => setEdgeDisabled(edge, false))
    }
  }

  const redraw = () => {
    const graph = graphInstRef.value!
    graph.resetCells(graph.getCells())
  }

  return {
    graphInstRef: graphInstRef as Ref<X6Graph>,
    nodeInstDict,
    createGraph,
    setupStencil,
    updateNodeData,
    updateEdgeData,
    setEdgeDisabled,
    setNodeDisabled,
    redraw,
  }
}

export const useX6GraphStore = defineStore('x6-graph', () => {
  const pipe = usePipeline()
  const x6g = useX6Graph()
  const setupStencil = (containerId: string) => {
    const data = getStencilData(pipe.modules.value)
    x6g.setupStencil(containerId, data)
  }
  return { pipe: pipe, ...x6g, setupStencil }
})

declare global {
  type X6GraphStore = ReturnType<typeof useX6GraphStore>
}
