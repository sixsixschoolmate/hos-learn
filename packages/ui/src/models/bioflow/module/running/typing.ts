import type { BrUploadedFileOrList } from '@bios/ui-br'
import type { DevOptionData } from '../../chore'

type ParamValueType = any
export type ModuleRunningData = {
  /** 任务名称（任务图名称、子任务名称） */
  name: string
  /** 分析参数（普通参数、输出参数） */
  params: { [paramName: string]: ParamValueType }
  /** 输入文件（输入参数） */
  files: { [paramName: string]: BrUploadedFileOrList }
  resources: {
    graph: BPipelineComputingResource
    subtask: BPipelineStepComputingResource
  }
  dev_enabled: boolean
  dev_options?: DevOptionData
}
