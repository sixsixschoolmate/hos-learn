<script setup lang="ts">
import { ref, watch } from 'vue'
import { debounce } from 'lodash'
import { NInputNumber, NSlider, type InputNumberProps } from 'naive-ui'

type LocalInputNumberProps = Pick<InputNumberProps, 'min' | 'max' | 'step' | 'clearable'>
interface Props extends /* @vue-ignore */ LocalInputNumberProps {
  value?: number
  min?: number
  max?: number
  clearable?: boolean
}

const emit = defineEmits(['update:value'])
const props = withDefaults(defineProps<Props>(), {})

const val = ref(props.value)
const update = debounce(() => emit('update:value', val.value), 300)
watch(val, update)
</script>

<template>
  <div class="flex flex-col w-full">
    <n-input-number v-model:value="val" :min="min" :max="max" :clearable="clearable" class="w-full mb-2" />
    <n-slider v-model:value="val" :min="min" :max="max" />
  </div>
</template>
