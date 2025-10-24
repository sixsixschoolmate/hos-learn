<script setup lang="ts">
interface Props {
  chart: BChart;
  bindings: BModuleChartBinding[];
  outputOptions: { label: string; value: number }[];
  adapterOptions: { label: string; value: number }[];
}
const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'update:bindings', bindings: BModuleChartBinding[]): void
  (e: 'update-bindings', bindings: BModuleChartBinding[]): void
  (e: 'remove', chartId: number): void
}>()
// const bindings = toRef(props, 'bindings')
const bindings = ref(props.bindings.map(d => ({
  module_output_id: d.module_output.id,
  chart_filekey_id: d.chart_filekey.id,
  chart_input_adapter_ids: d.chart_input_adapters.map(a => a.id),
})))

const moduleOutput = ref<number>()
if (props.outputOptions.length === 1) moduleOutput.value = props.outputOptions[0].value

const chartInput = ref<number>()
const chartInputOptions = props.chart.filekeys.map(d => ({ label: d.filekey, value: d.id }))
if (props.chart.filekeys.length === 1) chartInput.value = chartInputOptions[0].value
const chartInputMetadata = Object.fromEntries(props.chart.filekeys.map(d => [d.id, d]))

const adapters = ref<number[]>([])

const maxBindingCount = props.chart.filekeys.length * props.outputOptions.length
const createBinding = () => {
  if (bindings.value.length >= maxBindingCount) {
    BIOS.$message.error("已达到最大绑定数量")
    return
  }
  bindings.value = [
    ...bindings.value,
    {
      chart_filekey_id: chartInput.value!,
      chart_input_adapter_ids: adapters.value,
      module_output_id: moduleOutput.value!,
    }
  ]
}
const removeBinding = (index: number) => {
  bindings.value.splice(index, 1)
}

const deChange = debounce(() => {
  const payload = bindings.value.map(d => ({
    chart_filekey: { id: d.chart_filekey_id } as BChartFileKey,
    chart_input_adapters: d.chart_input_adapter_ids.map(id => ({ id } as BChartInputAdapter)),
    module_output: { id: d.module_output_id } as BModuleOutput,
    chart: props.chart,
  }))
  emit('update:bindings', payload)
  emit('update-bindings', payload)
}, 200)
watch(bindings, deChange, { deep: true })
</script>

<template>
  <n-card embedded :title="chart.name" closable @close="emit('remove', chart.id)">
    <template #header-extra>
      <n-button size="small" type="primary" @click="createBinding">+</n-button>
    </template>
    <template v-for="(binding, index) in bindings" :key="index">
      <div class="w-full fx-l sx-2 text-nowrap mb-2">
        <n-text>模块输出</n-text>
        <n-select v-model:value="binding.module_output_id" :options="outputOptions" clearable
          :multiple="chartInputMetadata[binding.chart_filekey_id]?.multiple" placeholder="" class="w-400px" />
        <n-text>图表输入</n-text>
        <n-select v-model:value="binding.chart_filekey_id" :options="chartInputOptions" clearable placeholder=""
          class="w-400px" />
        <n-text>数据转换器</n-text>
        <n-select v-model:value="binding.chart_input_adapter_ids" :options="adapterOptions" clearable multiple
          filterable placeholder="" />
        <n-button size="small" type="error" @click="removeBinding(index)">-</n-button>
      </div>
    </template>
  </n-card>
</template>
