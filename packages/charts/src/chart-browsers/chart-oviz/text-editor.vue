<script setup lang="ts">
import { event } from 'crux/dist/utils'
import { onMounted, ref } from 'vue'

const show = ref(false)
const data = ref<Record<string, any>>({})
const isDirty = ref(false)

onMounted(() => {
  event.on('edit-text-start', (_: any, d: any) => {
    data.value = { ...d }
    isDirty.value = false
    show.value = true
  })
})

const restore = () => {
  if (data.value.text !== data.value.originalText) {
    data.value.text = data.value.originalText
    isDirty.value = true
  } else {
    isDirty.value = false
  }
}

const update = () => {
  if (isDirty.value) {
    event.emit('edit-text-done', { ...data.value })
  }
  show.value = false
}
</script>

<template>
  <teleport to="body">
    <n-modal v-model:show="show">
      <n-card class="w-[50%] min-w-[600px]">
        <template #header>编辑文本: {{ data.originalText }}</template>
        <n-input v-model:value="data.text" @update:value="() => (isDirty = true)" />
        <template #footer>
          <div class="fx-c w-full">
            <div class="space-x-2">
              <n-button type="error" @click="restore">重置</n-button>
              <n-button type="primary" @click="update">提交</n-button>
            </div>
          </div>
        </template>
      </n-card>
    </n-modal>
  </teleport>
</template>
