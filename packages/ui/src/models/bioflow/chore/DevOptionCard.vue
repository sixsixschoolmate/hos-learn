<script setup lang="ts">
export type DataType = {
  /** 仅在浏览器中打印详细的提交参数 */
  print_only: boolean
  /** WebApi 将提交任务到分析服务器 */
  submit: boolean
  /** WebApi 提交任务到分析服务器后不立即执行 */
  submit_but_not_exec: boolean
}
interface Props { value: DataType }
const props = defineProps<Props>()
const emit = defineEmits<{ (e: 'update:value', v: DataType): void }>()
const data = ref({ ...props.value })
watch(data, () => emit('update:value', data.value), { deep: true })
</script>

<template>
  <n-card embedded content-style="padding: 12px;">
    <div class="sy-2">
      <div class="fx-l sx-2">
        <n-switch v-model:value="data.print_only" size="small" />
        <n-text>查看提交参数</n-text>
      </div>
      <template v-if="data.print_only">
      </template>
      <template v-else>
        <div class="fx-l sx-2">
          <n-switch v-model:value="data.submit" size="small" />
          <n-text>提交任务到分析服务器</n-text>
        </div>
        <div class="fx-l sx-2" v-if="data.submit">
          <n-switch v-model:value="data.submit_but_not_exec" size="small" />
          <n-text>提交任务到分析服务器后不立即执行</n-text>
        </div>
      </template>
    </div>
  </n-card>
</template>
