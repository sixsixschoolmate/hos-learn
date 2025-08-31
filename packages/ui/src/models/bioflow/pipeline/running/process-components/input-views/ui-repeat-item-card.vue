<script setup lang="ts">
import { BrEditableText } from '@bios/ui-br'
import { isValidJsVariableName } from '@bios/utils/form'
import { useUiItemData, K_MERGE } from './utils'
import type { FileRowGroup } from './typing'

const props = defineProps<{ value: FileRowGroup }>()
const emit = defineEmits<{ (e: 'update:value', value: FileRowGroup): void }>()

const { data, emittedData, emittedDataHash, loadData, repeat, feeds } = useUiItemData(props)
watch(() => props.value, loadData, { deep: true })
watch(emittedDataHash, () => emit("update:value", emittedData.value))

const validateRepeat = (val: string) => {
  if (val === K_MERGE) return true
  if (isValidJsVariableName(val)) return true
  BIOS.$message.error('样本名称只能包含字母、数字和下划线，且不能以数字开头')
  return false
}
</script>

<template>
  <n-card bordered embedded class="mb-4" content-style="padding: 8px;">
    <div class="sx-2 mb-2">
      <n-text>样本名称:</n-text>
      <BrEditableText v-model:text="repeat" text-type="info" :validate="validateRepeat" />
    </div>
    <n-table size="small" :bordered="false" :bottom-bordered="false">
      <thead>
        <tr>
          <th>文件组</th>
          <th>文件列表</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="feed in feeds" :key="feed">
          <td>{{ feed }}</td>
          <td>{{ data[feed] }}</td>
        </tr>
      </tbody>
    </n-table>
  </n-card>
</template>
