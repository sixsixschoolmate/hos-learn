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
  <n-card>
    <n-form :show-feedback="false">

      <n-form-item label="仅在浏览器中打印详细的提交参数">
        <n-switch v-model:value="data.print_only" />
      </n-form-item>

      <n-form-item>
        <template #label>
          <span :style="{ color: data.print_only ? '#ccc' : undefined }">
            提交任务到分析服务器
          </span>
        </template>
        <n-switch v-model:value="data.submit" :disabled="data.print_only" />
      </n-form-item>

      <n-form-item>
        <template #label>
          <span :style="{ color: data.print_only || !data.submit ? '#ccc' : undefined }">
            提交任务到分析服务器后不立即执行
          </span>
        </template>
        <n-switch v-model:value="data.submit_but_not_exec" :disabled="data.print_only || !data.submit" />
      </n-form-item>
    </n-form>
  </n-card>
</template>
