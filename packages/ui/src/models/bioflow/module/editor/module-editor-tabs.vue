<script setup lang="ts" generic="T extends BModule">
import { hashableTabRef } from '@bios/utils/vue'
import { dataTagApi } from '@/api';
import ModuleEditor from './module-editor.vue';

const props = defineProps<{ record?: T }>()
const tabValue = hashableTabRef("intro", "bios-module-edit-active-tab")

const { data: tags } = useRequest(dataTagApi.list)
</script>

<template>
  <n-tabs v-model:value="tabValue" type="line" animated>
    <n-tab-pane name="base" tab="基本信息">
      <ModuleEditor :record="record" :chart-options="[]" :tag-options="tags ?? []" />
    </n-tab-pane>
    <n-tab-pane name="images" tab="镜像管理" display-directive="show">
    </n-tab-pane>
    <n-tab-pane name="other" tab="其他设置">
    </n-tab-pane>
  </n-tabs>
</template>
