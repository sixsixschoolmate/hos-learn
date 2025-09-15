declare global {
  /** 流程（流程模板） */
  interface BPipeline extends BDataModel {
    /** 流程产生的背景: 全局流程模板(1), 项目内流程模板(2), 任务流程(3) */
    scene: number
    /** 输入文件组信息 */
    feeds: { name: string; type: 'repeat' | 'merge' }[]
    /** 流程步骤列表 */
    steps: BPipelineStep[]
    /** 流程运行时输入文件列的定义(暂无特殊功能) */
    columns: { name: string; description: string }[]
    /** 流程级(任务图级)的资源参数 */
    resources: BPipelineResourceData
    /** 流程级(任务图级)的模板参数 */
    templates: BTemplateVar[]
    /** 流程级的制图信息 */
    x6data: BPipelineX6Data | null
    /** 项目内流程所属的项目 (BF) */
    project_uuid: string | null
    /** 项目内流程所属的项目 (BA) */
    project: BProject | null

    /** 从模块运行的任务可通过此字段访问对应的模块 */
    module: BModule | null
    /** 从流程运行的任务可通过此字段访问对应的流程 */
    // pipeline: BPipeline | null
  }

  /** 流程步骤 */
  interface BPipelineStep extends BCoreModel {
    /** 用于区分步骤类型: Repeat(R)步骤, Merge(M)步骤 */
    is_merge: boolean
    /** 步骤的参数列表（参数项与模块的参数列表一致） */
    params: BStepParam[]
    /** 步骤的【用户】数据源：从用户指定的输入文件中获取数据 */
    feeds: BStepFeed[]
    /** 步骤的【依赖】数据源：从指定的上游步骤的输出中获取数据 */
    dependencies: BStepDepend[]
    /** 运行此步骤的默认资源参数 */
    resources: BStepResourceData
    /** 引用：步骤关联的模块对象 */
    module: BModule
    /** 步骤的运行方式: 在默认Shell中直接运行(1), 以Docker镜像运行(3) */
    running_mode: number
    /** 以Docker镜像运行时，指定使用的预设镜像 */
    running_docker_container: { id: number; name: string } | null
    /** 以Docker镜像运行时，指定自定义镜像名称（优先级高于预设镜像） */
    running_docker_custom_image: string | null
    /** 步骤的X6图形化数据 */
    x6data: BStepX6Data | null
    /** 步骤模板变量 */
    templates: BTemplateVar[]
    /** UI专属: 是否是制图时虚拟的开始步骤 */
    _is_start?: boolean
    /** UI专属: 用户选择的预设镜像ID, 与 `running_docker_container` 等价 */
    running_docker_container_id: number
  }

  /** 描述 `pipeline.templates[number]` 或者 `step.templates[number]` */
  interface BTemplateVar {
    name: string
    value: string
    description: string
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

  /** 描述 `step.feeds[number]` */
  interface BStepFeed {
    id?: number
    required: boolean
    source: string
    param: BModuleParam
  }

  /** 描述 `step.dependencies[number]` */
  interface BStepDepend {
    id?: number
    prev: BPipelineStep
    outkey: BModuleOutput
    inkey: BModuleParam
    /** 转换器类型: 0 - none; 1 - global; 2 - complex */
    adapter_type: 0 | 1 | 2
    /** 转换器代码 */
    adapter_code: string
  }

  /** 描述 `step.params[number]` */
  interface BStepParam {
    name: string
    value: AnyType
    // $ref?: BModuleParam
  }

  /** 描述 `step.resources` */
  interface BStepResourceData {
    id?: number
    snakemake_threads: number
    snakemake_runtime: string
    snakemake_mem_mb: number
    snakemake_disk_mb: number
  }

  /** 描述 `pipeline.resources` */
  interface BPipelineResourceData {
    id: number
    scheduler: 1 | 2
    snakemake_cores: number
    snakemake_jobs: number
    slurm_account: string
    slurm_partition: string
  }

  // temp
  interface BProject extends BDataModel {}
}

export type { BPipeline }
