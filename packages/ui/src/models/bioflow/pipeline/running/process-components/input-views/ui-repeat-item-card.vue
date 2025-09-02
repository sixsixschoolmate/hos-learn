<script setup lang="ts">
import { BrEditableText, BrModalableFileSelect } from '@bios/ui-br'
import { isValidJsVariableName } from '@bios/utils/form'
import { useProcessStore } from '../store'
import { useUiItemData, K_MERGE } from './utils'
import type { FileRowGroup } from './typing'

const store = useProcessStore()
const props = defineProps<{
  value: FileRowGroup
  removable?: boolean
}>()
const emit = defineEmits<{
  (e: 'update:value', value: FileRowGroup): void
  (e: 'remove'): void
}>()

/** 启用服务器数据卷路径选择功能 */
const treeOptions = store.volumeTreeOptions

const { data, emittedData, emittedDataHash, loadData, repeat, feeds } = useUiItemData(props)
watch(() => props.value, loadData, { deep: true })
watch(emittedDataHash, () => emit("update:value", emittedData.value))

const validateRepeat = (val: string) => {
  if (isValidJsVariableName(val)) return true
  BIOS.$message.error('样本名称只能包含字母、数字和下划线，且不能以数字开头')
  return false
}

const isRemovable = (payload: any) => {
  if (payload.list === undefined) return true
  if (payload.list.length > 1) return true
  BIOS.$message.info("再删就没有了 @_@")
  return false
}
</script>

<template>
  <n-card bordered embedded class="mb-4" content-style="padding: 8px;">
    <div class="fx-b mb-2">
      <div class="fx-l sx-2">
        <n-text>样本名称:</n-text>
        <n-text v-if="repeat === K_MERGE">{{ repeat }}</n-text>
        <BrEditableText v-else v-model:text="repeat" text-type="info" note="只能包含字母、数字和下划线，且不能以数字开头" title="修改样本名称"
          :validate="validateRepeat" />
      </div>
      <n-button text v-show="removable" @click="emit('remove')">
        <i-iwwa-delete />
      </n-button>
    </div>
    <n-table size="small" :bordered="false" :bottom-bordered="false">
      <thead>
        <tr>
          <th class="w-100px">文件组</th>
          <th>文件列表</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="feed in feeds" :key="feed">
          <td>{{ feed }}</td>
          <td>
            <!-- 手动更新数据确保文件列表至少包含一个文件项 -->
            <BrModalableFileSelect v-model:value="data[feed]" multiple inputable :selectable="!!treeOptions"
              :tree-options="treeOptions" :removable="isRemovable" />
          </td>
        </tr>
      </tbody>
    </n-table>
  </n-card>
</template>
