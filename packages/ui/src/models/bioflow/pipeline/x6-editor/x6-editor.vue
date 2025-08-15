<script setup lang="ts">
import './setup'
import X6Board from './x6-board.vue'
import { useX6Cache } from './composables'

// const toList = (v: string | string[]) => (typeof v === 'string' ? [v] : v)

const props = defineProps<{ pipeline: BPipeline; modules: BModule[]; }>()
const pipelineUUID = props.pipeline.uuid

const pipelineStore = useX6PipelineStore()
const graphStore = useX6GraphStore()
const cache = useX6Cache({
  cachedKey: () => pipelineUUID,
  getGraphInst: () => graphStore.graphInstRef,
  dumpPipeline: () => ({ steps: pipelineStore.steps })
})
const { data: cacheData } = cache

const pipeline = cache.loadPipeline(props.pipeline)
pipelineStore.init({ pipeline, modules: props.modules })
graphStore.init({ stencilData: pipelineStore.getStencilData() })

const init = cache.hasCached()
  ? () => cache.loadGraph(pipelineStore.steps)
  : async () => {
    const data = await pipelineStore.getGraphData()
    graphStore.graphInstRef.fromJSON(data)
    cache.save()
  }

const cacheOperations = {
  enable: () => BIOS.reload(1),
  reset: () => {
    cache.clear()
    BIOS.reload(1)
  }
}

defineExpose({
  getValidatedData: async () => {
    cache.save()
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
})
</script>

<template>
  <div class="w-full" style="height: calc(100vh - 130px);">
    <template v-if="pipelineStore.prepared">
      <X6Board scene="default" stencil :init="init" :dump="cache.save" />
    </template>
    <Teleport to="#teleport-pipeline-xgraph-editor-operations" defer>
      <n-popover>
        <template #trigger>
          <n-button type="default" class="mr-2">
            <i-octicon-cache-24 class="mr-1" />
            缓存选项
          </n-button>
        </template>
        <div class="p-2 fy-l sy-2">
          <n-checkbox size="large" v-model:checked="cacheData.enabled" @update:checked="cacheOperations.enable">
            启用本地缓存
          </n-checkbox>
          <n-button text size="large" @click="cacheOperations.reset">
            <i-ep-warn-triangle-filled class="mr-2" />
            <span>重置缓存, 恢复至默认状态</span>
          </n-button>
        </div>
      </n-popover>
    </Teleport>
  </div>
</template>
