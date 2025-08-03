<script setup lang="ts">
import { isString } from 'lodash'
import { computed, ref, watch } from 'vue'
import { NTag, NButton, NModal, NCard, type UploadFileInfo } from 'naive-ui'
import BrUploadOrInputFileList from './upload-or-input-file-list.vue'
import type { DirNode, FileTreeNode } from './types'
import { BrTooltip } from '../tooltip'

interface Props {
  modelValue: (UploadFileInfo | string)[] | undefined
  multiple: boolean
  allowInput?: boolean
  dir?: DirNode
  type?: 'file' | 'dir'
  getFiles: (path: (string | { source: string; depth: number })[]) => Promise<{ success: boolean; data: FileTreeNode }[]>
}
const props = withDefaults(defineProps<Props>(), {
  allowInput: true,
})
const emit = defineEmits(['update:modelValue'])

const show = ref(false)
const isSet = ref(false)
const items = ref<(UploadFileInfo | string)[]>(props.modelValue ? [...props.modelValue] : [])
watch(
  () => props.modelValue,
  v => (items.value = v ? [...v] : []),
  { deep: true }
)

const onUpdate = () => {
  isSet.value = true
  show.value = false
  emit('update:modelValue', [...items.value])
}

const closeItem = (index: number) => {
  items.value = items.value.filter((_d, i) => i !== index)
  emit('update:modelValue', [...items.value])
}

const dirMap: SARecord = {}
const display = (item: UploadFileInfo | string) => {
  if (isString(item)) {
    let path = item.includes(':') ? dirMap[item.split(':')[0]] + '/' + item.split(':')[1] : item
    if (path.endsWith('/')) path = path.slice(0, -1)
    const arr = path.split('/')
    return { tooltip: '远程文件: ' + path, label: arr[arr.length - 1] }
  } else {
    return { tooltip: '本地文件: ' + item.name, label: item.name }
  }
}

const isPlusShown = computed(() => {
  if (props.multiple) return true
  if (!isSet.value) return true
  if (items.value.length === 0) return true
  return false
})

watch(
  () => props.dir,
  () => {
    props.dir?.children.forEach(v => {
      if (v.path.includes(':')) dirMap[v.path.split(':')[0]] = v.name
    })
  },
  { deep: true, immediate: true }
)
</script>

<template>
  <div>
    <div class="w-full fx-l flex-wrap gap-2px">
      <template v-for="(item, index) in items" :key="index">
        <BrTooltip :content="display(item).tooltip">
          <n-tag type="success" closable @close="closeItem(index)">
            {{ display(item).label }}
          </n-tag>
        </BrTooltip>
      </template>
      <n-button v-show="isPlusShown" type="primary" size="small" @click="show = true">
        <i-mdi-add-bold />
      </n-button>
    </div>
    <n-modal v-model:show="show" display-directive="show">
      <n-card :class="`modal w-600px ${dir ? 'top-[-150px]' : ''}`">
        <BrUploadOrInputFileList v-model="items" :multiple="true" :allow-input="allowInput" :dir="dir" :type="type"
          :get-files="getFiles" @update="onUpdate" />
      </n-card>
    </n-modal>
  </div>
</template>
<style scoped>
.modal :deep(.n-tree-select-menu .n-tree) {
  max-height: 500px !important;
}
</style>
