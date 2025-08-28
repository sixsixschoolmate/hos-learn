<script setup lang="ts">
import { type UploadFileInfo } from 'naive-ui'

import { BrSubmitButton } from '../../buttons'
import { BrInfoText } from '../../text'
import { BrFileTreeSelect } from '../file-tree-select'

import type { UploadedFile, BrUploadedFileOrList, BrFileSelectOption } from './typing'

interface Props extends BrFileSelectOption { value: BrUploadedFileOrList }
const props = withDefaults(defineProps<Props>(), {
  uploadable: true,
  inputable: true,
  selectable: false
})
const emit = defineEmits<{
  (e: "update:value", _: BrUploadedFileOrList): void
  (e: "update", _: BrUploadedFileOrList): void
}>()

const getCopiedValue = () => {
  if (isNil(props.value)) return props.multiple ? [] : null
  else return Array.isArray(props.value) ? [...props.value] : props.value
}
/** 最终文件列表，它可能是一个字符串或者文件对象，也可能是字符串或者文件对象的数组，这取决于multiple的值。
 * 字符串对应文件树选择器选中的节点 key 值，或者输入的文件路径；
 * 文件对象对应上传的文件信息。 */
const targetFiles = ref<BrUploadedFileOrList>(getCopiedValue())
watch(
  () => props.multiple ? (props.value as UploadedFile[]).length : props.value,
  () => { targetFiles.value = getCopiedValue() }
)

// 本地文件上传组件
const uploadedList = ref<UploadFileInfo[]>([])

// 文件路径输入组件
const inputedList = ref('')
const getInputedList = () => {
  const text = inputedList.value.trim()
  if (text) {
    // 输入的所有非空白行，每一行将被解析成一个文件路径
    const rows = text.split('\n').map(s => s.trim()).filter(s => s !== '')
    return rows
  } else return []
}

// 文件树选择器
/** 文件树选择器上一次选中的节点 key list */
// let prevSelectedList: string[] = []
const selectedList = ref<string | string[] | null>(props.multiple ? [] : null)
// const onUpdateSelectedList = () => {
//   if (!selectedList.value) return
//   prevSelectedList.forEach(v => {
//     if (selectedList.value.includes(v)) return
//     const index = targetFiles.value.indexOf(v)
//     if (index !== -1) targetFiles.value.splice(index, 1)
//   })
//   if (props.multiple) (selectedList.value as string[]).forEach(x => !targetFiles.value.includes(x) && targetFiles.value.push(x))
//   else if (targetFiles.value.length === 0) targetFiles.value.push(selectedList.value as string)
//   prevSelectedList = props.multiple ? (selectedList.value as string[]) : [selectedList.value as string]
//   emit('update:value', [...targetFiles.value])
//   if (!props.multiple) emit('update')
// }
// watch(targetFiles, () => {
//   if (props.multiple) {
//     const targets = targetFiles.value as UploadedFile[]
//     prevSelectedList.forEach(prev => {
//       if (targets.includes(prev)) return
//       const index = selectedList.value.indexOf(prev)
//       if (index !== -1) {
//         if (Array.isArray(selectedList.value)) selectedList.value.splice(index, 1)
//         else selectedList.value = ''
//       }
//     })
//   }
// }, { deep: true })

// 手动刷新 BrFileTreeSelect 的状态
const KEY = ref(1)

// 点击确定按钮时计算最终文件或者文件列表 
const onSubmit = () => {
  // 多选模式下，合并三个输入组件的文件列表
  if (props.multiple) {
    const targets = targetFiles.value as UploadedFile[]
    if (props.uploadable) {
      targets.push(...uploadedList.value)
      uploadedList.value = []
    }
    if (props.inputable) {
      targets.push(...getInputedList())
      inputedList.value = ""
    }
    if (props.selectable) {
      targets.push(...selectedList.value as string[])
      selectedList.value = []
    }
    emit('update:value', [...targets])
    emit('update', [...targets])
  }
  // 单选模式下，只取一个组件的一个文件
  else {
    const getValue = () => {
      if (props.uploadable && uploadedList.value.length > 0) {
        return uploadedList.value[0]
      }
      if (props.inputable) {
        const inputed = getInputedList()
        if (inputed.length > 0) return inputed[0]
      }
      if (props.selectable) {
        const selected = (selectedList.value) as string | null
        if (selected) return selected
      }
      return ''
    }

    targetFiles.value = getValue()
    if (props.uploadable) uploadedList.value = []
    if (props.inputable) inputedList.value = ""
    if (props.selectable) selectedList.value = null

    emit('update:value', targetFiles.value)
    emit('update', targetFiles.value)
  }
  KEY.value++
}
</script>

<template>
  <div class="w-full">
    <template v-if="uploadable">
      <p>
        <n-text type="info">上传本地文件</n-text>
      </p>
      <n-upload v-model:file-list="uploadedList" :multiple="multiple">
        <n-upload-dragger>
          <div>
            <i-clarity-upload-line class="w-48px h-48px" />
          </div>
          <n-text style="font-size: 12px">点击或者拖动文件到该区域来上传</n-text>
        </n-upload-dragger>
      </n-upload>
    </template>

    <template v-if="inputable">
      <p>或者
        <br-info-text tooltip="当以容器方式启动 TGRPC 服务时，此路径指的是容器内部文件系统的路径，而非主系统中的文件路径">
          <n-text type="info">直接输入文件路径 <i-material-symbols-light-help-outline /></n-text>
        </br-info-text>
      </p>
      <n-input v-if="inputable" v-model:value="inputedList" :type="multiple ? 'textarea' : 'text'"
        :placeholder="`在此输入文件路径${multiple ? ' (一行一个路径)' : ''}`" />
    </template>

    <template v-if="selectable && treeOptions">
      <p>也可以 <n-text type="info">选择云盘或者数据卷文件</n-text></p>
      <BrFileTreeSelect :key="KEY.toString()" v-model:value="selectedList" v-bind="treeOptions" :multiple="multiple"
        placeholder="选择文件路径" />
    </template>

    <BrSubmitButton text="确定" @click="onSubmit" />
  </div>
</template>
