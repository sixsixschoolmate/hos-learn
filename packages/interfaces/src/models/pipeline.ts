declare global {
  type BPipelineStepX6Data = {
    position: { x: number; y: number }
    inports?: string[]
    outports?: string[]
  }

  type BPipelineX6Data = {
    graph: {
      zoom: number
      translate: { tx: number; ty: number }
    }
    startstep: {
      x6data: BPipelineStepX6Data
      module: {
        outputs: BModuleOutput[]
      }
    }
  }

  interface BPipelineStepFeed {
    id?: number
    required: boolean
    source: string
    param: BModuleParam
  }

  interface BPipelineStepDependency {
    id?: number
    prev: BPipelineStep
    outkey: BModuleOutput
    inkey: BModuleParam
    /** 转换器类型: 0 - none; 1 - global; 2 - complex */
    adapter_type: 0 | 1 | 2
    /** 转换器代码 */
    adapter_code: string
  }

  interface BPipelineStepComputingResource {
    id?: number
    snakemake_threads: number
    snakemake_runtime: string
    snakemake_mem_mb: number
    snakemake_disk_mb: number
  }

  type BPipelineStepParamItem = { name: string; value: any; $ref?: BModuleParam }

  interface BPipelineStep {
    id?: number
    uuid: string
    name: string
    description: string
    is_merge: boolean
    params: BPipelineStepParamItem[]
    feeds: BPipelineStepFeed[]
    dependencies: BPipelineStepDependency[]
    computing_resource: BPipelineStepComputingResource
    module: BModule
    running_mode: number
    running_docker_container: { id: number; name: string } | null
    running_docker_custom_image: string | null
    x6data: BPipelineStepX6Data | null
    // client only
    _is_start?: boolean
    running_docker_container_id: number
    // for subtask step
    $repeatName?: string
  }

  interface BPipelineComputingResource {
    id: number
    scheduler: 1 | 2
    snakemake_cores: number
    snakemake_jobs: number
    slurm_account: string
    slurm_partition: string
  }

  interface BPipeline extends BaseDataModel {
    background: number
    steps: BPipelineStep[]
    project: { id: number; uuid: string; name: string } | null
    columns: { name: string; description: string }[]
    computing_resource: BPipelineComputingResource
    templates: { name: string; value: string; description: string }[]
    x6data: BPipelineX6Data | null
  }
}

export type { BPipeline }
