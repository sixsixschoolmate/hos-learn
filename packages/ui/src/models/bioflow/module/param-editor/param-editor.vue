<script setup lang="ts">
import ParamItem from './param-item.vue'

const props = defineProps<{ value: BModuleParam[] }>()
const emit = defineEmits<{ (e: "update:value", _1: BModuleParam[]): void }>()

const params = props.value.map(x => ref(x))
const update = () => emit('update:value', params.map(x => x.value))

watch(params, update, { deep: true })

const moveItem = (fromIndex: number, toIndex: number) => {
  if (fromIndex === 0 && fromIndex - 1 === toIndex) return
  if (fromIndex === params.length && fromIndex + 1 === toIndex) return
  const item = params[fromIndex]
  params.splice(fromIndex, 1)
  params.splice(toIndex, 0, item)
  update()
}
const removeItem = (index: number) => {
  params.splice(index, 1)
  update()
}
</script>

<template>
  <n-collapse display-directive="show">
    <template v-for="(param, index) in params" :key="param.name">
      <ParamItem :index="index" v-model:value="param.value" @remove="removeItem" @move="moveItem"
        @update:value="update" />
    </template>
  </n-collapse>
</template>
