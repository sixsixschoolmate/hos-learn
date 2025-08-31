<script setup lang="ts">
import { BrTooltip } from '../../tooltip'
import { BrFileSelect, type UploadedFile, type BrUploadedFileOrList, type BrFileSelectOption } from '../file-select'

interface Props extends BrFileSelectOption {
  value: BrUploadedFileOrList
  /** 目标元素是否可以移除 */
  removable?: (payload: { target: UploadedFile; list?: UploadedFile[]; index?: number }) => boolean
}
const props = withDefaults(defineProps<Props>(), {
  removable: (_: any) => true
})
const emit = defineEmits<{
  (e: "update:value", _1: BrUploadedFileOrList): void
}>()

const getCopiedValue = () => {
  if (isNil(props.value)) return props.multiple ? [] : null
  else return Array.isArray(props.value) ? [...props.value] : props.value
}
const targetFiles = ref(getCopiedValue())
const viewedTargetFiles = computed(() => {
  if (props.multiple) {
    return targetFiles.value as UploadedFile[]
  } else {
    const val = targetFiles.value as UploadedFile
    return isEmpty(val) ? [] : [val]
  }
})

const display = (item: UploadedFile) => {
  if (typeof item === 'string') {
    if (item.includes(":")) {
      let [volName, _, relpath] = item.split(":", 3)
      const pathParts = relpath.split('/')
      const filename = pathParts[pathParts.length - 1]
      return { tooltip: `数据卷文件: ${volName}:${relpath}`, label: filename }
    }
    else {
      const pathParts = item.split('/')
      const filename = pathParts[pathParts.length - 1]
      return { tooltip: '服务器文件: ' + item, label: filename }
    }
  } else {
    return { tooltip: '本地文件: ' + item.name, label: item.name }
  }
}

const showModal = ref(false)
const showAddButton = computed(() => {
  if (props.multiple) return true
  // if (!isSet.value) return true
  if (isEmpty(targetFiles.value)) return true
  return false
})

const onRemove = (index: number) => {
  if (props.multiple) {
    const list = targetFiles.value as UploadedFile[]
    if (props.removable({ target: list[index], list, index })) {
      list.splice(index, 1)
      emit('update:value', [...list])
    }
  }
  else {
    const target = targetFiles.value as UploadedFile
    if (props.removable({ target })) {
      targetFiles.value = null
      emit('update:value', null)
    }
  }
}

const onUpdate = (data: UploadedFile | UploadedFile[] | null) => {
  // isSet.value = true
  showModal.value = false
  emit('update:value', data)
}

</script>

<template>
  <div>
    <div class="w-full fx-l flex-wrap gap-4px">
      <template v-for="(tf, index) in viewedTargetFiles" :key="index">
        <BrTooltip :content="display(tf).tooltip">
          <n-tag type="info" closable @close="onRemove(index)">
            {{ display(tf).label }}
          </n-tag>
        </BrTooltip>
      </template>
      <n-button v-show="showAddButton" type="primary" size="small" @click="showModal = true">
        <i-mdi-add-bold />
      </n-button>
    </div>
    <n-modal v-model:show="showModal" display-directive="show">
      <!-- <n-card :class="`modal w-600px ${dir ? 'top-[-150px]' : ''}`"> -->
      <n-card class="modal w-600px">
        <span>为该输入参数指定输入，你可以</span>
        <BrFileSelect v-model:value="targetFiles" :multiple="multiple" :uploadable="uploadable" :inputable="inputable"
          :selectable="selectable" :tree-options="treeOptions" @update="onUpdate" />
      </n-card>
    </n-modal>
  </div>
</template>

<style scoped>
.modal :deep(.n-tree-select-menu .n-tree) {
  max-height: 500px !important;
}
</style>