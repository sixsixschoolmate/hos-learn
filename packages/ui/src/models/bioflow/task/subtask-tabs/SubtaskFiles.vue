<script setup lang="ts">
import { getInject } from '@bios/utils/vue'
import { BrFileTreeBrowser, type BrFileTreeNode } from '@bios/ui-br'

const getSubtaskOutputTree = getInject<(pk: number, relpath?: string) => Promise<BrFileTreeNode>>('getSubtaskOutputTree', {
  message: 'SubtaskFiles 必须在提供 getSubtaskOutputTree 的组件内使用',
  required: true,
  alert: true,
})

const props = defineProps<{ subtask: BSubtask }>()
const onLoad = async (relpath: string) => getSubtaskOutputTree(props.subtask.id, relpath)
</script>

<template>
  <BrFileTreeBrowser :on-load="onLoad" />
</template>
