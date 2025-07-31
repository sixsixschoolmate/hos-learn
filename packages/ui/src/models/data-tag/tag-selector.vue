<script setup lang="ts">
type Tag = Required<Pick<BDataTag, 'label' | 'value'>> & Partial<Pick<BDataTag, 'id'>>

const props = defineProps<{ value?: Tag[]; items: BDataTag[] }>()
const emit = defineEmits<{ (e: 'update:value', _1: Tag[]): void }>()

const checked = ref(props.value?.map(x => x.value) ?? [])
const options = computed(() => props.items.map(({ label, value }) => ({ label, value })))
const qd = computed(() => Object.fromEntries(props.items.map(x => [x.value, x])))
const update = (vs: string[]) => {
  const newTags = vs.map(v => qd.value[v] ? qd.value[v] : { label: v, value: v } as Tag)
  emit('update:value', newTags)
}
</script>

<template>
  <n-select v-model:value="checked" :options="options" filterable tag multiple placeholder="选择或输入一个或多个标签"
    @update:value="update" />
</template>
