<script setup lang="ts">
import { VueDraggable } from 'vue-draggable-plus'

type Item = { id: string; name: string; editable: boolean }
const props = defineProps<{ value: Item[] }>()
const emit = defineEmits<{ (e: 'update:value', _1: Item[]): void }>()

const items = ref(props.value.map(d => ({ ...d, editable: false })))
watch(items, ds => emit('update:value', ds), { deep: true })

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
</script>

<template>
  <div class="w-full h-full sy-2">
    <VueDraggable v-model="items" :animation="150" class="sy-2 rounded">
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
    </VueDraggable>
    <div class="h-6 bg-gray-500/5 rounded p-3">
      <n-button text class="w-full h-full" @click="add"><i-mdi-light-plus /></n-button>
    </div>
  </div>
</template>
