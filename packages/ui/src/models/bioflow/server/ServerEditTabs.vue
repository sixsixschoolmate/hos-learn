<script setup lang="ts">
import { useLazyHashTabRef } from '@bios/utils/vue'
const props = defineProps<{ server: BServer }>()

const { tabRef, loadedTabs } = useLazyHashTabRef('base', 'server-edit')
</script>

<template>
  <n-tabs v-model:value="tabRef" type="line" animated>
    <n-tab-pane name="base" tab="基本信息" display-directive="show">
      <template v-if="loadedTabs.base">
        <div>{{ props }}</div>
      </template>
    </n-tab-pane>
  </n-tabs>
</template>
