<script setup lang="ts">
import { BrCodeEditor } from '@bios/ui-br'
import { diffObjects } from '@bios/utils/exjs'

const props = defineProps<{ value: string }>()

const content = ref(props.value)
defineExpose({
  getValidatedData: async () => {
    return diffObjects({ content: props.value }, { content: content.value })
  }
})
</script>

<template>
  <BrCodeEditor v-model:value="content" language="javascript" :height="800" />
</template>
