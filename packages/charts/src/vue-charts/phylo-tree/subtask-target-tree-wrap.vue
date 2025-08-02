<script setup lang="ts">
import { ref } from 'vue'
import TargetTreeWrap, { type TargetTreeWrapProps } from './target-tree-wrap.vue'

const props = defineProps<{
  subtaskId: number
} & Partial<TargetTreeWrapProps>>()
const { subtaskId } = props

const el = ref()
defineExpose({ setSize: el.value?.setSize, render: el.value?.render })

// 此组件意在只传递子任务 ID 就可以出图
const subtaskApi = inject('bios-subtask-api') as {
  getOutputTextFile: (pk: number, options: { relpath?: string; }) => Promise<string>
}

const getNewick = () => subtaskApi.getOutputTextFile(subtaskId, { relpath: 'tree.origname.nwk' })
const getDistdata = async () => JSON.parse(await subtaskApi.getOutputTextFile(subtaskId, { relpath: 'to_target_dist.json' }))
const getLeafInfos = async () => Promise.resolve({ metakeys: [], metadata: [] })
</script>

<template>
  <TargetTreeWrap ref="el" v-bind="props" :get-newick="getNewick" :get-distdata="getDistdata"
    :get-leaf-infos="getLeafInfos" />
</template>
