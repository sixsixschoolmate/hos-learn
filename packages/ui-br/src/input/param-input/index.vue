<script setup lang="ts">
import { ref, watch } from 'vue'
import ArglistInput from './arg-list-input.vue'
import ListInput from './list-input.vue'

const props = withDefaults(
  defineProps<{
    value: any
    dataType?: 'int' | 'float' | 'str' | 'choices' | 'arglist' | string | undefined
    compProps?: Record<string, any>
    compStyle?: Record<string, any>
    placeholder?: string
  }>(),
  {
    dataType: 'str',
  }
)
const emit = defineEmits(['update:value'])

const compProps = props.compProps ?? {}
compProps.placeholder = compProps.placeholder ?? props.placeholder ?? ""
if (props.dataType === 'choices') {
  if (!compProps?.options) {
    throw new Error('数据类型为 choices 时必须在 compProps 中提供 options 作为选择器的选项数据')
  }
  compProps.filterable = true
  compProps.tag = true
}

const compStyle = props.compStyle ?? {}
compStyle.width = compStyle.width ?? '100%'

const val = ref(props.value ?? null)
const update = () => emit('update:value', val.value)
watch(
  () => props.value,
  v => (val.value = v)
)
</script>

<template>
  <!-- 数值型参数 -->
  <template v-if="dataType === 'int' || dataType === 'float'">
    <n-input-number v-model:value="val" @update:value="update" v-bind="compProps" :style="compStyle" />
  </template>
  <!-- 选择型参数 -->
  <template v-else-if="dataType === 'choices'">
    <n-select v-model:value="val" @update:value="update" v-bind="compProps" :style="compStyle" />
  </template>
  <!-- 布尔型参数 -->
  <template v-else-if="dataType === 'bool'">
    <n-switch v-model:value="val" @update:value="update" v-bind="compProps" :style="compStyle" />
  </template>
  <!-- 命名值列表 -->
  <template v-else-if="dataType === 'arglist'">
    <ArglistInput v-model:value="val" @update:value="update" v-bind="compProps" :style="compStyle" />
  </template>
  <!-- 标值列表 & 值列表 -->
  <template v-else-if="dataType === 'mflist' || dataType === 'mvlist'">
    <ListInput v-model:value="val" @update:value="update" v-bind="compProps" :style="compStyle" />
  </template>
  <!-- 输入型参数 -->
  <template v-else>
    <n-input v-model:value="val" @update:value="update" v-bind="compProps" :style="compStyle" />
  </template>
</template>
