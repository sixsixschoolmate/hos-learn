<script setup lang="ts">
import { ref } from 'vue'
import { isNil } from 'lodash'
import { NInputNumber, NButton } from 'naive-ui'

interface Props {
  value: null | (null | number)[]
}
const props = withDefaults(defineProps<Props>(), {})
const emit = defineEmits(['update:value', 'update-value'])

const range = ref(isNil(props.value) ? [null, null] : props.value)
const ok = () => {
  emit('update:value', range.value)
  emit('update-value', range.value)
}
</script>

<template>
  <div class="w-full fx-b sx-2">
    <n-input-number v-model:value="range[0]" placeholder="Start" />
    <span>-</span>
    <n-input-number v-model:value="range[1]" placeholder="End" />
    <n-button @click="ok">OK</n-button>
  </div>
</template>
