<script setup lang="ts">
import { h, ref } from 'vue'
import { TreeSelectOption, NTreeSelect } from 'naive-ui'
import { computedRef } from '@bios/utils/vue'
import { DirNode, FileTreeNode } from './types'

const props = defineProps<{
  value: string | string[]
  dir: DirNode
  type: 'file' | 'dir'
  multiple?: boolean
  getFiles: (path: (string | { source: string; depth: number })[]) => Promise<{ success: boolean; data: FileTreeNode }[]>
}>()
const emit = defineEmits(['update:value'])

const filePath = computedRef<string | string[]>(() => props.value)
const options = ref<TreeSelectOption[]>(props.dir.children.map(v => ({ label: v.name, key: v.path, isLeaf: v.type !== 'dir', data: v })))

const loadFiles = async (option: TreeSelectOption) => {
  const dir = option.data as DirNode
  let prefix = ''
  if (dir.path.includes(':')) prefix = dir.path.split(':')[0]
  let res: any
  try {
    res = await props.getFiles([{ source: dir.path, depth: 1 }])
    if (res[0].success) {
      dir.children = (res[0].data as DirNode).children
      option.children = (res[0].data as DirNode).children.map(v => {
        v.path = prefix ? `${prefix}:${v.path}` : v.path
        return { label: v.name, key: v.path, isLeaf: v.type !== 'dir', data: v }
      })
      if (props.type === 'dir') option.children = option.children!.filter(v => (v.data as DirNode).type === 'dir')
      option.isLeaf = option.children.length === 0
      option.disabled = props.type === 'file' && option.children.length === 0
    }
  } catch (e) {
    option.disabled = true
    option.children = []
    expandKeys.value = expandKeys.value.filter(v => v !== option.key)
  }
}

const expandKeys = ref<string[]>([])
const renderLabel = (info: { option: TreeSelectOption; checked: boolean; selected: boolean }) => {
  return h(
    'div',
    {
      style: { cursor: 'pointer' },
      onClick: async () => {
        const node = info.option.data as FileTreeNode
        if (node.type === 'file') return
        const index = expandKeys.value.findIndex(v => v === (info.option.key as string))
        if (index > -1) expandKeys.value.splice(index, 1)
        else expandKeys.value.push(info.option.key as string)
      },
    },
    info.option.label
  )
}

const onUpdateFilePath = () => {
  emit('update:value', filePath.value)
}
</script>
<template>
  <n-tree-select v-model:value="filePath" v-model:expanded-keys="expandKeys" :options="options" :multiple="multiple"
    :checkable="multiple" remote clearable show-path check-strategy="child" placeholder="选择文件路径"
    :render-label="renderLabel" @load="loadFiles" @update:value="onUpdateFilePath" />
</template>
