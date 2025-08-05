<script setup lang="ts">
import { omit } from 'lodash'
import { computed, nextTick, ref } from 'vue'
import { exportTreeAsPng } from './utils'
import type { ChartBrowserOptions } from '../../chart-browsers/types'
import type { TargetTreeOptions } from './types'
import TargetTreeCore from './target-tree-core.vue'

const props = defineProps<TargetTreeOptions & {
  subtaskId?: number
  browserOptions: ChartBrowserOptions
}>()
const emit = defineEmits<{
  (e: 'setup', _1: any): void
  (e: 'error', _1: any): void
}>()

const treeProps = computed(() => {
  const data = omit(props, ['subtaskId'])
  const __getLeafInfos__: TargetTreeOptions['getLeafInfos'] = () => Promise.resolve({ metakeys: [], metadata: [] })
  // 提供了子任务 ID 时，需要应用注入 bios-subtask-api 的 getOutputTextFile 方法来获取树数据
  if (props.subtaskId) {
    // 此组件意在只传递子任务 ID 就可以出图
    let subtaskApi: {
      getOutputTextFile: (pk: number, options: { relpath?: string; }) => Promise<string>
    }
    try {
      subtaskApi = inject<any>('bios-subtask-api')
    } catch (error) {
      throw new Error('subtaskApi is not provided, please ensure you are using this component within a subtask context. (0x8c74)')
    }
    if (!subtaskApi || !subtaskApi.getOutputTextFile) {
      throw new Error('subtaskApi.getOutputTextFile is not defined, please ensure the subtask API is correctly injected. (0x3a51)')
    }
    return {
      ...data,
      // 提供子任务 ID 时覆盖默认的从示例数据集获取数据的方法
      getNewick: () => subtaskApi.getOutputTextFile(props.subtaskId!, { relpath: 'tree.origname.nwk' }),
      getDistData: async () => {
        const res = await subtaskApi.getOutputTextFile(props.subtaskId!, { relpath: 'to_target_dist.json' })
        return JSON.parse(res)
      },
      getLeafInfos: __getLeafInfos__
    }
  }
  // 否则使用示例数据集
  else {
    const res = { ...data }
    res.getLeafInfos = __getLeafInfos__
    return res
  }
})

const treeRef = ref<typeof TargetTreeCore>()
const target = ref<string>('')

const exportAsPng = () => exportTreeAsPng(treeRef)

const failed = ref(false)
const onSetup = () => { failed.value = false; emit('setup', {}) }
const onFailed = () => { failed.value = true; emit('error', {}) }

nextTick(() => {
  const canvas = document.querySelector('canvas')
  if (canvas) {
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#f00'
  }
})

const height = ref(800)
const setSize = async (w?: number, h?: number) => {
  if (h) height.value = h
  treeRef.value!.setSize(w, h)
}

const key = ref(1)
const render = () => { key.value += 1 }

defineExpose({ setSize, render })

const styles = computed<StyleDataSet>(() => ({
  toolbox: {
    top: treeProps.value.browserOptions.toolboxPosition === 'inner'
      ? 0 : `-${treeProps.value.browserOptions.toolboxOuterOffset}px`
  },
  tree: {
    display: 'flex',
    height: `${height}px`,
    justifyContent: treeProps.value.browserOptions.chartAlign
  }
}))
</script>

<template>
  <div class="relative mt-4">
    <div class="toolbox" :style="styles.toolbox">
      <slot name="toolbox"></slot>
      <n-button type="success" :disabled="failed" @click="exportAsPng">
        <template #icon><i-ic-outline-download /></template>
        PNG
      </n-button>
    </div>
    <TargetTreeCore ref="treeRef" :key="key.toString()" v-model:target="target"
      :toolbox-position="treeProps.browserOptions.toolboxPosition"
      :toolbox-outer-offset="treeProps.browserOptions.toolboxOuterOffset" :get-newick="treeProps.getNewick"
      :get-dist-data="treeProps.getDistData" :get-leaf-infos="treeProps.getLeafInfos!" :style="styles.tree"
      @ready="onSetup" @error="onFailed" />
  </div>
</template>

<style scoped>
.toolbox {
  display: flex;
  position: absolute;
  right: 85px;
  gap: 8px;
  z-index: 999;
}

.info {
  margin-right: 0.5rem;
  font-size: 16px;
  line-height: 34px;
}
</style>
