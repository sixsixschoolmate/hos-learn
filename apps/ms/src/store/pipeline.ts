import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { raiseUnless, uuidv4 } from '@bios/utils/exjs'

export const usePipelineStore = defineStore('bios-active-pipeline', () => {
  const inited = ref(false)
  const pipeline = ref<BPipeline>()
  const modules = ref<BModule[]>([])
  // const moduleOptions = computed(() => modules.value.map(v => ({ label: v.name, value: v.id })))
  const moduleQueryDict = computed<Record<number, BModule>>(() => Object.fromEntries(modules.value.map(x => [x.id, x])))

  //   let defaultResources: BPipelineStepComputingResource | undefined = undefined
  // let originPipeline: BPipeline | null = null

  const init = (_pipeline: BPipeline, _modules: BModule[]) => {
    inited.value = true
    modules.value = _modules
    // initPipeline(bps)
    // originPipeline = cloneDeep(_pipeline)

    pipeline.value = _pipeline
    pipeline.value.steps.forEach(step => {
      // 本步骤关联的模块的所有输入参数
      const iparams = moduleQueryDict.value[step.module.id].params.filter(p => p.is_input)
      iparams.forEach(param => {
        const feed = step.feeds.find(x => x.param.id === param.id)
        if (feed) {
          feed.param = param
          feed.required = param.required
          // 参数支持多文件组输入时确保 feed.source 是数组，否则确保其为单值
          if (param.is_multi_feeds) {
            if (!Array.isArray(feed.source)) {
              feed.source = feed.source ? [feed.source] : []
            }
          } else {
            if (Array.isArray(feed.source)) {
              feed.source = feed.source.length > 0 ? feed.source[0] : ''
            } else {
              feed.source = isEmpty(feed.source) ? '' : feed.source
            }
          }
        } else {
          const source = param.is_multi_feeds ? [] : ''
          step.feeds.push({ param, required: param.required, source })
        }
      })
    })
  }

  //   const setDefaultResources = (resources: BPipelineStepComputingResource) => (defaultResources = resources)

  const createNewStep = (moduleId: number) => {
    raiseUnless(inited.value, '[0x30fc] pipelineStore is not initialized')
    const module = moduleQueryDict.value[moduleId]
    raiseUnless(module, `[0x30fd] module with id ${moduleId} not found`)

    let suffixIndex = 1
    let expectedNewStepName = module.name
    while (pipeline.value!.steps.find(step => step.name === expectedNewStepName)) {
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

    const step: BPipelineStep = {
      uuid: uuidv4(),
      name: expectedNewStepName,
      is_merge: false,
      module: module,
      params,
      feeds,
      dependencies: [],
      computing_resource: { snakemake_threads: -1, snakemake_runtime: '', snakemake_mem_mb: -1, snakemake_disk_mb: -1 },
    }
    pipeline.value!.steps.push(step)
    return step
  }

  // const getFork = (steps: BPipelineStep[]) => {
  //   if (!originPipeline) return false
  //   const originSteps = originPipeline.steps
  //   if (steps.length !== originSteps.length) return true
  //   for (let i = 0; i < steps.length; i++) {
  //     const originStep = originSteps.find(V => V.name === steps[i].name)
  //     if (!originStep) return true
  //     if (steps[i].module.id !== originStep.module.id || steps[i].dependencies.length !== originStep.dependencies.length) return true
  //     const filteredFeed = steps[i].feeds.filter(v => v.source && v.source.length > 0)
  //     const originFilteredFeed = originStep.feeds.filter(v => v.source && v.source.length > 0)
  //     const feedStr = filteredFeed
  //       .map(v => v.key)
  //       .sort()
  //       .join(',')
  //     const originFeedStr = originFilteredFeed
  //       .map(v => v.key)
  //       .sort()
  //       .join(',')
  //     const depStr = steps[i].dependencies.map(v => `${v.prev}_${v.outkey}_${v.inkey}`).join(',')
  //     const originDepStr = originStep.dependencies.map(v => `${v.prev}_${v.outkey}_${v.inkey}`).join(',')
  //     if (filteredFeed.length !== originFilteredFeed.length || feedStr !== originFeedStr || depStr !== originDepStr) return true
  //   }
  //   return false
  // }

  return {
    /** 注意：此响应式变量的 `.value` 运行时可能为 `undefined` */
    pipeline: pipeline as Ref<BPipeline>,
    modules,
    moduleQueryDict,
    // moduleOptions,
    // moduleMap: moduleQueryDict,
    init,
    inited,
    createNewStep,
    // getFork,
    // setDefaultResources,
  }
})

export type PipelineStoreType = ReturnType<typeof usePipelineStore>
