import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { raiseUnless } from '@bios/utils/exjs'

export const usePipelineStore = defineStore('bios-active-pipeline', () => {
  const inited = ref(false)
  const pipeline = ref<BPipelineUpload>()
  const modules = ref<BModule[]>([])
  const moduleQueryDict = computed<Record<number, BModule>>(() => Object.fromEntries(modules.value.map(x => [x.id, x])))

  const init = (_pipeline: BPipelineDownload, _modules: BModule[]) => {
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
          if (Array.isArray(feed.source)) {
            feed.source = feed.source.length > 0 ? feed.source[0] : ''
          } else {
            feed.source = isEmpty(feed.source) ? '' : feed.source
          }
        } else {
          step.feeds.push({ param, required: param.required, source: '' })
        }
      })
    })
  }

  const createNewStep = (moduleId: number) => {
    raiseUnless(inited.value, '[0x30fc] pipelineStore is not initialized')
    const module = moduleQueryDict.value[moduleId]
    raiseUnless(module, `[0x30fd] module with id ${moduleId} not found`)

    let suffixIndex = 1
    let expectedNewStepName = module.name
    while (pipeline.value!.steps.find(step => step.name === expectedNewStepName)) {
      expectedNewStepName = `${module.name}_${suffixIndex++}`
    }

    const feeds: BStepFeedItem[] = []
    const params: BStepParamItem[] = []
    module.params.forEach(param => {
      if (param.is_input) {
        feeds.push({ param, source: '', required: param.required })
      } else {
        params.push({ name: param.name, value: param.default })
      }
    })

    const step: BStepUpload = {
      uuid: BIOS.uuid(),
      name: expectedNewStepName,
      description: '',
      is_merge: false,
      module: module,
      params,
      feeds,
      dependencies: [],
      templates: [],
      resources: { snakemake_threads: -1, snakemake_runtime: '', snakemake_mem_mb: -1, snakemake_disk_mb: -1 },
      running_mode: 'DEFAULT',
      running_docker_container: null,
      running_docker_custom_image: '',
      running_docker_container_id: 0,
      x6data: null,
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
    pipeline: pipeline as Ref<BPipelineUpload>,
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
