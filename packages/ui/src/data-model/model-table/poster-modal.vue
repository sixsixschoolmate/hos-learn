<script setup lang="ts" generic="T">
import { NModal } from 'naive-ui'
import { type PosterData } from './utils'
withDefaults(defineProps<{
  imgId: string
  data: PosterData<T>
  height?: number
}>(), { height: 800 })
</script>

<template>
  <Teleport to="body">
    <n-modal v-model:show="data.show" closable>
      <img :id="imgId" :src="data.src" :height="height" />
    </n-modal>
  </Teleport>
</template>
