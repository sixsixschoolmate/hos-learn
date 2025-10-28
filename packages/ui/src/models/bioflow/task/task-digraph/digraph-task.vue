<script setup lang="ts">
//=> digraph-card.vue
import { ref, watch } from 'vue'
import { debounce } from 'lodash'
import { useRouter } from 'vue-router'
import { taskStatusMetaList, getTaskStatusColorDict, directionSelectorOptions } from './status'
import { default as TaskDigraph, type Node, type Edge } from './digraph.vue'

const props = defineProps<{ task: BTask }>()

const router = useRouter()
const STATUS_COLORS = getTaskStatusColorDict()
const nodes = ref<Node[]>([{ id: 'start', label: 'start', tooltip: 'start', fill: '#c1b2ff' }])
const edges = ref<Edge[]>([])
const digraphDirection = ref('LR')

const clickNode = (node: Node) => { if (node.subtaskId) router.push(`/subtasks/${node.subtaskId}`) }
const clickEdge = (_edge: Edge) => { }

const setDiGraph = (task: BTask) => {
  console.log('graph changed')
  nodes.value = [{ id: 'start', label: 'start', tooltip: 'start', fill: '#c1b2ff' }]
  edges.value = []
  task.subtasks.forEach(subtask => {
    nodes.value.push({
      id: subtask.name,
      fill: STATUS_COLORS[subtask.status ?? 0],
      tooltip: `对应模块: ${subtask.module.name}`,
      subtaskId: subtask.id,
    })
    subtask.dependencies.forEach(depend => {
      edges.value.push({
        from: depend.prev.name,
        to: subtask.name,
        tooltip: `${depend.outkey.name} -> ${depend.inkey.name}`
      })
    })
    subtask.feeds.forEach(feed => {
      edges.value.push({
        from: 'start',
        to: subtask.name,
        tooltip: `${feed.source} -> ${feed.param.name}`
      })
    })
  })
}

setDiGraph(props.task)
const setDiGraph2 = debounce(setDiGraph, 1000)
watch(() => props.task, setDiGraph2)
</script>

<template>
  <div class="h-full flex gap-4">
    <div class="h-full flex-1">
      <div class="h-32px flex items-center justify-between">
        <n-text>点击下图中的任务节点可查看任务详细状态或者结果。</n-text>
        <div class="fx-r sx-4">
          <div class="flex sx-1 items-center">
            <template v-for="st in taskStatusMetaList.filter(d => !d.hidden)" :key="st.key">
              <div class="flex items-center sx-1">
                <div :style="{ backgroundColor: st.fill }" class="fx-c w-60px h-28px rounded-2px">
                  <n-text>{{ st.label }}</n-text>
                </div>
              </div>
            </template>
          </div>
          <n-divider vertical />
          <n-select v-model:value="digraphDirection" :options="directionSelectorOptions" size="small" class="w-140px"
            placeholder="选择方向" />
        </div>
      </div>
      <TaskDigraph class="h-[calc(100%-32px)]" :direction="digraphDirection" :nodes="nodes" :edges="edges"
        :node-style="{ cursor: 'pointer' }" @click-node="clickNode" @click-edge="clickEdge" />
    </div>
  </div>
</template>
