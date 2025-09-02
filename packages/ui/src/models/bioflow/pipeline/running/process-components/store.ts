import { uniq } from 'lodash'
import { defineStore } from 'pinia'
import type { ShallowRef } from 'vue'
import type { BrFileTreeSelectProps } from '@bios/ui-br'
import { type FileRow, type FeedInfo, K_MERGE, K_REPEAT } from './input-views'

type InitPayload = { pipeline: BPipeline; modules: BModule[]; volumeTreeOptions?: BrFileTreeSelectProps }
export const useProcessStore = defineStore('running-process', () => {
  const inited = ref(false)
  const pipeline = shallowRef<BPipeline>() as ShallowRef<BPipeline>
  const modules = shallowRef<BModule[]>([])
  const volumeTreeOptions = shallowRef<BrFileTreeSelectProps>()

  const steps = ref<BPipelineStep[]>([])
  const feeds = ref<FeedInfo[]>([])
  const files = ref<FileRow[]>([])
  const taskSteps = ref<BPipelineStep[]>([])
  const repeatNames = computed(() => {
    const names = uniq(files.value.map(r => r.Repeat)).filter(k => k !== K_MERGE)
    return names.length === 0 ? [K_REPEAT] : names
  })

  const init = (payload: InitPayload) => {
    pipeline.value = payload.pipeline
    modules.value = payload.modules
    volumeTreeOptions.value = payload.volumeTreeOptions
    steps.value = [...pipeline.value.steps]
    inited.value = true
  }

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
    repeatNames,
    taskSteps,
  }
})
