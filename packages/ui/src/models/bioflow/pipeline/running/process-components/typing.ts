import type { DevOptionData } from '../../../chore'
import type { FeedInfo, FileRow } from './input-views'

export interface PipelineRunningData {
  /** 任务名称 */
  name: string
  /** 是否启用调试 */
  dev_enabled: boolean
  /** 调试选项 */
  dev_options?: DevOptionData
  /** 计算资源 */
  resources: Partial<BPipelineComputingResource>
  /** 流程步骤 */
  steps: BPipelineStep[]
  /** 子任务 */
  subtasks: BPipelineStep[]
  /** 数据源 */
  feeds: FeedInfo[]
  /** 文件 */
  files: FileRow[]
  /** 样本列表 */
  repeatNames: string[]
}
