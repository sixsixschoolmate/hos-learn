<script setup lang="ts">
import { isNil } from 'lodash'
import { type StyleValue, computed, ref, shallowRef, watch } from 'vue'
import { VueMonacoEditor, type EditorProps } from '@guolao/vue-monaco-editor'
import { px } from '@bios/utils/css'
import type { CodeEditor, TextModel } from './interface'
// import { useThemeStore } from '../../../store'
// import { px } from '../../../utils/css'

type Options = EditorProps['options']

interface Props {
  value: string
  language?: string
  height?: number | string
  options?: Options
}
const emit = defineEmits<{ (e: "update:value", _1: string): void }>()
const props = withDefaults(defineProps<Props>(), {
  height: '100%',
  language: 'plaintext',
})

// const themeStore = useThemeStore()
// const theme = computed(() => themeStore.monacoTheme)
const theme = 'vs' // 'vs-dark' 
const text = ref(props.value)
watch(
  () => props.value,
  () => (text.value = props.value)
)

const lineNumberLength = ref(1)
const options = computed<Options>(() => ({
  minimap: { enabled: false },
  lineNumbersMinChars: lineNumberLength.value + 1,
  folding: true,
  tabSize: 2,
  ...props.options,
}))

const style = computed(() => {
  const data: StyleValue = {}
  if (!isNil(props.height)) data.height = px(props.height)
  return data
})

const codeEditor = shallowRef<CodeEditor>()
const textModel = shallowRef<TextModel>()
const onEditorMounted = (o: CodeEditor) => {
  codeEditor.value = o
  textModel.value = codeEditor.value.getModel()!
  lineNumberLength.value = textModel.value!.getLineCount().toString().length
}
const insertText = (text: string) => {
  if (codeEditor.value) {
    const position = codeEditor.value.getPosition()
    codeEditor.value.trigger('keyboard', 'type', { position, text })
    codeEditor.value.focus()
    return [position, codeEditor.value.getPosition()]
  }
  throw new Error('Code editor is null')
}
const updateText = () => {
  const length = textModel.value!.getLineCount().toString().length
  if (length !== lineNumberLength.value) lineNumberLength.value = length
  emit('update:value', text.value)
}

defineExpose({
  getCodeEditor: () => codeEditor.value,
  insertText,
  getValue: () => codeEditor.value?.getValue(),
})
</script>

<template>
  <vue-monaco-editor v-model:value="text" :theme="theme" :language="language" :options="options" :style="style"
    @mount="onEditorMounted" @update:value="updateText" />
</template>

<style scoped>
.line-number {
  display: inline-block;
  min-width: 3ch;
  /* 至少能容纳3位数 */
  text-align: right;
  font-family: monospace;
  padding-right: 8px;
  /* 与代码内容留间距 */
  user-select: none;
}
</style>