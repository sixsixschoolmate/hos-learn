<script setup lang="ts">
import { omit } from 'lodash'
import { ref, watchEffect } from 'vue'

type TagItem = { label: string; value: string }
const props = defineProps<{ tags: TagItem[] }>()
const emit = defineEmits(['update:tags'])

const tags = ref(props.tags ?? [])
watchEffect(() => emit('update:tags', tags.value))

const tag = ref('')
const add = () => {
  if (tag.value !== '' && !tags.value.find(d => d.value === tag.value)) {
    tags.value.push({ label: tag.value, value: tag.value })
  }
  tag.value = ''
}
const close = (item: TagItem) => (tags.value = tags.value.filter(d => d.value !== item.value))
</script>

<template>
  <div class="flex flex-col flex-grow space-y-1">
    <div class="flex space-x-2">
      <n-input v-model:value="tag" v-bind="omit(props, ['value'])" @keyup.enter="add" placeholder="请输入" />
      <n-button type="primary" class="rounded" @click="add">添加</n-button>
    </div>
    <div class="flex flex-wrap" style="list-style: none">
      <div v-for="d in tags" :key="d.value" class="mr-1 mb-1">
        <n-tag type="primary" closable @close="close(d)">{{ d.label }}</n-tag>
      </div>
    </div>
  </div>
</template>
