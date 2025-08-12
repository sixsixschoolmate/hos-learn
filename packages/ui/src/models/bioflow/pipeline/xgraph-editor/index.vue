<script setup lang="ts">
import { XGraphCore } from './x6graph'
import { getSourceDataFromPipeline } from './utils/pipeline'
import { useX6GraphStore } from './store'

const store = useX6GraphStore()
provide('x6GraphStore', store)
// const gstore = inject('x6GraphStore') as X6GraphStore

const props = defineProps<{ pipeline: BPipeline; modules: BModule[]; }>()
store.pipe.setup(props.pipeline, props.modules)

const x6data = useLocalStorage<{ cells?: any[] }>(`bios-x6data-${props.pipeline.uuid}`, {})
const saveLocal = () => { x6data.value = store.graphInstRef.toJSON(); return x6data.value }

const init = x6data.value.cells
  ? () => store.graphInstRef.fromJSON(x6data.value)
  : () => getSourceDataFromPipeline(store.pipe.pipeline, store.pipe.moduleQueryDict)
    .then(data => store.graphInstRef.fromJSON(data))

const onX6Event = (payload: { key: string; node?: XNode; edge?: XEdge }) => {
  const { key } = payload
  if (key.startsWith("node:")) {
    const node = payload.node!
    if (key === 'node:added') {
      // 新增节点后，创建步骤对象
      node.data.step = store.pipe.createStep(node.data.module.id)
    } else if (key === 'node:moved') {
      saveLocal()
    }
  }
}

const getValidatedData = async () => {
  saveLocal()
  return { steps: store.pipe.pipeline.steps }
}
defineExpose({ getValidatedData })

</script>

<template>
  <div class="w-full" style="height: calc(100vh - 130px);">
    <template v-if="store.pipe.prepared">
      <XGraphCore scene="default" :init="init" stencil @x6="onX6Event" />
    </template>
  </div>
</template>
