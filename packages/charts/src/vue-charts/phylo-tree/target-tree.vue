<script setup lang="ts">
import { computed, nextTick, ref, toRefs } from 'vue'
import { exportTreeAsPng } from './utils'
import type { ChartBrowserOptions } from '../../chart-browsers/types'
import type { TargetTreeOptions } from './types'
import TargetTreeCore from './target-tree-core.vue'

const props = defineProps<TargetTreeOptions & { browserOptions: ChartBrowserOptions }>()
const emit = defineEmits(['setup', 'error'])
const { browserOptions } = toRefs(props)

const treeRef = ref<typeof TargetTreeCore>()
const target = ref<string>('')

const exportAsPng = () => exportTreeAsPng(treeRef)

const failed = ref(false)
const onSetup = () => { failed.value = false; emit('setup') }
const onFailed = () => { failed.value = true; emit('error') }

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
    top: browserOptions.value.toolboxPosition === 'inner'
      ? 0 : `-${browserOptions.value.toolboxOuterOffset}px`
  },
  tree: {
    height: `${height}px`,
    display: 'flex',
    justifyContent: browserOptions.value.chartAlign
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
      :toolbox-position="browserOptions.toolboxPosition" :toolbox-outer-offset="browserOptions.toolboxOuterOffset"
      :newick="getNewick" :distdata="getDistdata" :leaf-infos="getLeafInfos" :style="styles.tree" @ready="onSetup"
      @error="onFailed" />
  </div>
</template>

<style scoped>
.toolbox {
  display: flex;
  position: absolute;
  right: 90px;
  gap: 8px;
  z-index: 1000;
}

.info {
  margin-right: 0.5rem;
  font-size: 16px;
  line-height: 34px;
}
</style>
