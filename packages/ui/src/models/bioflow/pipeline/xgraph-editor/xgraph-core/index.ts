import type { Graph, Edge, Node } from '@antv/x6'
import { PortManager } from '@antv/x6/lib/model/port'
import { default as XGraphCore } from './index.vue'

export type XGraphCoreInst = InstanceType<typeof XGraphCore>
export { XGraphCore }

declare global {
  class XGraph extends Graph {}
  class XEdge extends Edge {}
  class XNode extends Node {}
  interface XPort extends PortManager.Port {}
  interface XPortData {
    /** for input port */
    required?: boolean
    param?: BModuleParam
    output?: BModuleOutput
  }
  interface XPortMetadata extends PortManager.PortMetadata {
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
    data: XPortData
  }
  type XStencilGroupData = { [groupName: string]: XNodeMetadata[] }
}
