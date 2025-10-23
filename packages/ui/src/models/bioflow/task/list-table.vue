<script setup lang="ts">
import { ModelDataTableWrap2, useCachedOperationKeys, type OperationKeyType } from '../../data-table'

const props = withDefaults(
  defineProps<{
    api: ApiType<BTaskDownload>
    records: BTaskDownload[]
    obpm?: boolean
    operationKeys?: OperationKeyType[]
  }>(), {
  obpm: false,
})

const operationKeys = useCachedOperationKeys("bios-module-list-operations",
  props.operationKeys ?? [
    { key: 'detail', checked: true },
    { key: "export", checked: false },
    { key: "destroy", checked: false },
  ])
</script>

<template>
  <ModelDataTableWrap2 bc-key='TASK' :api="api" :records="records" :obpm="obpm" v-model:operation-keys="operationKeys"
    :extra-columns="() => []">
    <template #custom-actions>
      <slot name="custom-actions"></slot>
    </template>
  </ModelDataTableWrap2>
</template>
