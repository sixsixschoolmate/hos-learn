<script setup lang="ts">
import { BrMovableListItem } from '@bios/ui-br'
import { diffObjects, isValidJsVariableName, uuidv4 } from '@bios/utils/exjs'

const props = defineProps<{ value: BChartFileKey[] }>()
const emit = defineEmits<{ (e: "update:value", _1: BChartFileKey[]): void }>()

const items = ref(cloneDeep(props.value))
watch(items, () => emit('update:value', items.value), { deep: true })

const moveItem = (fromIndex: number, toIndex: number) => {
  if (fromIndex === 0 && fromIndex - 1 === toIndex) return
  if (fromIndex === items.value.length && fromIndex + 1 === toIndex) return
  const item = items.value[fromIndex]
  items.value.splice(fromIndex, 1)
  items.value.splice(toIndex, 0, item)
}
const removeItem = (index: number) => { items.value.splice(index, 1) }
const createItem = () => {
  const newd = { filekey: '', multiple: false, required: true, uuid: uuidv4() } as BChartFileKey
  items.value.push(newd)
}

const formRefs = ref<any[]>([])
const formRules = {
  filekey: {
    required: true,
    validator: (_: any, value: string) => {
      if (!value) {
        BIOS.$message.error('接口名称不能为空')
        return false
      }
      if (!isValidJsVariableName(value)) {
        BIOS.$message.error('接口名称必须是合法的变量名')
        return false
      }
    },
  }
}

const getValidatedData = async () => {
  try { await Promise.all(formRefs.value.map(ff => ff.validate())) }
  catch (e) { return Promise.reject(e) }
  return diffObjects({ filekeys: props.value }, { filekeys: items.value })
}
defineExpose({ getValidatedData })
</script>

<template>
  <div class="w-full">
    <template v-for="(item, index) in items" :key="item.uuid">
      <BrMovableListItem :index="index" :order-input="true" :move-card="moveItem">
        <template #left-toolbox>
          <n-button size="small" text type="warning" @click="() => removeItem(index)">
            <i-material-symbols-delete-outline-rounded />
          </n-button>
        </template>
        <n-form :ref="el => formRefs[index] = el" :model="item" :rules="formRules" :show-feedback="false"
          label-placement="left" class="fl-y sy-1">
          <div class="fx-l sx-4">
            <n-form-item label="接口名称" path="filekey">
              <n-input v-model:value="item.filekey" placeholder="" style="width: 300px;" />
            </n-form-item>
            <n-form-item :label="`应接收${item.multiple ? '多个' : '单个'}文件`" path="multiple">
              <n-switch v-model:value="item.multiple" />
            </n-form-item>
            <n-form-item :label="`是${item.required ? '必须' : '可选'}接口`" path="required">
              <n-switch v-model:value="item.required" />
            </n-form-item>
            <n-form-item label="文件格式" path="accept" class="flex-1">
              <n-input v-model:value="item.accept" placeholder="例如: .json,.txt" class="flex-1" />
            </n-form-item>
          </div>
        </n-form>
      </BrMovableListItem>
    </template>
    <n-button size="small" type="default" class="w-full h-40px" @click="createItem">
      <i-material-symbols-add /> 新建接口
    </n-button>
  </div>
</template>
