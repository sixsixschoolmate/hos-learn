<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { ApiType } from '@bios/interfaces/apiset'
import type { ChartBrowserOptions } from './types'
import ChartDemoBrowser from './demo-browser.vue'

interface Props {
  api: ApiType<BChart>
  chart: number | BChart
  retrieveParams?: SARecord
  subtaskId?: number
  browserOptions?: ChartBrowserOptions
}
const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'setup', data: SARecord): void
  (e: 'error', error: Error): void
}>();

const browserOptions = computed(() => Object.assign({
  chartAlign: 'left',
  keepSize: false,
  jit: false,
  scene: 'default',
  toolboxPosition: 'outer',
  toolboxOuterOffset: 50,
}, props.browserOptions ?? {}))


const chart = ref<BChart>()

const setChart = (v: number | BChart) => {
  if (typeof v === 'number') {
    props.api.retrieve(v, props.retrieveParams)
      .then(res => (chart.value = res))
  } else chart.value = v
}

setChart(props.chart)
watch(() => props.chart, setChart, { immediate: true })

const el = { task: ref(), demo: ref() }
const render = () => {
  let render: any
  if (props.subtaskId) render = el.task.value?.render
  else render = el.demo.value?.render
  if (render) render()
}

const setSize = (w?: number, h?: number) => {
  if (props.subtaskId) el.task.value!.setSize(w, h)
  else el.demo.value!.setSize(w, h)
}

defineExpose({ render, setSize })
</script>

<template>
  <template v-if="chart">
    <template v-if="props.subtaskId"></template>
    <template v-else>
      <ChartDemoBrowser :chart="chart" :options="browserOptions" />
    </template>
  </template>
</template>
