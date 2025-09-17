<script setup lang="ts">
import { useElementSize } from '@vueuse/core'

import { BrTooltip } from '@bios/ui-br'
import { isTestMode, useInstRef } from '@bios/utils/vue'
import { isValidJsVariableName } from '@bios/utils/form'

import UiView from './views/1-ui.vue'
import CsvView from './views/2-csv.vue'
import JsonView from './views/3-json.vue'
import { useFileRowStore, type Props } from './views/store'
import { K_PLACEHOLDER } from './views'

const props = defineProps<Props>()
const emit = defineEmits<{ (e: 'update:files', v: BFileRow[]): void }>()
const emitFiles = (fs: BFileRow[]) => { emit('update:files', [...fs]) }

const store = useFileRowStore()
const initStore = () => store.init(props, emitFiles)

onMounted(initStore)
watch(() => props.feeds, () => { store.feeds = [...props.feeds] }, { deep: true })
watch(() => props.files, () => { store.files = [...props.files] }, { deep: true })

const editComponents: SARecord = { ui: UiView, csv: CsvView, json: JsonView }
const editComponentExtraProps = ref<any>({ csv: { tsv: false } })

const instList = ref<{ [key: string]: any }>({})
const onReset = () => { instList.value[store.editingMode].reset() }

const containerInst = useInstRef('containerInst', HTMLDivElement)
const { height } = useElementSize(containerInst)

const newRepeat = ref('')
const addNewRepeat = () => {
  if (!isValidJsVariableName(newRepeat.value)) {
    BIOS.$message.error("无效的样本名称")
    return
  }
  const rows = props.feeds.filter(f => f.type === 'repeat').map(f => ({
    Repeat: newRepeat.value, Feed: f.name, FilePath: K_PLACEHOLDER
  }))
  store.files = [...store.files, ...rows]
  newRepeat.value = ''
  store.emit()
}

const validate = async () => {

  const raiseError = (msg: string) => {
    store.editingError = msg
    return Promise.reject(msg)
  }

  // validate: 开发模式下不验证路径是否有效
  if (!isTestMode()) {
    for (const row of store.files) {
      const txt = JSON.stringify(row)
      if (txt.includes(K_PLACEHOLDER)) {
        return raiseError(`${K_PLACEHOLDER} 是默认添加的路径占位符，你必须将它们替换成具体的文件路径`)
      }
    }
  }

  return Promise.resolve(true)
}
defineExpose({ validate })
</script>

<template>
  <div class="h-full">
    <!-- header -->
    <div class="fx-b h-35px">
      <div class="fx-l sx-4">
        <n-radio-group v-model:value="store.editingMode" :disabled="store.hasEditingError">
          <n-radio-button value="ui">UI 视图</n-radio-button>
          <n-radio-button value="csv">CSV 视图</n-radio-button>
          <n-radio-button value="json">JSON 视图</n-radio-button>
        </n-radio-group>
        <BrTooltip content="重置到最近一次格式正确的版本">
          <n-button type="warning" size="small" @click="onReset">重置</n-button>
        </BrTooltip>
        <div v-show="store.editingMode === 'csv'">
          <n-checkbox v-model:checked="editComponentExtraProps.csv.tsv" :disabled="store.hasEditingError">
            使用制表符
          </n-checkbox>
        </div>
        <div v-if="store.hasEditingError">
          <n-text type="error">{{ store.editingError }}</n-text>
        </div>
      </div>
      <div class="fx-r sx-2">
        <n-text class="text-nowrap">新建样本</n-text>
        <n-input v-model:value="newRepeat" clearable placeholder="输入样本名称" class="w-150px!"></n-input>
        <n-button type="primary" @click="addNewRepeat">确定</n-button>
      </div>
    </div>
    <!-- body: 不同编辑器视图 -->
    <div ref="containerInst" class="mt-1 w-full h-[calc(100%-35px)]">
      <template v-for="k in Object.keys(editComponents)" :key="k">
        <component :ref="(el: any) => { instList[k] = el }" :is="editComponents[k]" v-show="store.editingMode === k"
          :height="height" v-bind="editComponentExtraProps[k]" />
      </template>
    </div>
  </div>
</template>
