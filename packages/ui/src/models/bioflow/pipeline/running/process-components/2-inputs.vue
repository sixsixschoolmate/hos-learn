<script setup lang="ts">
import { useElementSize } from '@vueuse/core'
import { useDevMode, useSettableRef } from '@bios/utils/vue'
import { isValidJsVariableName } from '@bios/utils/form'

import type { FileRow, FeedInfo, BrFileTreeSelectProps } from './input-views'
import { UiView, CsvView, JsonView, K_MERGE, K_PLACEHOLDER } from './input-views'

type VT = { files: FileRow[] }
const props = defineProps<{
  value: VT
  feeds: FeedInfo[]
  volumeTreeOptions?: BrFileTreeSelectProps
}>()
const emit = defineEmits<{
  (e: 'update:value', v: VT): void
}>()
const { volumeTreeOptions } = props // static

const { data: files, setData: setFiles } = useSettableRef(() => {
  return props.value.files ??
    props.feeds.filter(f => f.type === 'merge').map(f => ({
      Repeat: K_MERGE, Feed: f.name, FilePath: K_PLACEHOLDER
    }))
})
watch([() => props.value.files, () => props.feeds], setFiles)

const editMode = useLocalStorage("bios-pipeline-run-input-mode", "ui")
const editComponents: SARecord = { ui: UiView, csv: CsvView, json: JsonView }
const editComponentExtraProps = ref<any>({
  ui: { volumeTreeOptions },
  csv: { tsv: false }
})

const containerInst = ref()
const { height: height } = useElementSize(containerInst)

const newSampleName = ref('')
const createNewSample = () => {
  if (!isValidJsVariableName(newSampleName.value)) {
    BIOS.$message.error("无效的样本名称")
    return
  }
  const rows = props.feeds.filter(f => f.type === 'repeat').map(f => ({
    Repeat: newSampleName.value, Feed: f.name, FilePath: K_PLACEHOLDER
  }))
  files.value.push(...rows)
  newSampleName.value = ''
}

const { isDevMode } = useDevMode()
const validate = async () => {
  // validate: 开发模式下不验证路径是否有效
  if (!isDevMode.value) {
    for (const row of files.value) {
      const txt = JSON.stringify(row)
      if (txt.includes(K_PLACEHOLDER)) {
        return Promise.reject(`步骤 2 未就绪: ${K_PLACEHOLDER} 是默认添加的路径占位符，你必须将它们替换成具体的文件路径！`)
      }
    }
  }
  // emit
  const proxy = props.value
  proxy.files = files.value
  emit('update:value', proxy)
  return Promise.resolve(true)
}
defineExpose({ validate })
</script>

<template>
  <div class="h-full">
    <!-- header -->
    <div class="fx-b h-35px">
      <div class="fx-l sx-4">
        <n-radio-group v-model:value="editMode">
          <n-radio-button value="ui">UI 视图</n-radio-button>
          <n-radio-button value="csv">CSV 视图</n-radio-button>
          <n-radio-button value="json">JSON 视图</n-radio-button>
        </n-radio-group>
        <div v-show="editMode === 'csv'">
          <n-checkbox v-model:checked="editComponentExtraProps.csv.tsv">使用制表符</n-checkbox>
        </div>
      </div>
      <div class="fx-r sx-2">
        <n-text class="text-nowrap">新建样本</n-text>
        <n-input v-model:value="newSampleName" clearable placeholder="输入样本名称" class="w-150px!"></n-input>
        <n-button type="primary" @click="createNewSample">确定</n-button>
      </div>
    </div>
    <!-- body: 不同编辑器视图 -->
    <div ref="containerInst" class="mt-1 w-full h-[calc(100%-35px)]">
      <template v-for="k in Object.keys(editComponents)" :key="k">
        <component :is="editComponents[k]" v-show="editMode === k" v-model:value="files" :height="height"
          v-bind="editComponentExtraProps[k]" />
      </template>
    </div>
  </div>
</template>
