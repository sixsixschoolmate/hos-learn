<script setup lang="ts">
import { computed, ref } from 'vue'
import { BrTooltip } from '../../tooltip'
import { BrFileSelect, type UploadedFile } from '../file-select'

const props = defineProps<{
  value: UploadedFile[]
  multiple: boolean
  allowInput: boolean
}>()
const emit = defineEmits<{ (e: "update:value", _1: UploadedFile[]): void }>()

const uploadedFiles = ref<UploadedFile[]>(props.value ? [...props.value] : [])

const dirMap: SARecord = {}
const display = (item: UploadedFile) => {
  if (typeof item === 'string') {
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
  // if (!isSet.value) return true
  if (uploadedFiles.value.length === 0) return true
  return false
})

const show = ref(false)

const closeItem = (index: number) => {
  uploadedFiles.value = uploadedFiles.value.filter((_d, i) => i !== index)
  emit('update:value', [...uploadedFiles.value])
}

const onUpdate = () => {
  // isSet.value = true
  show.value = false
  emit('update:value', [...uploadedFiles.value])
}

</script>

<template>
  <div>
    <div class="w-full fx-l flex-wrap gap-2px">
      <template v-for="(item, index) in uploadedFiles" :key="index">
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
      <!-- <n-card :class="`modal w-600px ${dir ? 'top-[-150px]' : ''}`"> -->
      <n-card class="modal w-600px">
        <BrFileSelect v-model:value="uploadedFiles" :multiple="true" :inputable="allowInput" @update="onUpdate" />
      </n-card>
    </n-modal>
  </div>
</template>

<style scoped>
.modal :deep(.n-tree-select-menu .n-tree) {
  max-height: 500px !important;
}
</style>