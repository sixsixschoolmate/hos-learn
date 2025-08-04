<script setup lang="ts">
import type { UploadFileInfo } from 'naive-ui'

defineProps<{ accept?: string }>()
const emit = defineEmits<{ (e: "load", _1: string): void }>()

const fileList = ref<UploadFileInfo[]>([])
watch(fileList, fs => {
  if (fs.length > 0) {
    const file = fs[0].file!
    BIOS.await(() => file.text()).then(s => emit('load', s))
  }
})
</script>

<template>
  <n-upload v-model:file-list="fileList" :multiple="false" :show-file-list="false" :accept="accept">
    <n-button>选择本地文件</n-button>
  </n-upload>
</template>
