// #region 模板流程的上传和下载
type PipelineCommon<SP> = {
  id?: number
  name: string
  label: string
  uuid: string
  description: string
  tags: BDataTag[]
  /** 流程类型:
  - `1x`: 模板流程
  - `2x`: 基于【模板流程】的任务流程
  - `3x`: 基于【分析模块】的任务流程
  - `x0`: 全局流程
  - `x2`: 项目内流程 */
  type: BPipeType
  /** 输入文件组信息 */
  feeds: { name: string; type: BFeedType }[]
  /** 流程运行时输入文件列的定义(暂无特殊功能) */
  columns: { name: string; description: string }[]
  /** 流程级(任务图级)的资源参数 */
  resources: BPipelineResources
  /** 流程级(任务图级)的模板参数 */
  templates: BPipelineTemplateItem[]
  /** 项目内流程所属的项目 (BF) */
  project_uuid: string | null
  /** 流程级的制图信息 */
  x6data: BPipelineX6Data | null
  /** 流程步骤列表 */
  steps: SP[]
}

type PipelineUpload = PipelineCommon<StepUpload>
type PipelineDownload = PipelineCommon<StepDownload> & {
  /** 项目内流程所属的项目 (BA) */
  project: BProject | null
} & BDataModel
// #endregion

// #region 任务的上传和下载
type TaskCommon<SP, SK> = PipelineCommon<SP> & {
  server_id: number
  subtasks: SK[]
  files: any[]
  samples: any[]
}

type TaskUpload = TaskCommon<StepUpload, SubtaskUpload> & {
  /** 是否启用调试 */
  dev_enabled?: boolean
  /** 调试选项 */
  dev_options?: BTaskDevOptions
} & PipelineUpload
type TaskDownload = TaskCommon<StepDownload, SubtaskDownload> & {
  status: BTaskStatus
  server: BServer
  submitted_at: number | null
  stopped_at: number | null
  /** 从模块运行的任务可通过此字段访问对应的模块 */
  module: BModule | null
} & PipelineDownload
// #endregion

// #region 模板流程步骤的上传和下载
interface StepCommon<STEP> {
  id?: number
  name: string
  uuid: string
  description: string
  /** 用于区分步骤类型: Repeat(R)步骤, Merge(M)步骤 */
  is_merge: boolean
  /** 步骤的参数列表（参数项与模块的参数列表一致） */
  params: BStepParamItem[]
  /** 步骤的【用户】数据源：从用户指定的输入文件中获取数据 */
  feeds: BStepFeedItem[]
  /** 步骤的【依赖】数据源：从指定的上游步骤的输出中获取数据 */
  dependencies: BStepDependItem<STEP>[]
  /** 运行此步骤的默认资源参数 */
  resources: BStepResources
  /** 引用：步骤关联的模块对象 */
  module: BModule
  /** 步骤的运行方式 */
  running_mode: BStepRunningMode
  /** 以Docker镜像运行时，指定使用的预设镜像 */
  running_docker_container: { id: number; uuid: string; name: string } | null
  /** 以Docker镜像运行时，指定自定义镜像名称（优先级高于预设镜像） */
  running_docker_custom_image: string | null
  /** 步骤的X6图形化数据 */
  x6data: BStepX6Data | null
  /** 步骤模板变量 */
  templates: BPipelineTemplateItem[]
  // extra_data?: {}
}

interface StepUpload extends StepCommon<StepUpload> {
  /** UI专属: 是否是制图时虚拟的开始步骤 */
  _is_start?: boolean
  /** UI专属: 用户选择的预设镜像ID, 与 `running_docker_container` 等价 */
  running_docker_container_id?: number
  $metadata?: {
    /** 步骤所属的流程 */
    // pipeline?: BPipelineDownload
    /** 任务步骤关联的流程步骤 */
    step?: StepUpload
    /** 任务步骤所属的任务 */
    task?: TaskUpload
  }
}
interface StepDownload extends StepCommon<StepDownload> {
  id: number
  pipeline?: PipelineDownload
}
// #endregion

// #region 任务的子任务上传和下载
type SubtaskCommon<SP> = {
  step: SP
  repeat: string
  /** 各个输入参数获取到的文件路径 */
  inputs: { [param: string]: string[] }
}
type SubtaskUpload = SubtaskCommon<StepUpload> & StepUpload
type SubtaskDownload = SubtaskCommon<StepDownload> & {
  task: BTask // 子任务会附带任务基本信息
  status: BSubtaskStatus
  submitted_at: number | null
  stopped_at: number | null
} & StepDownload
// #endregion

