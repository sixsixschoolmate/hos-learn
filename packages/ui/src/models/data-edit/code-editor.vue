<script setup lang="ts">
import { BrCodeEditor } from '@bios/ui-br'
import { diffObjects } from '@bios/utils/exjs'

const props = withDefaults(
  defineProps<{
    name: string;
    value: string;
    language?: string;
    heightOffset?: number
  }>(),
  { language: 'javascript' }
)

const content = ref(props.value)
const style = { height: `calc(100vh - ${props.heightOffset ?? 130}px)` }

defineExpose({
  getValidatedData: async () => {
    return diffObjects({
      [props.name]: props.value
    }, {
      [props.name]: content.value
    })
  }
})
</script>

<template>
  <BrCodeEditor v-model:value="content" :language="language" :style="style" />
</template>
