<script setup lang="ts">
import { groupBy } from 'lodash'
import { getRequiredInject } from '@bios/utils/vue'
import ChartBindingListCard from './ChartBindingListCard.vue'

const _inject = <T>(key: string) => getRequiredInject<T>(key, 'ModuleChartBindingEditor')
const getChartList = _inject<() => Promise<BChart[]>>('getChartList')
const getChartInstance = _inject<(pk: number) => Promise<BChart>>('getChartInstance')
const getChartInputAdapterList = _inject<() => Promise<BChartInputAdapter[]>>('getChartInputAdapterList')

const props = defineProps<{ module: BModule }>()
const moduleOutputOptions = computed(() => props.module.outputs.map(d => ({ label: d.name, value: d.id })))

const groupBindings = async (bindings: BModuleChartBinding[]) => {
  const idList = [] as number[]
  const uuidList = [] as string[]
  const uuidSet = new Set<string>()
  const uuidMap = groupBy(bindings, d => {
    const uuid = d.chart.uuid
    if (!uuidSet.has(uuid)) {
      idList.push(d.chart.id)
      uuidList.push(uuid)
      uuidSet.add(uuid)
    }
    return uuid
  })

  const groupedBindings = uuidList.map(uuid => {
    const briefChart = pick(uuidMap[uuid][0].chart, ['id', 'uuid', 'name'])
    return {
      // 防呆: 确保没有多余的字段
      chart: briefChart as BChart,
      bindings: uuidMap[uuid].map<BModuleChartBinding>(d => ({
        chart: briefChart,
        chart_filekey: d.chart_filekey,
        chart_input_adapters: d.chart_input_adapters,
        module_output: d.module_output,
      }))
    }
  })

  // 获取完整的图表实例
  const charts = await Promise.all(idList.map(pk => getChartInstance(pk)))
  const chartDict = Object.fromEntries(charts.map(c => [c.uuid, c]))
  groupedBindings.forEach(d => { d.chart = chartDict[d.chart.uuid] })

  return groupedBindings
}

const { data: groupedResult } = useRequest(() => groupBindings(props.module.bindings))
const groupedList = toRef(groupedResult)

const { data: adapters } = useRequest(() => getChartInputAdapterList())
const adapterOptions = computed(() => adapters.value?.map(d => ({ label: d.name, value: d.id })) ?? [])

const { data: charts } = useRequest(() => getChartList())
const chartOptions = computed(() => charts.value?.map(d => ({ label: d.name, value: d.id })) ?? [])
const selectedChartId = ref<number>()

const removeGroup = (chartId: number) => {
  groupedList.value = groupedList.value?.filter(d => d.chart.id !== chartId)
}
const addGroup = async () => {
  if (!selectedChartId.value) return
  if (!groupedList.value) {
    groupedList.value = []
  }
  const chart = await getChartInstance(selectedChartId.value)
  groupedList.value = [...groupedList.value, { chart, bindings: [] }] // 触发更新
}
const updateGroup = (payload: BModuleChartBinding[], index: number) => {
  groupedList.value![index].bindings = payload
  groupedList.value = [...groupedList.value!] // 触发更新
}

const getValidatedData = async () => {
  for (const { bindings } of groupedList.value ?? []) {
    if (bindings.length === 0) {
      BIOS.$message.error("存在未绑定任何接口的图表，请删除后再保存")
      return Promise.reject()
    }
    for (const d of bindings) {
      if (!d.module_output.id || !d.chart_filekey.id) {
        BIOS.$message.error("存在未绑定完整信息的绑定，请检查后再保存")
        return Promise.reject()
      }
    }
  }
  const bindings = groupedList.value!.flatMap(d => d.bindings)
  return { bindings }
}
defineExpose({ getValidatedData })
</script>

<template>
  <div class="">
    <div class="fx-l sx-2">
      <n-text>关联新的图表</n-text>
      <n-select v-model:value="selectedChartId" :options="chartOptions" clearable filterable placeholder="选择一个图表进行关联"
        style="width: 300px;" />
      <n-button @click="addGroup">确定</n-button>
    </div>
    <div class="w-full mt-2 fx-l flex-wrap">
      <template v-for="{ chart, bindings }, index in groupedList" :key="chart.id">
        <ChartBindingListCard :chart="chart" :bindings="bindings" :output-options="moduleOutputOptions"
          :adapter-options="adapterOptions" class="mb-4 mr-4" @remove="removeGroup"
          @update-bindings="payload => updateGroup(payload, index)" />
      </template>
    </div>
  </div>
</template>
