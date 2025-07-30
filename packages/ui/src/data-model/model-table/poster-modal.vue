<script setup lang="ts" generic="T extends BaseRecord">
import { NModal } from 'naive-ui'
import { raiseUnless } from '@bios/utils'
import { type BaseRecord, type PosterData } from './types'
import PosterUploader from './poster-uploader.vue'

const props = withDefaults(defineProps<{
  data: PosterData<T>
  imgId?: string
  height?: number
}>(), {
  height: 800
})

if (props.data.mode === 'view') {
  raiseUnless(props.imgId, "浏览模式下必须指定 imgId 属性")
}

const title = computed(() => `${props.data.record!.name} 的海报`)

const upload = async (_: string | File) => {
  return ""
}
const success = () => { }
</script>

<template>
  <Teleport to="body">
    <n-modal v-model:show="data.show" closable>
      <img v-if="data.mode === 'view'" :id="imgId" :src="data.src" :height="height" />
      <PosterUploader v-else :title="title" :upload="upload" class="w-600px" @success="success" />
    </n-modal>
  </Teleport>
</template>
