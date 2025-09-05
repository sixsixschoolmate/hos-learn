import { uniq } from 'lodash'
import { defineStore } from 'pinia'
import type { ShallowRef } from 'vue'
import type { BrFileTreeSelectProps } from '@bios/ui-br'
import { type FileRow, type FeedInfo, K_MERGE, K_REPEAT } from './input-views'

export type SubmitData = {}

export type SubmitMethod = (data: SubmitData) => Promise<BPipelineTask>

export interface ProcessProps {
  pipeline: BPipeline
  modules: BModule[]
  volumeTreeOptions?: BrFileTreeSelectProps
}

/**
 * 各个组件提供的数据:
 * 1. 流程图组件提供
 *  - `files`: `FileRow[]`
 *  - `feeds`: `FeedInfo[]`
 *  - `pipeGraphSteps`: `BPipelineStep[]`
 * 2. 输入组件提供
 *  - `files`: `FileRow[]`
 * 3. 任务图组件提供
 *  - `taskGraphSteps`: `BPipelineStep[]`
 *  - `subtaskSteps`: `BPipelineStep[]`
 * 4. 资源组件提供的其他信息
 */
export const useProcessStore = defineStore('running-process', () => {
  const inputEditor = useLocalStorage('bios-pipeline-run-input-mode', 'ui')
  const inputEditorError = ref<string | null>(null)
  const hasInputEditorError = computed(() => inputEditorError.value !== null)

  const inited = ref(false)
  const pipeline = shallowRef<BPipeline>() as ShallowRef<BPipeline>
  const modules = shallowRef<BModule[]>([])
  const volumeTreeOptions = shallowRef<BrFileTreeSelectProps>()

  const pipeGraphSteps = ref<BPipelineStep[]>([])
  const feeds = ref<FeedInfo[]>([])
  const files = ref<FileRow[]>([])
  const taskGraphSteps = ref<BPipelineStep[]>([])
  const subtaskSteps = ref<BPipelineStep[]>([])

  const repeatNames = computed(() => {
    const names = uniq(files.value.map(r => r.Repeat)).filter(k => k !== K_MERGE)
    return names.length === 0 ? [K_REPEAT] : names
  })

  const init = (props: ProcessProps) => {
    pipeline.value = props.pipeline
    modules.value = props.modules
    volumeTreeOptions.value = props.volumeTreeOptions
    pipeGraphSteps.value = [...pipeline.value.steps]
    inited.value = true
  }

  return {
    inputEditor,
    inputEditorError,
    hasInputEditorError,

    //== 数据初始化 ==//
    /** 本次运行的模板流程 */
    pipeline,
    /** 当前用户可用的模块列表 */
    modules,
    /** 当前用户可用的数据卷的文件树配置 */
    volumeTreeOptions,
    /** 是否已初始化 */
    inited,
    init,

    //== 运行步骤相关 ==//
    /** 用户输入文件组元信息 */
    feeds,
    /** 用户输入文件列表 */
    files,
    /** 包括 #default 在内的样本名称列表 */
    repeatNames,
    /** 用于初始化流程图的步骤列表 */
    pipeGraphSteps,
    /** 用于初始化任务图的步骤列表 */
    taskGraphSteps,
    /** 用于初始化子任务的步骤列表 */
    subtaskSteps,
  }
})
