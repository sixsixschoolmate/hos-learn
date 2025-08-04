<script setup lang="ts">
import { BrCodeEditor } from '@bios/ui-br'
import TextFileUploader from './text-file-uploader.vue'
import { onKeyStroke } from '@vueuse/core';

const props = defineProps<{
  showModal?: boolean;
  content?: string;
  accept?: string
}>()
const content = ref(props.content ?? "")
const language = computed(() => props.accept?.split(',')[0].trim().slice(1) ?? 'plaintext')
const emit = defineEmits<{
  (e: 'update', _1: string): void;
  (e: 'update:showModal', _1: boolean): void
}>()

const shown = ref(false)
watch(shown, (v) => {
  content.value = v ? (props.content ?? "") : ""
  emit('update:showModal', v)
})
const show = () => { shown.value = true }
const submit = () => { emit('update', content.value); shown.value = false; }
const close = () => { shown.value = false }
const load = (text: string) => { content.value = text }

onKeyStroke('s', e => {
  // 仅在文本编辑框打开时触发本组件的按键保存
  if ((e.ctrlKey || e.metaKey) && shown.value) {
    e.preventDefault()
    submit()
  }
})
</script>

<template>
  <div>
    <slot :show="show">
      <n-button size="small" @click="show">+</n-button>
    </slot>
    <teleport to="body">
      <n-modal v-model:show="shown" title="新建文件" width="600px">
        <n-card class="w-[calc(100vw-100px)] h-[calc(100vh-100px)]" @close="close">
          <template #header>
            <div class="fx-l items-center sx-4">
              <div class="text-nowrap">查看和修改文件内容</div>
              <TextFileUploader :accept="accept" class="fx-l" @load="load" />
            </div>
          </template>
          <template #header-extra>
            <div class="sx-2">
              <n-button type="info" @click="submit">提交</n-button>
              <n-button type="warning" @click="close">关闭</n-button>
            </div>
          </template>
          <BrCodeEditor v-model:value="content" :language="language" />
        </n-card>
      </n-modal>
    </teleport>
  </div>
</template>
