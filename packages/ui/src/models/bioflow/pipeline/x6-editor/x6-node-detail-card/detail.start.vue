<script setup lang="ts">
import { VueDraggable } from 'vue-draggable-plus'

const props = defineProps<{ step: X6Step }>()
const emit = defineEmits<{
  (e: 'close'): void
  (e: 'submit', data: Partial<X6Step>): void
}>()

const items = ref(props.step.module.outputs.map(({ name }) => ({ id: name, name, editable: false })))
const remove = (index: number) => items.value.splice(index, 1)
const add = () => {
  items.value.push({ id: `new-${Date.now()}`, name: `random_${Date.now()}`, editable: true })
  nextTick(() => inputRefs.value[items.value.length - 1].focus())
}

const inputRefs = ref<HTMLInputElement[]>([])
const edit = (index: number) => {
  items.value[index].editable = true
  nextTick(() => inputRefs.value[index].focus())
}
const onKeydown = (ev: KeyboardEvent) => {
  if (ev.key === 'Enter') {
    ev.preventDefault()
    ev.stopPropagation()
    const input = ev.target as HTMLInputElement
    input.blur()
  }
}

const submit = () => {
  const outputs = items.value.map(d => ({ name: d.name }))
  emit('submit', { module: Object.assign(props.step.module, { outputs }) })
}
</script>

<template>
  <n-card title="详情" class="w-450px min-h-[calc(100vh-100px)]" closable @close="emit('close')">
    <template #header-extra>
      <n-button type="primary" @click="submit">确定</n-button>
    </template>
    <div class="sx-2">
      <VueDraggable v-model="items" :animation="150" class="sy-2 w-400px  rounded">
        <div v-for="(item, index) in items" :key="item.id" class="cursor-move h-6 bg-gray-500/5 rounded p-3">
          <div class="fx-b items-center">
            <n-input ref="inputRefs" v-show="item.editable" v-model:value="item.name" size="small" class="w-200px!"
              placeholder="" @blur="item.editable = false" @keydown="onKeydown" />
            <span v-show="!item.editable" class="cursor-text" @dblclick="edit(index)">{{ item.name }}</span>
            <div class="sx-2">
              <n-button v-show="item.editable" text size="large" @click="item.editable = false">
                <i-teenyicons-tick-solid />
              </n-button>
              <n-button text size="large" @click="edit(index)">
                <i-circum-edit />
              </n-button>
              <n-button text size="large" @click="remove(index)">
                <i-material-symbols-light-close />
              </n-button>
            </div>
          </div>
        </div>
        <div class="h-6 bg-gray-500/5 rounded p-3">
          <n-button text class="w-full h-full" @click="add"><i-mdi-light-plus /></n-button>
        </div>
      </VueDraggable>
    </div>
  </n-card>
</template>
