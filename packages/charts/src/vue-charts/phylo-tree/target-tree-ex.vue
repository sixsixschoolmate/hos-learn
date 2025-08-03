<script setup lang="ts">
import { omit } from 'lodash'
import { computed, inject, ref } from 'vue'
import type { ChartBrowserOptions } from '../../chart-browsers/types'
import type { TargetTreeOptions } from './types'
import TargetTree from './target-tree.vue'

const props = defineProps<{
  subtaskId?: number
  browserOptions: ChartBrowserOptions
} & TargetTreeOptions>()


const treeProps = computed(() => {
  const data = omit(props, ['subtaskId'])
  // 提供了子任务 ID 时，需要应用注入 bios-subtask-api 的 getOutputTextFile 方法来获取树数据
  if (props.subtaskId) {
    // 此组件意在只传递子任务 ID 就可以出图
    let subtaskApi: {
      getOutputTextFile: (pk: number, options: { relpath?: string; }) => Promise<string>
    }
    try {
      subtaskApi = inject<any>('bios-subtask-api')
    } catch (error) {
      throw new Error('subtaskApi is not provided, please ensure you are using this component within a subtask context. (0x8c74)')
    }
    if (!subtaskApi || !subtaskApi.getOutputTextFile) {
      throw new Error('subtaskApi.getOutputTextFile is not defined, please ensure the subtask API is correctly injected. (0x3a51)')
    }
    return {
      ...data,
      getNewick: () => subtaskApi.getOutputTextFile(props.subtaskId!, { relpath: 'tree.origname.nwk' }),
      getDistdata: async () => {
        const res = await subtaskApi.getOutputTextFile(props.subtaskId!, { relpath: 'to_target_dist.json' })
        return JSON.parse(res)
      },
      getLeafInfos: async () => Promise.resolve({ metakeys: [], metadata: [] })
    }
  }
  // 否则使用示例数据集
  else return { ...data }
})

const el = ref()
defineExpose({ setSize: el.value?.setSize, render: el.value?.render })
</script>

<template>
  <TargetTree ref="el" v-bind="treeProps" />
</template>
