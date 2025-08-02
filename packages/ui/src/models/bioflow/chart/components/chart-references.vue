<script setup lang="ts">
import { NButton, type DataTableColumn } from 'naive-ui';

const props = defineProps<{ chart: BChart }>()
const { preloads, components } = props.chart

const preloadColumns: DataTableColumn<BChartPreload>[] = [
  { title: 'ID', key: 'id' },
  {
    title: '脚本名称', key: 'name',
    render: row => h(NButton, {
      text: true,
      onClick: () => BIOS.open({ name: "/chart-preloads/[pk]", params: { pk: row.id } })
    }, () => row.name)

  },
]

const componentColumns: DataTableColumn<BChartComponent>[] = [
  { title: 'ID', key: 'id' },
  {
    title: '组件名称', key: 'name',
    render: row => h(NButton, {
      text: true,
      onClick: () => BIOS.open({ name: "/chart-components/[pk]", params: { pk: row.id } })
    }, () => row.name)

  },
]
</script>

<template>
  <div class="sy-2">
    <div>脚本：</div>
    <n-data-table v-if="preloads.length > 0" :bordered="false" :columns="preloadColumns" :data="preloads"
      :single-line="false" />
    <div>组件：</div>
    <n-data-table v-if="components.length > 0" :bordered="false" :columns="componentColumns" :data="components"
      :single-line="false" />
  </div>
</template>
