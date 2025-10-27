import * as d3 from 'd3'
import type { Selection } from 'd3'

export type DiEdge = SVGGElement & {
  d3: Selection<SVGGElement, { id: string; key: string }, any, any>
  checked: boolean
  setColor: (v?: string) => void
  setTextColor: (v?: string) => void
  showEdge: (v: boolean) => void
  showText: (v: boolean) => void
}

export const setupDiEdges = (options: { container: string; emit: any; props: any; eventTypes: string[] }) => {
  const { container, emit, props, eventTypes } = options
  const d3edges = d3.selectAll<DiEdge, any>(`#${container} .edge`)

  d3edges.nodes().forEach(edge => {
    const selection = d3.select<DiEdge, any>(`#${container} #${edge.id}`)!
    const path = selection.select<SVGPathElement>('path').node()!
    const polygon = selection.select<SVGPolygonElement>('polygon').node()!
    const text = selection.select<SVGTextElement>('text').node()

    const ini = {
      path: {
        stroke: path.getAttribute('stroke')!,
      },
      polygon: {
        fill: polygon.getAttribute('fill')!,
        stroke: polygon.getAttribute('stroke')!,
      },
      text: { fill: '', content: '' },
    }

    if (text) {
      ini.text.fill = text.getAttribute('fill')!
      ini.text.content = text.textContent ?? ''
      if (!props.showEdgeText) text.textContent = ''
    }

    Object.defineProperty(edge, 'd3', { value: selection })
    edge.checked = false
    edge.setColor = (v?: string) => {
      path.setAttribute('stroke', v ?? ini.path.stroke)
      polygon.setAttribute('stroke', v ?? ini.polygon.stroke)
      polygon.setAttribute('fill', v ?? ini.polygon.fill)
    }
    edge.setTextColor = (v?: string) => {
      if (!text) return
      text.setAttribute('fill', v ?? ini.text.fill)
    }
    edge.showEdge = (v: boolean) => edge.setAttribute('opacity', v ? '1' : '0')
    edge.showText = (v: boolean) => {
      if (!text) return
      if (!props.showEdgeText) {
        text.setAttribute('opacity', v ? '1' : '0')
      }
    }
  })

  eventTypes.forEach(key => {
    d3edges.on(key, d => {
      const el = d3.select<DiEdge, any>(`#${container} #${d.attributes.id}`).node()!
      emit(`${key}-edge` as any, el, (d3 as any).event)
    })
  })

  return d3edges.nodes()
}
