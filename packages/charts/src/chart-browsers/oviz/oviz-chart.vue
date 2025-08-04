<script setup lang="ts">
import { ref, watch } from 'vue'
import { debounce } from 'lodash'
import { saveAs } from 'file-saver'
import { prepareRenderring } from './loader'
import ovizVisualizer from './oviz-visualizer.vue'
import type { ChartBrowserOptions } from '../types'

const props = defineProps<{ ovid: string; chart: BChart; options: ChartBrowserOptions }>()
const emit = defineEmits(['setup', 'error'])

const failed = ref(false)

const inited = ref(false)
const loading = ref(true)
const run = async () => {
  loading.value = true
  await prepareRenderring(props.chart)
  loading.value = false
}
run().then(() => { inited.value = true; })

const debouncedRun = debounce(run, 1000)
watch(
  () => props.chart,
  () => debouncedRun(),
  {
    deep: true,
  }
)

const exportSvgImage = () => {
  const doc = document.getElementById(props.ovid)
  if (doc !== null) {
    const svgContainerClone = doc.cloneNode(true) as HTMLElement
    const svgBlob = new Blob([svgContainerClone.innerHTML], {
      type: 'image/svg+xml;charset=utf-8',
    })
    saveAs(svgBlob, `${props.ovid}.svg`)
  }
}

const jitApp = ref<typeof ovizVisualizer>()
const render = () => {
  run()
  // const render = jitApp.value?.render
  // if (render) render()
}
// 用户切换了jit状态时执行一次渲染，使用户在非即时状态下的修改立即生效
watch(() => props.options.jit, render)

const onSetup = (args: any) => {
  failed.value = false
  emit('setup', args)
}
const onFailed = () => {
  failed.value = true
  emit('error')
}

const setSize = (w?: number, h?: number) => {
  jitApp.value?.setSize(w, h)
}

defineExpose({ render, setSize })

const styles = computed(() => ({
  root: {
    marginTop: props.options.toolboxPosition === 'inner' ? '50px' : '0',
  },
  toolbox: {
    top: props.options.toolboxPosition === 'inner' ? `-${props.options.toolboxOuterOffset}px` : 0
  }
}))
</script>

<template>
  <div name="bios-oviz-chart" class="relative" :style="styles.root">
    <!-- <div v-show="inited && !loading"> -->
    <div class="absolute z-1 flex justify-between mr-86px" :style="styles.toolbox">
      <div>
        <slot name="top-left-toolbox" :chart="chart"></slot>
      </div>
    </div>
    <ovizVisualizer v-if="inited && !loading" ref="jitApp" :ovid="ovid" :data="chart" :options="options"
      @setup="onSetup" @error="onFailed">
      <template #top-right-toolbox>
        <slot name="top-right-toolbox" :chart="chart"></slot>
        <n-button type="success" :disabled="failed" @click="exportSvgImage">
          <i-ic-outline-download class="text-1rem mr-1" />
          <span>SVG</span>
        </n-button>
      </template>
    </ovizVisualizer>
    <!-- </div> -->
  </div>
</template>
