<script setup lang="ts">
interface Props { value: BTaskDevOptions }
const props = defineProps<Props>()
const emit = defineEmits<{ (e: 'update:value', v: BTaskDevOptions): void }>()
const data = ref({ ...props.value })
watch(data, () => emit('update:value', data.value), { deep: true })
</script>

<template>
  <n-card embedded content-style="padding: 12px;">
    <div class="sy-2">
      <div class="fx-l sx-2">
        <n-radio-group v-model:value="data.mode">
          <n-radio-button value="submit">提交参数</n-radio-button>
          <n-radio-button value="print">打印参数</n-radio-button>
          <n-radio-button value="download">下载参数</n-radio-button>
        </n-radio-group>
      </div>
      <template v-if="data.mode === 'submit'">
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
