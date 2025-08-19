<script setup lang="ts">
import './setup'
import X6Board from './x6-board.vue'
import { useX6Cache } from './composables'

const graphStore = useX6GraphStore()
const pipelineStore = useX6PipelineStore()
const props = defineProps<{ pipeline: BPipeline; modules: BModule[]; }>()

const init = ref<() => void>()
const { data, save, clear } = useX6Cache({
  getCachedKey: () => props.pipeline.uuid,
  getGraphInst: () => graphStore.graphInstRef,
  dumpPipeline: () => ({ steps: pipelineStore.steps }),
  onLoaded: ({ hasCached, loadGraph, loadPipeline }) => {
    const pipeline = loadPipeline(props.pipeline)
    pipelineStore.init({ pipeline, modules: props.modules })
    graphStore.init({ stencilData: pipelineStore.getStencilData() })
    init.value = hasCached()
      ? () => loadGraph()
      : async () => {
        const graphData = await pipelineStore.getGraphData()
        graphStore.graphInstRef.fromJSON(graphData)
      }
  }
})

const onEnableCache = () => BIOS.reload(1)
const onResetCache = () => { clear(); BIOS.reload(1) }

const getValidatedData = async () => {
  save("validated")
  // 移除开始节点，将连接到开始节点的依赖同步到开始步骤的feeds中
  const steps = cloneDeep(pipelineStore.steps.filter(d => !d._is_start))
  steps.forEach(step => {
    // const feeds = step.feeds
    step.feeds = []
    step.dependencies = step.dependencies.filter(dep => {
      if (dep.prev._is_start) {
        const feed: BPipelineStepFeed = {
          source: dep.outkey.name,
          param: dep.inkey,
          required: dep.inkey.required,
        }
        step.feeds.push(feed)
        return false
      } else {
        return true
      }
    })
  })
  return { steps }
}
defineExpose({ getValidatedData })
</script>

<template>
  <div class="w-full" style="height: calc(100vh - 130px);">
    <template v-if="init">
      <X6Board scene="default" stencil :init="init" :persist="save" />
    </template>
    <Teleport to="#teleport-pipeline-xgraph-editor-operations" defer>
      <n-popover placement="bottom">
        <template #trigger>
          <n-button type="default" class="mr-2">
            <i-octicon-cache-24 class="mr-1" />
            缓存选项
          </n-button>
        </template>
        <div class="p-2 fy-l sy-2">
          <n-checkbox size="large" v-model:checked="data.enabled" @update:checked="onEnableCache">
            <span>启用本地缓存</span>
          </n-checkbox>
          <template v-if="data.enabled">
            <n-button text size="large" @click="onResetCache">
              <i-ep-warn-triangle-filled class="mr-2" />
              <span>重置缓存, 恢复至默认状态</span>
            </n-button>
          </template>
        </div>
      </n-popover>
    </Teleport>
  </div>
</template>
