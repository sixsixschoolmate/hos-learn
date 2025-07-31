<script setup lang="ts">
import { diffObjects } from '@bios/utils/exjs'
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
  const newd = { name: '', type: 'string' } as BModuleParam
  params.value.push(newd)
}

const expandedNames = ref<string[]>([])

const getValidatedData = () => {
  const delta = diffObjects({ params: props.value }, { params: params.value })
  return Promise.resolve(delta)
}

defineExpose({ getValidatedData })
</script>

<template>
  <div class="w-full">
    <n-collapse display-directive="show" v-model:expanded-names="expandedNames">
      <template v-for="(param, index) in params" :key="param.uuid">
        <ParamMovableListItem :index="index" :value="param" @update="updateItem" @remove="removeItem"
          @move="moveItem" />
      </template>
    </n-collapse>
    <n-button size="small" type="default" class="w-full h-40px" @click="createItem">
      <i-material-symbols-add /> 新建参数
    </n-button>
  </div>
</template>
