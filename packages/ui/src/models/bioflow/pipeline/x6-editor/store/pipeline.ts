import { defineStore } from 'pinia'
import { uuidv4 } from '@bios/utils/exjs'
import { getSourceDataFromPipeline, fixPipelineSteps, getStencilData } from './pipeline.utils'

const useStore = defineStore('bios-x6-pipeline-store', () => {
  const prepared = ref(false)
  const pipeline = ref<BPipeline>()
  const steps = ref<X6Step[]>([])
  const modules = ref<BModule[]>([])
  const moduleQueryDict = computed(() => Object.fromEntries(modules.value.map(m => [m.id, m])))
  const moduleOptions = computed(() => modules.value.map(m => ({ value: m.id, label: m.name })))

  const init = (payload: { pipeline: BPipeline; modules: BModule[]; isDepFirst?: boolean }) => {
    modules.value = payload.modules
    steps.value = fixPipelineSteps(payload.pipeline.steps, moduleQueryDict.value, payload.isDepFirst)
    pipeline.value = payload.pipeline
    pipeline.value.steps = steps.value
    prepared.value = true
  }

  const createStep = (nodeData: X6NodeData) => {
    const steps = pipeline.value!.steps
    const module = moduleQueryDict.value[nodeData.module!.id]

    let suffixIndex = 1
    let expectedNewStepName = module.name
    while (steps.find(step => step.name === expectedNewStepName)) {
      expectedNewStepName = `${module.name}_${suffixIndex++}`
    }

    const feeds: BPipelineStepFeed[] = []
    const params: BPipelineStepParamItem[] = []
    module.params.forEach(param => {
      if (param.is_input) {
        feeds.push({ param, source: param.is_multi_feeds ? [] : '', required: param.required })
      } else {
        params.push({ name: param.name, value: param.default })
      }
    })

    const step: X6Step = {
      uuid: uuidv4(),
      name: nodeData.name,
      description: '',
      is_merge: false,
      module: module,
      params,
      feeds,
      dependencies: [],
      computing_resource: { snakemake_threads: -1, snakemake_runtime: '', snakemake_mem_mb: -1, snakemake_disk_mb: -1 },
      running_mode: 1,
      running_docker_container: null,
      running_docker_custom_image: null,
    }
    steps.push(step)
    return step
  }

  const removeStep = (nodeData: X6NodeData) => {
    const step_uuid = nodeData.step!.uuid
    pipeline.value!.steps = pipeline.value!.steps.filter(s => s.uuid !== step_uuid)
    // 同时删除其他步骤对该步骤的依赖
    pipeline.value!.steps.forEach(s => {
      s.dependencies = s.dependencies.filter(d => d.prev.uuid !== step_uuid)
    })
  }

  return {
    prepared,
    pipeline: pipeline as Ref<BPipeline>,
    steps,
    modules,
    moduleOptions,
    moduleQueryDict,
    init,
    createStep,
    removeStep,
    findStepByID: (id: number) => steps.value.find(step => step.id === id),
    findStepByUUID: (uuid: string) => steps.value.find(step => step.uuid === uuid),
    findStepIndexByUUID: (uuid: string) => steps.value.findIndex(step => step.uuid === uuid),
    findStepByName: (name: string) => steps.value.find(step => step.name === name),
    getStencilData: () => getStencilData(modules.value),
    getGraphData: () => getSourceDataFromPipeline(steps.value, moduleQueryDict.value),
  }
})

declare global {
  const useX6PipelineStore: typeof useStore
  interface Window {
    useX6PipelineStore: typeof useStore
  }
}

window.useX6PipelineStore = useStore
