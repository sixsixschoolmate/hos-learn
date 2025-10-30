<script setup lang="ts">
import { getInject } from '@bios/utils/vue'
import { BrFileTreeBrowser, type BrFileTreeNode } from '@bios/ui-br'

const getSubtaskOutputTree = getInject<(pk: number, relpath?: string) => Promise<BrFileTreeNode>>('getSubtaskOutputTree', {
  message: 'SubtaskFiles 必须在提供 getSubtaskOutputTree 的组件内使用',
  required: true,
  alert: true,
})
const getSubtaskFileLink = getInject<(pk: number, relpath: string) => Promise<string>>('getSubtaskFileLink', {
  message: 'SubtaskFiles 必须在提供 getSubtaskFileLink 的组件内使用',
  required: true,
  alert: true,
})

const props = defineProps<{ subtask: BSubtask }>()
const onLoad = async (relpath: string) => getSubtaskOutputTree(props.subtask.id, relpath)
const onDownload = async (relpath: string) => {
  const uri = 'output/' + relpath.replace(/^\//, '')
  const href = await getSubtaskFileLink(props.subtask.id, uri)
  const a = document.createElement('a')
  a.href = href
  a.download = ''
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}
</script>

<template>
  <BrFileTreeBrowser :on-load="onLoad" :on-download="onDownload" />
</template>
