import type { Graph, Edge, Node } from '@antv/x6'
import { PortManager } from '@antv/x6/lib/model/port'

declare global {
  /** X6Board 作用域内使用 X6Step 表示一个步骤或者子任务, 禁止使用 pipeline 对象 */
  type X6Step = BPipelineStep
  type X6Pipeline = Pick<BPipeline, 'steps' | 'x6data'>

  class X6Graph extends Graph {}
  class X6Edge extends Edge {}
  class X6Node extends Node {}

  interface X6PortData {
    /** for input port */
    required?: boolean
    param?: BModuleParam
    output?: BModuleOutput
  }

  interface X6Port extends PortManager.PortMetadata {
    id: string
    // label: string
    group: 'input' | 'output'
    attrs?: {
      text?: {
        text: string
      }
      circle?: {
        magnet: boolean
        fill: string
        stroke: string
      }
    }
    position?: any
    data: X6PortData
  }

  interface X6NodeData {
    name: string
    isCollapsed?: boolean
    disabled?: boolean
    module: BModule
    step: X6Step
    children: string[]
  }

  interface X6NodeMeta extends Node.Metadata {
    id: string
    shape: 'module-node' | 'start-node'
    ports: X6Port[]
    data: X6NodeData
  }

  interface X6EdgeData {
    dependency: BPipelineStepDependency
    /** 源节点 ID */
    sourceNodeId: string
    /** 目标节点 ID */
    targetNodeId: string
    /** 源节点输出端口对象 */
    sourceOutput: Partial<BModuleOutput> & { name: string }
    /** 目标节点输入参数对象 */
    targetParam: BModuleParam

    disabled?: boolean
    stopRemovedPropagation?: boolean
  }

  interface X6EdgeMeta extends Edge.Metadata {
    // zIndex?: number
    source?: { cell: string; port: string }
    target?: { cell: string; port: string }
    data: X6EdgeData
  }

  interface X6ControlOption {
    /** 禁用操作按钮列表容器挂载点。需要将按钮列表挂载到外部节点时请启用此选项禁用默认的挂载点。 */
    disableOperationContainer?: boolean
    /** 禁用本地缓存 */
    disableLocalCache?: boolean
    /** 禁用开始节点详情弹窗中除排序外的所有操作 */
    disableStartNodeDetailOperations?: boolean
    /** 禁止编辑步骤节点详情弹窗中的基本信息 */
    disableEditStepNodeDetailBaseInfo?: boolean
    disableStencil?: boolean
    disableEdgeContextMenu?: boolean
    disableNodeContextMenu?: boolean
    disableEdgeClick?: boolean
    disableAddEdge?: boolean
    disableRemoveEdge?: boolean
    disableRemoveNode?: boolean
  }

  type X6FeedInfoItem = { step: X6Step; param: BModuleParam }
  type X6FeedInfoSet = { [feed: string]: X6FeedInfoItem[] }
  type X6FeedInfoData = { merge: X6FeedInfoSet; repeat: X6FeedInfoSet }
}

export {}
