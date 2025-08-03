<script setup lang="ts">
import { ref, watch } from 'vue'
import { NButton, NInput, NUpload, NUploadDragger, UploadFileInfo } from 'naive-ui'
import { BrFileTreeSelect } from '../file-tree-browser'
import { computedRef } from '@bios/utils/vue'
import { BrInfoText } from '../text'
import { FileTreeNode, DirNode } from './types'

interface Props {
  modelValue: (UploadFileInfo | string)[] | undefined
  multiple: boolean
  allowInput: boolean
  dir?: DirNode
  type?: 'file' | 'dir'
  getFiles: (path: (string | { source: string; depth: number })[]) => Promise<{ success: boolean; data: FileTreeNode }[]>
}
const props = defineProps<Props>()
const emit = defineEmits(['update:modelValue', 'update'])

let oldPaths: string[] = []
const items = computedRef<(UploadFileInfo | string)[]>(() => (props.modelValue ? [...props.modelValue] : []))
watch(
  () => items.value,
  () => {
    oldPaths.forEach(v => {
      if (items.value.includes(v)) return
      const index = filePaths.value.indexOf(v)
      if (index !== -1) {
        if (Array.isArray(filePaths.value)) filePaths.value.splice(index, 1)
        else filePaths.value = ''
      }
    })
  },
  { deep: true }
)

const fileList = ref<UploadFileInfo[]>([])
const filePaths = ref<string | string[]>(props.multiple ? [] : '')
const inputPaths = ref('')
const close = () => {
  fileList.value = []
  inputPaths.value = ''
  emit('update:modelValue', [...items.value])
  emit('update')
}

const onFileListUpdate = () => {
  const fs = fileList.value
  if (props.multiple) fs.forEach(x => items.value.push(x))
  else if (fs.length > 0) items.value.push(fs[0])
  close()
}

const onFilePathsUpdate = () => {
  if (!filePaths.value) return
  oldPaths.forEach(v => {
    if (filePaths.value.includes(v)) return
    const index = items.value.indexOf(v)
    if (index !== -1) items.value.splice(index, 1)
  })
  if (props.multiple) (filePaths.value as string[]).forEach(x => !items.value.includes(x) && items.value.push(x))
  else if (items.value.length === 0) items.value.push(filePaths.value as string)
  oldPaths = props.multiple ? (filePaths.value as string[]) : [filePaths.value as string]
  emit('update:modelValue', [...items.value])
  if (!props.multiple) emit('update')
}
const onInputPathsUpdate = () => {
  if (inputPaths.value === '') {
    close()
    return
  }
  const arr = inputPaths.value.split('\n').filter(x => x !== '')
  if (props.multiple) arr.forEach(x => !items.value.includes(x) && items.value.push(x))
  else if (items.value.length === 0) items.value.push(arr[0])
  close()
}
</script>

<template>
  <p>
    为该输入参数指定输入，你可以
    <n-text type="info">上传本地文件</n-text>
  </p>
  <n-upload v-model:file-list="fileList" :multiple="multiple" @update-file-list="onFileListUpdate">
    <n-upload-dragger>
      <div>
        <i-clarity-upload-line class="w-48px h-48px" />
      </div>
      <n-text style="font-size: 12px">点击或者拖动文件到该区域来上传</n-text>
    </n-upload-dragger>
  </n-upload>
  <template v-if="dir && type">
    <p>
      也可以
      <n-text type="info">选择云盘或者数据卷文件</n-text>
    </p>
    <BrFileTreeSelect v-model:value="filePaths" :dir="dir" :type="type" :multiple="multiple" placeholder="选择文件路径"
      :get-files="getFiles" @update:value="onFilePathsUpdate" />
  </template>
  <p>
    或者
    <br-info-text tooltip="当以容器方式启动 TGRPC 服务时，此路径指的是容器内部文件系统的路径，而非主系统中的文件路径">
      <n-text type="info">
        直接输入文件路径
        <i-material-symbols-light-help-outline />
      </n-text>
    </br-info-text>
  </p>
  <n-input v-if="allowInput" v-model:value="inputPaths" :type="multiple ? 'textarea' : 'text'"
    :placeholder="`在此输入文件路径${multiple ? ' (一行一个路径)' : ''}`" />
  <div class="fx-c mt-4">
    <n-button type="primary" @click="onInputPathsUpdate">确定</n-button>
  </div>
</template>
