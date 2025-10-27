import * as d3 from 'd3'
import type { Selection } from 'd3'
import { debounce, entries } from 'lodash'
import { getDiTooltip, DiTooltip, DiTooltipOptions } from './di-tooltip'

export type DiNode = SVGGElement & {
  d3: Selection<SVGGElement, { id: string; key: string }, any, any>
  checked: boolean
  setBackgroundColor: (v?: string) => void
  highlight: (v: boolean) => void
  setTextColor: (v?: string) => void
  setStroke: (value?: string) => void
  tooltip: DiTooltip
}

const DEFAULT_STROKE_WIDTH = 1
const DEFAULT_HIGHLIGHT_STROKE_WIDTH = 2
const DEFAULT_STROKE_COLOR = '#3399ff'
export const setupDiNodes = (options: { container: string; emit: any; props: any; eventTypes: string[]; tooltipOptions?: DiTooltipOptions }) => {
  const { container, emit, props } = options
  const d3nodes = d3.selectAll<DiNode, any>(`#${container} .node`)

  // 覆盖节点的默认样式
  const nodeStyle = { cursor: 'default', ...props.nodeStyle } as Record<string, any>
  entries(nodeStyle).forEach(([k, v]) => d3nodes.style(k, v))

  d3nodes.nodes().forEach(node => {
    const selection = d3.select(`#${container} #${node.id}`)
    const path = selection.select<SVGPathElement>('path').node()!
    const text = selection.select<SVGTextElement>('text').node()!
    const ini = {
      path: {
        fill: path.getAttribute('fill')!,
        stroke: nodeStyle.defaultStroke ?? path.getAttribute('stroke')!,
        strokeWidth: path.getAttribute('stroke-width') ?? DEFAULT_STROKE_WIDTH,
      },
      text: { fill: text.getAttribute('fill')! },
    }
    node.checked = false
    node.setBackgroundColor = v => path.setAttribute('fill', v ?? ini.path.fill)
    node.highlight = v => {
      path.setAttribute('stroke', v ? nodeStyle.highlight?.stroke ?? DEFAULT_STROKE_COLOR : ini.path.stroke)
      path.setAttribute('stroke-width', v ? nodeStyle.highlight?.strokeWidth ?? DEFAULT_HIGHLIGHT_STROKE_WIDTH : ini.path.strokeWidth)
    }
    node.setTextColor = v => text.setAttribute('fill', v ?? ini.text.fill)
    node.setStroke = v => {
      if (v) path.setAttribute('stroke', v)
      else path.setAttribute('stroke', ini.path.stroke)
    }
    Object.defineProperty(node, 'd3', { value: selection })
    if (props.customTooltip) {
      selection.select<SVGTitleElement>('title').node()!.remove()
      node.tooltip = getDiTooltip(node, options.tooltipOptions)
    }
  })

  const dShowTooltip = debounce((el: DiNode, ev: PointerEvent) => el.tooltip.show(ev), 300)

  options.eventTypes.forEach(key => {
    d3nodes.on(key, d => {
      const event = (d3 as any).event as PointerEvent
      const el = d3.select<DiNode, any>(`#${container} #${d.attributes.id}`).node()!
      if (props.customTooltip) {
        if (key === 'mousemove') dShowTooltip(el, event)
        if (key === 'mouseleave') setTimeout(el.tooltip.hide, 400)
      }
      emit(`${key}-node` as any, el, event)
    })
  })

  return d3nodes.nodes()
}
