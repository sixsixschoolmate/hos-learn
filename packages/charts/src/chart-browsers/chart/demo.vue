<script setup lang="ts">
/** 
 * 为 DemoBrowser 和 TaskBrowser 提供统一的调用入口。
 * 当指定 subtaskId 时，使用 TaskBrowser，否则使用 DemoBrowser。
 * 通过 defineExpose 暴露 render 和 setSize 方法，供外部调用。
 */
import { OvizDemoChart } from '../chart-oviz'
import { WebDemoChart } from '../chart-web'

defineProps<{ chart: BChart; options: ChartOptions; }>()

const el = ref()
defineExpose({
  renderAsyc: () => el.value!.renderAsyc(),
  setSize: (w?: number, h?: number) => el.value!.setSize(w, h)
})
</script>

<template>
  <template v-if="chart.category === 'default'">
    <OvizDemoChart ref="el" :chart="chart" :options="options">
      <template #left-toolbox>
        <slot name="left-toolbox"></slot>
      </template>
      <template #right-toolbox>
        <slot name="right-toolbox"></slot>
      </template>
    </OvizDemoChart>
  </template>
  <template v-else>
    <WebDemoChart ref="el" :chart="chart" :options="options" />
  </template>
</template>
