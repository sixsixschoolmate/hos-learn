<script setup lang="ts">
import { diffObjects, uuidv4 } from '@bios/utils/exjs'
import ParamMovableListItem from './param-movable-list-item.vue'

const props = defineProps<{ value: BModuleParam[] }>()
const emit = defineEmits<{ (e: "update:value", _1: BModuleParam[]): void }>()

const params = ref(cloneDeep(props.value))
watch(params, () => emit('update:value', params.value), { deep: true })

const updateItem = (index: number, data: BModuleParam) => { params.value[index] = data }
const moveItem = (fromIndex: number, toIndex: number) => {
  if (fromIndex === 0 && fromIndex - 1 === toIndex) return
  if (fromIndex === params.value.length && fromIndex + 1 === toIndex) return
  const item = params.value[fromIndex]
  params.value.splice(fromIndex, 1)
  params.value.splice(toIndex, 0, item)
}
const removeItem = (index: number) => { params.value.splice(index, 1) }
const createItem = () => {
  const newd = { name: '', type: 'string', uuid: uuidv4() } as BModuleParam
  params.value.push(newd)
}

const expandedNames = ref<string[]>([])
const expand = (name: string) => {
  if (!expandedNames.value.includes(name)) expandedNames.value.push(name)
}
const collapse = (name: string) => {
  const index = expandedNames.value.indexOf(name)
  if (index !== -1) expandedNames.value.splice(index, 1)
}
const expandAll = () => { expandedNames.value = params.value.map(p => p.uuid) }
const collapseAll = () => { expandedNames.value = [] }

const formRefs = ref<any[]>([])
const getValidatedData = async () => {
  try { await Promise.all(formRefs.value.map(ff => ff.validate())) }
  catch (e) { return Promise.reject(e) }
  return diffObjects({ params: props.value }, { params: params.value })
}

defineExpose({ getValidatedData, expandAll, collapseAll })
</script>

<template>
  <div class="w-full">
    <n-collapse display-directive="show" v-model:expanded-names="expandedNames">
      <template v-for="(param, index) in params" :key="param.uuid">
        <ParamMovableListItem :ref="el => formRefs[index] = el" :index="index" :value="param" :expand-self="expand"
          :collapse-self="collapse" @update="updateItem" @remove="removeItem" @move="moveItem" />
      </template>
    </n-collapse>
    <n-button size="small" type="default" class="w-full h-40px" @click="createItem">
      <i-material-symbols-add /> 新建参数
    </n-button>
  </div>
</template>
