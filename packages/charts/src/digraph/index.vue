<script setup lang="ts">
import { onMounted } from 'vue'
import { graphviz, type GraphvizOptions } from 'd3-graphviz'
import { getRandomString } from '@bios/utils/random'
import { setupDiNodes, type DiNode } from './di-node'
import { setupDiEdges, type DiEdge } from './di-edge'
import { type DiTooltipOptions } from './di-tooltip'
import { isObject } from 'lodash'

export type NodeStyle = {
  cursor?: string
  defaultStroke?: string
  highlight?: {
    stroke?: string
    strokeWidth?: number
  }
}

const eventTypes = ['click', 'dblclick', 'mousemove', 'mouseenter', 'mouseleave', 'contextmenu']
const emit = defineEmits([
  'ready',
  'click-node',
  'dblclick-node',
  'mousemove-node',
  'mouseenter-node',
  'mouseleave-node',
  'contextmenu-node',
  'click-edge',
  'dblclick-edge',
  'mousemove-edge',
  'mouseenter-edge',
  'mouseleave-edge',
  'contextmenu-edge',
])

const props = withDefaults(
  defineProps<{
    text: string
    showEdgeText?: boolean
    graphvizOptions?: GraphvizOptions
    customTooltip?: boolean | DiTooltipOptions
    nodeStyle?: NodeStyle
  }>(),
  {
    showEdgeText: true,
    customTooltip: false,
  }
)

let nodes: DiNode[] = []
let edges: DiEdge[] = []

const containerName = getRandomString(16, { chars: ['uppercase', 'lowercase'] })
onMounted(() =>
  graphviz(`#${containerName}`, { ...props.graphvizOptions, useWorker: false })
    .renderDot(props.text)
    .on('end', () => {
      const tooltipOptions = isObject(props.customTooltip) ? props.customTooltip : undefined
      nodes = setupDiNodes({ container: containerName, emit, props, eventTypes, tooltipOptions })
      edges = setupDiEdges({ container: containerName, emit, props, eventTypes })
      const svg = document.querySelector(`#${containerName} > svg`)
      if (svg) {
        svg.setAttribute('width', '100%')
        svg.setAttribute('height', '100%')
      }
      emit('ready', nodes, edges)
    })
)
</script>

<template>
  <div :id="containerName"></div>
</template>
