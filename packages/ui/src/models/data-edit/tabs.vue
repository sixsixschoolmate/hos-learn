<script lang="ts">
const getDelta = async <T>(editorRef: Ref<{ getValidatedData: () => Promise<Partial<T>> }>, originData: T) => {
  let delta = await editorRef.value!.getValidatedData()
  if (isEmpty(delta)) {
    BIOS.$message.info('没有修改内容')
    return null
  }
  const old2 = pick(originData, Object.keys(delta))
  delta = diffObjects(old2, delta) as Partial<T>
  if (isEmpty(delta)) {
    BIOS.$message.info('没有修改内容')
    return null
  }
  return delta
}
export type OnSaveOptions = { tab: string; delta: typeof getDelta }
</script>

<script setup lang="ts" generic="T extends BDataModel">
import { onKeyStroke } from '@vueuse/core'
import { BrTooltip } from '@bios/ui-br'
import { diffObjects } from '@bios/utils/exjs'
import { useLazyHashTabRef } from '@bios/utils/vue'

const props = defineProps<{ bcKey: BreadCrumbKey }>()
const bc = BIOS.getBreadCrumbData(props.bcKey)
const { tabRef } = useLazyHashTabRef('base', `${bc.skey}-edit`)
const emit = defineEmits<{ (e: 'save', _: OnSaveOptions): void }>()

const onSave = async () => emit('save', { tab: tabRef.value, delta: getDelta })

onKeyStroke('s', e => {
  if (e.ctrlKey || e.metaKey) {
    e.preventDefault()
    onSave()
  }
})
</script>

<template>
  <n-tabs v-model:value="tabRef" type="line" animated>
    <slot></slot>
    <template #suffix>
      <slot name="suffix" :tabKey="tabRef"></slot>
      <BrTooltip content="支持 Ctrl/Cmd + S 保存当前修改">
        <n-button type="primary" class="w-80px" @click="onSave">保存</n-button>
      </BrTooltip>
    </template>
  </n-tabs>
</template>
