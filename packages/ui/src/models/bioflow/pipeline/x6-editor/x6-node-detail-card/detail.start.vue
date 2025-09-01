<script setup lang="ts">
import DraggablePortList from './draggable-port-list.vue'

const props = defineProps<{ step: X6Step }>()
const emit = defineEmits<{
  (e: 'close'): void
  (e: 'submit', data: Partial<X6Step>): void
}>()

const items = ref(props.step.module.outputs.map(({ name }) => ({ id: name, name })))
const controlOptions = inject('x6ControlOptions') as X6ControlOption
const portListProps = controlOptions.disableStartNodeDetailOperations
  ? { can_add: false, can_edit: false, can_delete: false }
  : { can_add: true, can_edit: true, can_delete: true }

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
    <DraggablePortList v-model:value="items" v-bind="portListProps" class="w-400px" />
  </n-card>
</template>
