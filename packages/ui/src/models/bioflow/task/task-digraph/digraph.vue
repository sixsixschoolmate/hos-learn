<script setup lang="ts">
import { computed, ref } from 'vue'
import { Digraph, type DiNode, type DiEdge, type NodeStyle } from '@bios/charts/digraph'
import { hanldeMouseClickEvent } from '@bios/utils/event'
import { CONF_DATA } from './conf'

export interface Node {
  id: string
  label?: string
  fill?: string
  textColor?: string
  tooltip?: string
  [key: string]: any
}

export interface Edge {
  from: string
  to: string
  color?: string
  label?: string
  tooltip?: string
  [key: string]: any
}

const props = withDefaults(
  defineProps<{
    nodes: Node[]
    edges: Edge[]
    nodeStyle?: NodeStyle
    direction?: 'LR' | 'RL' | 'TB' | 'BT' | string
  }>(),
  {
    direction: 'LR',
  }
)

const emit = defineEmits(['ready', 'click-node', 'dblclick-node', 'click-edge', 'contextmenu-node', 'contextmenu-edge'])

const main = computed(() => {
  let main = ''

  props.nodes.forEach(node => {
    let nodeStr = ''
    node.fill = node.fill ?? CONF_DATA.default.fill
    node.textColor = node.textColor ?? CONF_DATA.default.textColor
    node.label = node.label ?? node.id
    node.tooltip = node.tooltip ?? node.id
    nodeStr = `${node.id} [label="${node.label}" fillcolor="${node.fill}" tooltip="${node.tooltip}" fontcolor="${node.textColor}" ]`
    main += `${nodeStr}\n`
  })

  props.edges.forEach(edge => {
    let edgeStr = ''
    edge.label = edge.label ?? ''
    edge.tooltip = edge.tooltip ?? edge.label
    edgeStr = `${edge.from} -> ${edge.to} [color="${edge.color ?? CONF_DATA.edge.default}" xlabel="${edge.label}" tooltip="${edge.tooltip}" labeltooltip="${edge.tooltip}"]`
    main += `${edgeStr}\n`
  })

  return main
})

const digraph = computed(
  () => `
digraph {
  rankdir="${props.direction}"
  splines=true
  overlap=false

  node [shape="rect" style="filled, rounded" fontcolor="#000000"]
  edge [color="#000000"]
  ${main.value}
}`
)

const graph = ref()

const clickNode = (node: DiNode) => {
  const data = props.nodes.find(n => n.id === node.d3.datum().key)
  emit('click-node', data)
}

const dblclickNode = (node: DiNode, event: PointerEvent) => {
  event.stopPropagation()

  const data = props.nodes.find(n => n.id === node.d3.datum().key)
  emit('dblclick-node', data)
}

const rightClickNode = (node: DiNode, event: PointerEvent) => {
  event.stopPropagation()

  const data = props.nodes.find(n => n.id === node.d3.datum().key)
  emit('contextmenu-node', data, event)
}

const rightClickEdge = (edge: DiEdge, event: PointerEvent) => {
  event.stopPropagation()
  emit('contextmenu-edge', edge, event)
}

const clickEdge = (edge: DiEdge) => {
  emit('click-edge', edge)
}

const ready = (nodes: DiNode[], edges: DiEdge[]) => {
  const diNodeDict: Record<string, DiNode> = {}
  const diEdgeDict: Record<string, DiEdge> = {}

  props.nodes.forEach(n => (diNodeDict[n.id] = nodes.find(v => v.d3.datum().key === n.id)!))
  edges.forEach(e => {
    diEdgeDict[Number(e.id.replace('edge', '')) - 1] = e
  })
  emit('ready', diNodeDict, diEdgeDict)
}
</script>

<template>
  <Digraph class="h-[100%]" ref="graph" v-if="digraph" :key="digraph" :text="digraph" :nodeStyle="nodeStyle"
    @ready="ready" @click-node="
      (node, event) =>
        hanldeMouseClickEvent({
          event,
          click: () => clickNode(node),
          dblclick: () => dblclickNode(node, event),
          delay: 400,
        })
    " @contextmenu-node="
      (node, event) => {
        event.preventDefault()
        rightClickNode(node, event)
      }
    " @dblclick-node="(_node, event) => event.stopPropagation()" @click-edge="clickEdge" @contextmenu-edge="
      (edge, event) => {
        event.preventDefault()
        rightClickEdge(edge, event)
      }
    " />
</template>
