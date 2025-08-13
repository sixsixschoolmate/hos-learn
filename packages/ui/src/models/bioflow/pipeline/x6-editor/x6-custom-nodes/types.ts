import { Edge, Node } from '@antv/x6'
export {}

declare global {
  /** `XNodeMetadata` 对象的 `data` 属性用于为自定义节点组件提供数据 */
  interface XNodeData {
    name: string // ModuleNode
    isStartNode?: boolean // StartNode
    /** 菜单节点还是工作区节点 */
    isCollapsed?: boolean // ModuleNode
    disabled?: boolean // ModuleNode
    module?: BModule // createEdge
    step?: BPipelineStep
    children: string[] // createEdge
  }

  /** `createNode()` 的输入对象 */
  interface XNodeMetadata extends Node.Metadata {
    id: string
    shape: 'module-node' | 'start-node'
    ports: XPortMetadata[]
    data: XNodeData
  }

  interface XEdgeData {
    dependency: BPipelineStepDependency
    /** 源节点 ID */
    sourceNodeId: string
    /** 目标节点 ID */
    targetNodeId: string
    /** 是否从 START 节点出发 */
    isFromStartNode?: boolean
    /** 源节点输出端口对象 */
    sourceOutput: Partial<BModuleOutput> & { name: string }
    /** 目标节点输入参数对象 */
    targetParam: BModuleParam

    disabled?: boolean
    stopRemovedPropagation?: boolean
  }

  interface XEdgeMetadata extends Edge.Metadata {
    // zIndex?: number
    source?: { cell: string; port: string }
    target?: { cell: string; port: string }
    data: XEdgeData
  }
}
