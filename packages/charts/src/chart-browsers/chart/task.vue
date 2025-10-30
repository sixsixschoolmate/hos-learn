<script setup lang="ts">
import { getRequiredInject } from '@bios/utils/vue'
import { OvizTaskChart } from '../chart-oviz'
import { WebTaskChart } from '../chart-web'

const getInjected = <T>(key: string) => getRequiredInject<T>(key, 'TaskChart')
const getChartInstance = getInjected<(pk: number) => Promise<BChart>>('getChartInstance')

interface Props {
  subtask: BSubtask
  chart: BChart | number
  options: ChartOptions
}
const props = defineProps<Props>()

// 获取图表实例
const chart = ref<BChart>()
if (typeof props.chart === 'number') {
  getChartInstance(props.chart).then(res => {
    chart.value = res
  })
} else {
  chart.value = props.chart
}

const chartInstRef = ref()
defineExpose({
  renderAsyc: () => chartInstRef.value!.renderAsyc(),
  setSize: (w?: number, h?: number) => chartInstRef.value!.setSize(w, h),
})
</script>

<template>
  <div v-if="chart">
    <template v-if="chart.category === 'default'">
      <OvizTaskChart ref="chartInstRef" :subtask="subtask" :chart="chart" :options="options">
        <template #left-toolbox>
          <slot name="left-toolbox"></slot>
        </template>
        <template #right-toolbox>
          <slot name="right-toolbox"></slot>
        </template>
      </OvizTaskChart>
    </template>
    <template v-else>
      <WebTaskChart ref="chartInstRef" :subtask="subtask" :chart="chart" :options="options" />
    </template>
  </div>
</template>
