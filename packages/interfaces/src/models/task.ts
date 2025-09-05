declare global {
  /** 任务图步骤: 继承【流程步骤】的所有字段，同时新增与样本信息相关的字段 */
  interface BGraphStep extends BPipelineStep {
    status: number
    submitted_at: number | null
    stopped_at: number | null
    /** 子任务关联的样本 */
    repeat: string
    /** 引用: 子任务关联的流程步骤对象 */
    step: BPipelineStep
    /** 引用: 子任务所属的任务图 */
    graph: BPipelineTask
    /** 各个输入参数获取到的文件路径 */
    inputs: { [param: string]: string[] }
  }
  type BGraphTask = BGraphStep
  type BGraphSubtask = BGraphStep
  type BSubtaskEx = BGraphStep

  interface BGraphStepView extends BGraphStep {}

  /** 流程任务（任务图）。
   * - 任务图本身就是一个特殊的流程, 它继承并包含【流程模板】的所有字段;
   * - 任务图额外包含【任务图步骤】列表, 每个步骤都包含与样本相关的信息;
   * - 任务图本身还包含输入文件和样本相关的信息;
   */
  interface BPipelineTask extends BPipeline {
    /** 任务图运行在哪一个分析服务器上 */
    server: BServer
    server_status?: number
    /** 任务图的运行状态 */
    status: number
    /** 任务图开始执行的毫秒时间戳 */
    submitted_at: number | null
    /** 任务图停止执行的毫秒时间戳 */
    stopped_at: number | null
    /** 任务图的任务列表 */
    subtasks: BGraphSubtask[]
    /** 任务图的输入文件组信息 */
    feeds: { name: string; type: 'repeat' | 'merge' }[]
    /** 任务图的输入文件列表 */
    files: { Repeat: string; Feed: string; FilePath: string; [key: string]: string }[]
    /** 任务图的样本信息 */
    repeats: { name: string; [key: string]: any }[]
  }
}

export {}
