<script setup lang="ts">
/** 
 * 为 DemoBrowser 和 TaskBrowser 提供统一的调用入口。
 * 当指定 subtaskId 时，使用 TaskBrowser，否则使用 DemoBrowser。
 * 通过 defineExpose 暴露 render 和 setSize 方法，供外部调用。
 */
import { ref, watch } from 'vue'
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
// const emit = defineEmits<{
//   (e: 'setup', data: SARecord): void
//   (e: 'error', error: Error): void
// }>();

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
      <ChartDemoBrowser :api="api" :chart="chart" :options="browserOptions" />
    </template>
  </template>
</template>
