<script setup lang="ts">
import { hashableTabRef } from '@bios/utils/vue'
import { BrMarkdownViewer } from '../../../br-components'
import ChartFileKeyTable from './components/chart-file-key-table.vue'
import ChartReferences from './components/chart-references.vue'

type M = BChart
defineProps<{ record: M; }>()
const tabValue = hashableTabRef('intro', `bios-chart-detail-active-tab`)
</script>

<template>
  <n-tabs v-model:value="tabValue" type="line" animated>
    <n-tab-pane name="intro" tab="可视化介绍">
      <img v-if="record.poster" :src="record.poster" class="max-h-320px" />
      <BrMarkdownViewer v-if="record.document" :text="record.document" />
      <div v-else>暂无介绍文档</div>
    </n-tab-pane>
    <n-tab-pane name="chart" tab="交互式图表">
    </n-tab-pane>
    <n-tab-pane name="inputs" tab="输入接口">
      <ChartFileKeyTable :data="record.filekeys" />
    </n-tab-pane>
    <n-tab-pane name="references" tab="引用的资源">
      <ChartReferences :chart="record" />
    </n-tab-pane>
  </n-tabs>
</template>
