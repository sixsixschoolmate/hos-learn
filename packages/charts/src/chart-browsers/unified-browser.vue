<script setup lang="ts">
/** 
 * 为 DemoBrowser 和 TaskBrowser 提供统一的调用入口。
 * 当指定 subtaskId 时，使用 TaskBrowser，否则使用 DemoBrowser。
 * 通过 defineExpose 暴露 render 和 setSize 方法，供外部调用。
 */
import { ref, watch } from 'vue'
import type { ApiType } from '@bios/interfaces/apiset'
import ChartDemoBrowser from './demo-browser.vue'

interface Props {
  api: ApiType<BChart>
  chart: number | BChart
  retrieveParams?: SARecord
  subtaskId?: number
  browserOptions: ChartBrowserOptions
}
const props = defineProps<Props>()

const chart = ref<BChart>()
const inited = ref(false) // 传入可视化ID时需要先请求数据
const setChart = async (v: number | BChart) => {
  if (typeof v === 'number') {
    chart.value = await props.api.retrieve(v, props.retrieveParams)
  } else {
    chart.value = v
  }
  inited.value = true
}
watch(() => props.chart, setChart, { immediate: true })

const taskOvizer = ref()
const demoOvizer = ref()
const renderAsyc = async () => {
  const _renderAsyc = (props.subtaskId ? taskOvizer : demoOvizer).value?.renderAsyc
  if (_renderAsyc) await _renderAsyc()
}

const setSize = (w?: number, h?: number) => {
  const _setSize = (props.subtaskId ? taskOvizer : demoOvizer).value?.setSize
  if (_setSize) _setSize(w, h)
}

defineExpose({ renderAsyc, setSize })
</script>

<template>
  <template v-if="chart && inited">
    <template v-if="props.subtaskId"></template>
    <template v-else>
      <ChartDemoBrowser ref="demoOvizer" :api="api" :chart="chart" :options="browserOptions" />
    </template>
  </template>
</template>
