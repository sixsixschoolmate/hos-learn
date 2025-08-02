<script lang="ts">
import type { ChartBrowserOptions, ChartBrowserScene } from './types';

const SCENE_SETTINGS: Record<string, SBRecord> = {
  default: {
    demoSelect: true,
    downloadDemo: true,
    uploadDemo: false,
  },
  edit_report: {
    demoSelect: false,
    downloadDemo: false,
    uploadDemo: false,
  },
  chart_detail: {
    demoSelect: true,
    downloadDemo: true,
    uploadDemo: true,
  },
  create_chart: {
    demoSelect: true,
    downloadDemo: false,
    uploadDemo: false,
  },
}
</script>

<script setup lang="ts">

interface Props {
  chart: BChart
  options: ChartBrowserOptions
}
const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'setup'): void
  (e: 'error'): void
}>();

const sceneSettings = computed(() => SCENE_SETTINGS[props.options.scene ?? 'default'] ?? SCENE_SETTINGS.default)
const failed = ref(false)

const onSetup = () => {
  failed.value = false
  emit('setup')
}
const onFailed = () => {
  failed.value = true
  emit('error')
}

const asyncComp = ref()
// const component = props.chart.category === 'vue' ? window.bs.chartLoaders[props.chart.name]() : undefined
// const transfer = props.chart.category === 'vue' ? window.bs.transfers[props.chart.name] : undefined


</script>

<template>
  <div>{{ props }}</div>
</template>
