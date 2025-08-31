<script setup lang="ts">
import { BrTooltip } from '../tooltip'
import { BrSugguestiveInput } from '../text-editor'

const props = defineProps<{
  text: string
  textType?: 'primary' | 'info' | 'success' | 'warning' | 'error' | 'default' | string
  note?: string
  title?: string
  validate?: (val: string) => boolean
}>()
const emit = defineEmits<{ (e: 'update:text', value: string): void }>()
const data = ref(props.text)
const shown = ref(false)
// 打开弹窗时恢复至默认值
watch(shown, v => { if (v) data.value = props.text })
// 只有点击提交按钮才会更新父组件的值
const submit = async () => {
  const val = data.value.trim()
  if (val !== "") {
    if (props.validate && !props.validate(val)) return
    emit('update:text', val)
  }
  shown.value = false
}
</script>

<template>
  <span @dblclick="shown = true">
    <BrTooltip content="双击编辑">
      <slot :text="data">
        <n-text :type="textType">{{ text }}</n-text>
      </slot>
    </BrTooltip>
  </span>
  <Teleport to="body">
    <n-modal v-model:show="shown" closable>
      <n-card :title="title" class="w-400px">
        <BrSugguestiveInput v-if="note" :note="note">
          <div class="fx-l sx-2">
            <n-input v-model:value="data" placeholder="" />
            <n-button @click="submit">确定</n-button>
          </div>
        </BrSugguestiveInput>
        <div v-else class="fx-l sx-2">
          <n-input v-model:value="data" placeholder="" />
          <n-button @click="submit">确定</n-button>
        </div>
      </n-card>
    </n-modal>
  </Teleport>
</template>