declare global {
  /** 下载的模板流程 */
  // type BPipeline = PipelineDownload
  /** 下载的模板流程 */
  type BPipelineDownload = PipelineDownload
  /** 上传的模板流程 */
  type BPipelineUpload = PipelineUpload

  /** 下载的步骤 */
  // type BStep = StepDownload
  /** 下载的步骤 */
  // type BStepDownload = StepDownload
  /** 上传的步骤 */
  type BStepUpload = StepUpload

  /** 下载的任务 */
  type BTaskDownload = TaskDownload
  type BTask = TaskDownload
  /** 上传的任务 */
  type BTaskUpload = TaskUpload

  /** 下载的子任务 */
  type BSubtaskDownload = SubtaskDownload
  type BSubtask = BDataModel & SubtaskDownload
  /** 上传的子任务 */
  type BSubtaskUpload = SubtaskUpload

  //===================================================================

  type BPipeType = 10 | 12 | 20 | 22 | 30 | 32
  type BFeedType = 'repeat' | 'merge'
  type BStepRunningMode = 'DEFAULT' | 'DOCKER'
  type BTaskStatus =
    | 'CREATED'
    | 'PENDING'
    | 'RUNNING'
    | 'SUCCESS'
    | 'FAILED'
    | 'LOOSE_PAUSING'
    | 'STRICT_PAUSING'
    | 'PAUSED'
    | 'RETRYING'
    | 'MAX_RETRY_EXCEEDED'
  type BSubtaskStatus = 'PENDING' | 'RUNNING' | 'SUCCESS' | 'FAILED'
  type BSchedulerType = 'DEFAULT' | 'SLURM'

  type BTaskDevOptions = {
    mode: 'submit' | 'print' | 'download'
    /** WebApi 将提交任务到分析服务器 */
    submit: boolean
    /** WebApi 提交任务到分析服务器后不立即执行 */
    submit_but_not_exec: boolean
  }

  /** 描述 `pipeline.x6data` */
  type BPipelineX6Data = {
    graph: {
      zoom: number
      translate: { tx: number; ty: number }
    }
    startstep: {
      x6data: BStepX6Data
      module: {
        outputs: BModuleOutput[]
      }
    }
  }

  /** 描述 `step.x6data` */
  type BStepX6Data = {
    position?: { x: number; y: number }
    inports?: string[]
    outports?: string[]
  }

  /** 描述 `pipeline.templates[number]` 或者 `step.templates[number]` */
  interface BPipelineTemplateItem {
    name: string
    value: string
    description: string
  }

  /** 描述 `step.feeds[number]` */
  interface BStepFeedItem {
    id?: number
    required: boolean
    source: string
    param: BModuleParam
  }

  /** 描述 `step.dependencies[number]` */
  interface BStepDependItem<STEP = StepUpload> {
    id?: number
    prev: STEP
    outkey: BModuleOutput
    inkey: BModuleParam
    /** 转换器类型: 0 - none; 1 - global; 2 - complex */
    adapter_type: 0 | 1 | 2
    /** 转换器代码 */
    adapter_code: string
  }

  /** 描述 `step.params[number]` */
  interface BStepParamItem {
    name: string
    value: AnyType
  }

  /** 描述 `step.resources` */
  interface BStepResources {
    id?: number
    snakemake_threads: number
    snakemake_runtime: string
    snakemake_mem_mb: number
    snakemake_disk_mb: number
  }

  /** 描述 `pipeline.resources` */
  interface BPipelineResources {
    id: number
    scheduler: BSchedulerType
    snakemake_cores: number
    snakemake_jobs: number
    slurm_account: string
    slurm_partition: string
  }

  /** 描述用户输入文件的一行 */
  type BFileRow = {
    [key: string]: string
    Repeat: string
    Feed: string
    FilePath: string
  }

  type BFeedInfo = {
    name: string
    type: BFeedType
  }

  type BFileRowGroup = {
    repeat: string
    data: {
      feed: string
      rows: BFileRow[]
    }[]
  }

  interface BProject extends BDataModel {}
}

// prettier-ignore
const pipelineUploadKeys: (keyof PipelineUpload)[] = [
  'name', 'uuid', 'description', 'tags',
  'type', 'feeds', 'columns', 'resources',
  'templates', 'project_uuid', 'x6data', 'steps'
]

// prettier-ignore
const stepUploadKeys: (keyof StepUpload)[] = [
  'name', 'uuid', 'description', 'is_merge',
  'params', 'feeds', 'dependencies', 'resources',
  'module', 'running_mode', 'running_docker_container_id',
  'running_docker_custom_image', 'x6data', '_is_start', 'templates'
]

/** 将下载的流程转换为可上传的流程 */
export const toUploadablePipeline = (downPipeline: PipelineDownload): PipelineUpload => {
  type D = Pick<StepUpload & StepDownload, keyof StepUpload>
  return {
    ...pick(downPipeline, pipelineUploadKeys),
    steps: downPipeline.steps.map<StepUpload>(downStep => {
      const upStep: StepUpload = pick(downStep, stepUploadKeys) as D
      return { ...upStep, running_docker_container_id: undefined, _is_start: false }
    }),
  }
}
