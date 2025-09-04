export type SchedulerSceneKeyType = 'module' | 'graph' | 'subtask'

const SchedulerTypeData = { default: 1, slurm: 2 }
export const SchedulerTypeOptions = [
  { label: '默认', value: SchedulerTypeData.default },
  { label: 'SLURM', value: SchedulerTypeData.slurm },
]

// 不同调度器场景下的可用字段
const _SLURM_KEYS = ['slurm_account', 'slurm_partition']
const GRAPH_KEYS = ['scheduler', 'snakemake_cores', 'snakemake_jobs', ..._SLURM_KEYS]
const SUBTASK_KEYS = ['snakemake_threads', 'snakemake_mem_mb', 'snakemake_disk_mb', 'snakemake_runtime']
const MODULE_KEYS = [...GRAPH_KEYS, ...SUBTASK_KEYS]
const sceneData: Record<SchedulerSceneKeyType, string[]> = {
  module: MODULE_KEYS,
  graph: GRAPH_KEYS,
  subtask: SUBTASK_KEYS,
}

/** 所有场景都使用此数据中定义的字段默认值 */
export const DEFAULT_VALUE = {
  // graph
  scheduler: 1,
  snakemake_cores: 32,
  snakemake_jobs: 8,
  slurm_account: 'root',
  slurm_partition: 'normal',
  // subtask
  snakemake_threads: 8,
  snakemake_mem_mb: -1,
  snakemake_disk_mb: -1,
  snakemake_runtime: '96h',
}

export const useForm = <T>(props: { value: T }) => {
  const formInst = ref()
  const formData = ref<T>(Object.assign(DEFAULT_VALUE, props.value))
  const formRules = { scheduler: [{ required: true, message: '请选择作业调度器' }] }
  const isSlurm = computed(() => formData.value.scheduler === 2)
  const coreStep = computed(() => 4 - (formData.value.snakemake_cores! % 4))
  const memStep = computed(() => 1000 - (formData.value.snakemake_mem_mb! % 1000))
  const diskStep = computed(() => 1000 - (formData.value.snakemake_disk_mb! % 1000))
  return {
    formInst,
    formData,
    formRules,
    isSlurm,
    coreStep,
    memStep,
    diskStep,
  }
}

export const filterOnScene = <T>(scene: SchedulerSceneKeyType, raw: Partial<T>) => {
  let data = pick(raw, sceneData[scene])
  if (get(data, 'scheduler') !== SchedulerTypeData.slurm) {
    data = omit(data, _SLURM_KEYS)
  }
  return data
}

export const filterComputingResouce = (<T>(data: T, scene: SchedulerSceneKeyType) => {
  return filterOnScene<T>(scene, data)
}) as {
  (data: BPipelineComputingResource, scene: 'pipeline'): BPipelineComputingResource
  (data: BPipelineStepComputingResource, scene: 'subtask'): BPipelineStepComputingResource
  (data: BPipelineComputingResource & BPipelineStepComputingResource, scene: 'module'): BPipelineComputingResource & BPipelineStepComputingResource
}
