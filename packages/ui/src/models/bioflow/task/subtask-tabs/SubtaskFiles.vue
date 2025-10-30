<script setup lang="ts">
import { getRequiredInject } from '@bios/utils/vue'
import { BrFileTreeBrowser, type BrFileTreeNode } from '@bios/ui-br'

const getInjected = <T>(key: string) => getRequiredInject<T>(key, 'SubtaskFiles')
const getSubtaskOutputTree = getInjected<(pk: number, relpath?: string) => Promise<BrFileTreeNode>>('getSubtaskOutputTree')
const getSubtaskFileUrl = getInjected<(pk: number, relpath: string) => string>('getSubtaskFileUrl')

const props = defineProps<{ subtask: BSubtask }>()
const onLoad = async (relpath: string) => getSubtaskOutputTree(props.subtask.id, relpath)
const onDownload = async (relpath: string) => {
  const uri = 'output/' + relpath.replace(/^\//, '')
  const a = document.createElement('a')
  a.href = getSubtaskFileUrl(props.subtask.id, uri)
  a.download = ''
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}
</script>

<template>
  <BrFileTreeBrowser :on-load="onLoad" :on-download="onDownload" />
</template>
