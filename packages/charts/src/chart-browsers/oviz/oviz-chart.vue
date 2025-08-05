<script setup lang="ts">
import OvizVisualizer from './oviz-visualizer.vue'
import { usePreRender } from './utils/prerender'
import { saveOvizSVG } from './utils/saver'

const props = defineProps<{
  ovid: string;
  chart: BChart;
  options: ChartBrowserOptions
}>()

const emit = defineEmits<{
  (e: 'setup', _1: any): void
  (e: 'error', _1: any): void
}>()

const isOvizError = ref(false)
const onSetup = (_1: any) => { isOvizError.value = false; emit('setup', _1) }
const onError = (_1: any) => { isOvizError.value = true; emit('error', _1) }
const { prepared, run: preRender } = usePreRender(props.chart)

const ovizRef = ref()
const renderAsyc = async () => {
  await preRender()
  ovizRef.value && ovizRef.value.render()
}

// 用户切换了jit状态时执行一次渲染，使用户在非即时状态下的修改立即生效
watch(() => props.options.jit, renderAsyc)

const styles = computed(() => ({
  root: { marginTop: props.options.toolboxPosition === 'inner' ? '50px' : '0' },
  toolbox: { top: props.options.toolboxPosition === 'inner' ? `-${props.options.toolboxOuterOffset}px` : 0 }
}))

const setSize = (w?: number, h?: number) => { ovizRef.value?.setSize(w, h) }
defineExpose({ renderAsyc, setSize })
</script>

<template>
  <div class="oviz-chart relative" :style="styles.root">
    <!-- <div v-show="inited && !loading"> -->
    <div class="absolute z-1 flex justify-between mr-86px" :style="styles.toolbox">
      <div>
        <slot name="top-left-toolbox" :chart="chart"></slot>
      </div>
    </div>
    <!-- 每次调用 preRender 会重新渲染和挂载 OvizVisualizer 节点 -->
    <template v-if="prepared">
      <OvizVisualizer ref="ovizRef" :ovid="ovid" :data="chart" :options="options" @setup="onSetup" @error="onError">
        <template #top-right-toolbox>
          <slot name="top-right-toolbox" :chart="chart"></slot>
          <n-button type="success" :disabled="isOvizError" @click="saveOvizSVG(ovid)">
            <i-ic-outline-download class="text-1rem mr-1" />
            <span>SVG</span>
          </n-button>
        </template>
      </OvizVisualizer>
    </template>
    <!-- </div> -->
  </div>
</template>
