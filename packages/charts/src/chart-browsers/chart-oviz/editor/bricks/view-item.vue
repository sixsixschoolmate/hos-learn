<script setup lang="ts">
import { debounce } from 'lodash'
import { computed, ref, watchEffect } from 'vue'
import { NFormItem, NInput, NInputNumber, NColorPicker, NSelect, NCheckbox, NSwitch, NSlider } from 'naive-ui'
import InputNumberRange from './input-number-range.vue'

const props = defineProps<{
  value: any
  // 以下对象是由 editor 定义的
  data: {
    title: string
    /** type 扩充了原来的输入类型，现在支持 NaiveUI 的所有数据录入组件 */
    type: 'input' | 'select' | 'input-number' | 'input-number-range' | 'color-picker' | 'checkbox' | 'switch' | 'slider' | 'vue'
    /**
     * ref 的作用是为构建表单对象提供一个唯一的 key
     * 这个 key 在推到 computers 时会用到
     * 表单对象的 key 将直接使用 computers 的 key
     * 在本组件内这个 ref 是没啥用处的
     */
    ref?: string
    /**
     * 特定的输入组件可能需要特殊的属性，例如
     * - 选择器组件必须提供额外的options
     * - 数值输入组件可以提供min, max, step 等属性
     *
     * 具体可用的属性列表参考 NaiveUI 的数据录入组件:
     * https://www.naiveui.com/zh-CN/os-theme/components/input
     */
    props?: SARecord
    /**
     * value 进行了修改：
     * - current 从值改成了取值函数，方便每次更新表单时计算其对其他表单的副作用
     * - callback 中只保留对绘图对象数据的修改，移除对 editorRef 的引用
     */
    value?: {
      current: () => any
      callback: (data: any) => void
    }
    // TODO vue type: 尚未处理的属性
    component?: string
    data?: SARecord
  }
}>()
const emit = defineEmits(['update:value', 'update:oviz'])

const v = ref(props.value)
watchEffect(() => (v.value = props.value))

const update = debounce(() => {
  props.data.value?.callback(v.value)
  emit('update:value', v.value)
  emit('update:oviz')
}, 1000)

const labelField = computed(() => {
  const { options } = props.data.props ?? {}
  if (options && options.length && 'text' in options[0]) {
    return 'text'
  } else {
    return 'label'
  }
})
</script>

<template>
  <n-form-item v-if="data.type === 'input'" :label="data.title" :show-feedback="false" mb="4">
    <n-input v-model:value="v" v-bind="data.props" @update:value="update" w="full" />
  </n-form-item>
  <n-form-item v-else-if="data.type === 'input-number'" :label="data.title" :show-feedback="false" mb="4">
    <n-input-number v-model:value="v" v-bind="data.props" @update:value="update" w="full" style="width: 100%" />
  </n-form-item>
  <n-form-item v-else-if="data.type === 'color-picker'" :label="data.title" :show-feedback="false" mb="4">
    <n-color-picker v-model:value="v" v-bind="data.props" @update:value="update" w="full" />
  </n-form-item>
  <n-form-item v-else-if="data.type === 'select'" :label="data.title" :show-feedback="false" mb="4">
    <n-select v-model:value="v" v-bind="data.props" :label-field="labelField" @update:value="update" />
  </n-form-item>
  <template v-else-if="data.type === 'checkbox'">
    <n-checkbox v-model:checked="v" @update:checked="update">{{ data.title }}</n-checkbox>
  </template>
  <n-form-item v-else-if="data.type === 'switch'" :label="data.title" :show-feedback="false" mb="4">
    <n-switch v-model:value="v" v-bind="data.props" @update:value="update" w="full" />
  </n-form-item>
  <n-form-item v-else-if="data.type === 'slider'" :label="data.title" :show-feedback="false" mb="4">
    <n-slider v-model:value="v" v-bind="data.props" @update:value="update" w="full" />
  </n-form-item>
  <n-form-item v-else-if="data.type === 'input-number-range'" :label="data.title" :show-feedback="false" mb="4">
    <InputNumberRange v-model:value="v" v-bind="data.props" @update:value="update" w="full" />
  </n-form-item>
  <template v-else-if="data.type === 'vue'">
    <component :is="data.component!" v-bind="data.data" />
  </template>
  <template v-else>
    <div>不兼容的输入组件 {{ data }}</div>
  </template>
</template>
