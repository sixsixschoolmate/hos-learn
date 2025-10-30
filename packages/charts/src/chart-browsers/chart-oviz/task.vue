<script setup lang="ts">
import { uniq, zip } from 'lodash'
import { getInject, useInstRef } from '@bios/utils/vue'
import BaseViewer from './generic.vue'
import { usePreRender } from './utils/prerender'

const getSubtaskFileLink = getInject<(pk: number, relpath: string) => Promise<string>>('getSubtaskFileLink', {
  message: 'SubtaskFiles 必须在提供 getSubtaskFileLink 的组件内使用',
})

const props = withDefaults(
  defineProps<{
    subtask: BSubtask
    chart: BChart
    options: ChartOptions
    ovid?: () => string
  }>(),
  {
    ovid: () => 'OVIZ_' + Math.random().toString(36).substring(2, 10).toUpperCase(),
  }
)

const emit = defineEmits<{
  (e: 'setup', _1: any): void
  (e: 'error', _1: any): void
}>()

const { subtask, chart } = toRefs(props)

const isOvizError = ref(false)
const onSetup = (_1: any) => { isOvizError.value = false; emit('setup', _1) } // prettier-ignore
const onError = (_1: any) => { isOvizError.value = true;  emit('error', _1) } // prettier-ignore
const { prepared, run: preRender } = usePreRender(props.chart)

const viewerInstRef = useInstRef('viewerInstRef', BaseViewer)
const renderAsyc = async () => {
  if (viewerInstRef.value) {
    await preRender()
    viewerInstRef.value.render()
  }
}

const getChartInputData = async () => {
  // 按 filekey 对 bindings 分组
  const groupedByFk = {} as Record<string, { meta: BChartFileKey; outputs: BModuleOutput[] }>
  for (const bd of subtask.value.module.bindings) {
    if (bd.chart.id === props.chart.id) {
      const fk = bd.chart_filekey as BChartFileKey
      if (!groupedByFk[fk.filekey]) {
        groupedByFk[fk.filekey] = { meta: fk, outputs: [] }
      }
      groupedByFk[fk.filekey].outputs.push(bd.module_output)
    }
  }
  type Item = { url: string }
  const outputKeyList = uniq(Object.values(groupedByFk).map(d => d.outputs.map(x => x.name)).flat()) // prettier-ignore
  const outputPathList = await Promise.all(outputKeyList.map(k => getSubtaskFileLink(subtask.value.id, `output=${k}`)))
  const outputPathDict = Object.fromEntries(zip(outputKeyList, outputPathList))
  const chartInputData: Record<string, Item | Item[]> = Object.fromEntries(
    Object.entries(groupedByFk).map(([fk, { meta, outputs }]) => {
      if (meta.multiple) return [fk, outputs.map(d => ({ url: outputPathDict[d.name] }))]
      else return [fk, { url: outputPathDict[outputs[0].name] }]
    })
  )
  return chartInputData
}

getChartInputData().then(data => { userStore.setChosenFilePathsURL(data, '') }) // prettier-ignore

// 当切换测试数据集或修改测试数据集时，实时更新 chosen_file_paths
const userStore = BIOS.pinia.useCurrentUserStore() // 这是一个不太优雅的依赖，实际上这个组件可能不需要用到用户相关的数据

const styles = computed(() => ({
  root: { marginTop: props.options.toolboxPosition === 'inner' ? '50px' : '0' },
  toolbox: { top: props.options.toolboxPosition === 'inner' ? `-${props.options.toolboxOuterOffset}px` : 0 },
  demo_data: { top: props.options.toolboxPosition === 'inner' ? 0 : `-${props.options.toolboxOuterOffset}px` },
}))

const setSize = (w?: number, h?: number) => { viewerInstRef.value?.setSize(w, h) } // prettier-ignore
defineExpose({ renderAsyc, setSize, getOvid: () => viewerInstRef.value?.getOvid() })
</script>

<template>
  <div class="oviz-chart relative" :style="styles.root">
    <div class="absolute z-1 flex justify-between mr-86px" :style="styles.toolbox">
      <div class="absolute fx-l sx-2 z-999" :style="styles.demo_data">
        <slot name="left-toolbox"></slot>
      </div>
    </div>
    <!-- 每次调用 preRender 会重新渲染和挂载 OvizVisualizer 节点 -->
    <template v-if="prepared">
      <BaseViewer ref="viewerInstRef" :ovid="ovid()" :data="chart" :options="options" @setup="onSetup" @error="onError">
        <template #right-toolbox>
          <slot name="right-toolbox"></slot>
        </template>
      </BaseViewer>
    </template>
  </div>
</template>
