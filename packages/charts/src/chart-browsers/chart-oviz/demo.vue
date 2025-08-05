<script setup lang="ts">
// 基于 chart 渲染可视化浏览组件（含图片导出和设置菜单）
import { BrTooltip } from '@bios/ui-br'
import BaseViewer from './generic.vue'
import { usePreRender } from './utils/prerender'
import { useDemoData } from '../utils/use-demo-data'

const props = withDefaults(defineProps<{
  chart: BChart;
  options: ChartOptions
  ovid?: () => string;
}>(), {
  ovid: () => 'OVIZ_' + Math.random().toString(36).substring(2, 10).toUpperCase()
})

const emit = defineEmits<{
  (e: 'setup', _1: any): void
  (e: 'error', _1: any): void
}>()

const { chart } = toRefs(props)

const isOvizError = ref(false)
const onSetup = (_1: any) => { isOvizError.value = false; emit('setup', _1) }
const onError = (_1: any) => { isOvizError.value = true; emit('error', _1) }
const { prepared, run: preRender } = usePreRender(props.chart)

const el = ref()
const renderAsyc = async () => {
  if (el.value) {
    await preRender()
    el.value.render()
  }
}

const { demoDataOptions, activedemoDataIndex, activeDemoData, downloadActiveDemoData } = useDemoData(chart)

// 当切换测试数据集或修改测试数据集时，实时更新 chosen_file_paths
const userStore = window.oviz.$useCurrentUserStore() // 这是一个不太优雅的依赖，实际上这个组件可能不需要用到用户相关的数据
const fkqdict = computed(() => Object.fromEntries(props.chart.filekeys.map(d => [d.filekey, d])))
watch([activedemoDataIndex, activeDemoData], ([newIndex, _1], [oldIndex, _2]) => {
  if (typeof newIndex !== 'number') return
  const urldata = Object.fromEntries(activeDemoData.value
    .datasets.filter(x => x.filekey)
    .map(({ filekey: fk, files: fs }) => {
      const fkd = fkqdict.value[fk]
      const res = fkd.multiple
        ? fs.map(str => ({ url: URL.createObjectURL(new Blob([str])) }))
        : { url: URL.createObjectURL(new Blob([fs.length > 0 ? fs[0] : ''])) }
      return [fk, res]
    })
  )
  userStore.setChosenFilePathsURL(urldata, '')
  // 只在用户手动切换时渲染
  if (!isNil(oldIndex)) nextTick(renderAsyc)
},
  { deep: true, immediate: true }
)

const styles = computed(() => ({
  root: { marginTop: props.options.toolboxPosition === 'inner' ? '50px' : '0' },
  toolbox: { top: props.options.toolboxPosition === 'inner' ? `-${props.options.toolboxOuterOffset}px` : 0 },
  demo_data: { top: props.options.toolboxPosition === 'inner' ? 0 : `-${props.options.toolboxOuterOffset}px` }

}))

const setSize = (w?: number, h?: number) => { el.value?.setSize(w, h) }
defineExpose({ renderAsyc, setSize, getOvid: () => el.value?.getOvid() })
</script>

<template>
  <div class="oviz-chart relative" :style="styles.root">
    <div class="absolute z-1 flex justify-between mr-86px" :style="styles.toolbox">
      <div class="absolute fx-l sx-2 z-999" :style="styles.demo_data">
        <BrTooltip content="选择预设的示例数据集用于绘图" v-if="options.showDemoDataSelectionButton && demoDataOptions.length > 0">
          <n-select v-model:value="activedemoDataIndex" :options="demoDataOptions" class="w-200px" />
        </BrTooltip>
        <BrTooltip v-if="options.showDemoDataDownloadButton" content="下载当前选择的示例数据集到本地">
          <n-button :disabled="isOvizError" @click="downloadActiveDemoData"><i-ic-outline-download /></n-button>
        </BrTooltip>
        <slot name="left-toolbox"></slot>
      </div>
    </div>
    <!-- 每次调用 preRender 会重新渲染和挂载 OvizVisualizer 节点 -->
    <template v-if="prepared">
      <BaseViewer ref="el" :ovid="ovid()" :data="chart" :options="options" @setup="onSetup" @error="onError">
        <template #right-toolbox>
          <slot name="right-toolbox"></slot>
        </template>
      </BaseViewer>
    </template>
  </div>
</template>
