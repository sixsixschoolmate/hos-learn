declare global {
  interface BPipelineStepFeed {
    id: number
    index: number
    required: boolean
    source: string
    param: { id: number; name: string }
  }

  interface BPipelineStepDependency {
    id: number
    index: number
    prev: { id: number; name: string }
    outkey: { id: number; name: string }
    inkey: { id: number; name: string }
  }

  interface BPipelineStepComputingResource {
    id: number
    snakemake_threads: number
    snakemake_runtime: string
    snakemake_mem_mb: number
    snakemake_disk_mb: number
  }

  interface BPipelineStep {
    id: number
    index: number
    is_merge: boolean
    feeds: BPipelineStepFeed[]
    dependencies: BPipelineStepDependency[]
    computing_resource: BPipelineStepComputingResource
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
  }
}

export type { BPipeline }
