<script setup lang="ts" generic="T extends BaseModel">
import { NModal } from 'naive-ui'
import { raiseUnless } from '@bios/utils/exjs'
import type { BaseModel, ModelPosterData } from '@bios/interfaces/models'
import PosterUploader from './poster-uploader.vue'

const props = withDefaults(
  defineProps<{
    data: ModelPosterData<T>
    /** 浏览模式下必须提供该配置 */
    viewOptions?: {
      imgId: string
      height?: number
    }
    /** 编辑模式下必须提供该配置 */
    editOptions?: {
      upload: (_1: T, _2: string | File) => Promise<{ path: string }>
    }
  }>(), {})

if (props.data.mode === 'view') {
  raiseUnless(props.viewOptions, "浏览模式下必须指定 viewOptions")
} else {
  raiseUnless(props.editOptions, "编辑模式下必须指定 editOptions")
}
const emit = defineEmits<{ (e: "finish", _1: T, _2: { success: boolean; path?: string }): void }>()

const title = computed(() => `${props.data.record!.name} 的海报`)
const upload = (file: string | File) => props.editOptions!.upload(props.data.record!, file)
const finish = (res: { success: boolean; path?: string }) => {
  if (res.success) {
    props.data.record!.poster = res.path
    props.data.show = false
    props.data.src = ""
    props.data.mode = null
  }
  emit('finish', props.data.record!, res)
}
</script>

<template>
  <Teleport to="body">
    <n-modal v-model:show="data.show" closable>
      <img v-if="data.mode === 'view'" :id="viewOptions!.imgId" :src="data.src" :height="viewOptions!.height ?? 800" />
      <PosterUploader v-else :title="title" :upload="upload" class="w-600px" @finished="finish" />
    </n-modal>
  </Teleport>
</template>
