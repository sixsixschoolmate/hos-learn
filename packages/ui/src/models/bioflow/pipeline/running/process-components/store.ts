import { defineStore } from 'pinia'
import type { ShallowRef } from 'vue'
import type { BrFileTreeSelectProps } from '@bios/ui-br'
import type { FileRow, FeedInfo } from './input-views'

type InitPayload = { pipeline: BPipeline; modules: BModule[]; volumeTreeOptions?: BrFileTreeSelectProps }
export const useProcessStore = defineStore('running-process', () => {
  const inited = ref(false)
  const pipeline = shallowRef<BPipeline>() as ShallowRef<BPipeline>
  const modules = shallowRef<BModule[]>([])
  const volumeTreeOptions = shallowRef<BrFileTreeSelectProps>()
  const init = (payload: InitPayload) => {
    pipeline.value = payload.pipeline
    modules.value = payload.modules
    volumeTreeOptions.value = payload.volumeTreeOptions
    inited.value = true
  }

  const steps = ref<BPipelineStep[]>([])
  const feeds = ref<FeedInfo[]>([])
  const files = ref<FileRow[]>([])

  return {
    // init
    pipeline,
    modules,
    volumeTreeOptions,
    inited,
    init,
    // process data
    steps,
    feeds,
    files,
  }
})
