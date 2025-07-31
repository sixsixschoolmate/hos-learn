<script setup lang="ts">
import ParamItem from './param-item.vue'

const props = defineProps<{ value: BModuleParam[] }>()
const emit = defineEmits<{ (e: "update:value", _1: BModuleParam[]): void }>()

const params = ref(props.value)
const update = () => emit('update:value', params.value)

// watch(params, update, { deep: true })
watch(params, update)

const updateItem = (index: number, data: BModuleParam) => { params.value[index] = data }
const moveItem = (fromIndex: number, toIndex: number) => {
  console.log(fromIndex, toIndex)
  if (fromIndex === 0 && fromIndex - 1 === toIndex) return
  if (fromIndex === params.value.length && fromIndex + 1 === toIndex) return
  const item = params.value[fromIndex]
  params.value.splice(fromIndex, 1)
  params.value.splice(toIndex, 0, item)
  update()
}
const removeItem = (index: number) => {
  params.value.splice(index, 1)
  update()
}

const expandedNames = ref<string[]>([])
</script>

<template>
  <n-collapse display-directive="show" v-model:expanded-names="expandedNames">
    <template v-for="(param, index) in params" :key="param.uuid">
      <ParamItem :index="index" :value="param" @update="updateItem" @remove="removeItem" @move="moveItem" />
    </template>
  </n-collapse>
</template>
