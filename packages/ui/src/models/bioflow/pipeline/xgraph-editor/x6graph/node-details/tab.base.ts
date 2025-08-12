export const StepRunningMode = {
  Shell: 1,
  Conda: 2,
  Docker: 3,
} as const

export const RUNNING_MODES = [
  { label: '在Docker容器中运行', value: StepRunningMode.Docker },
  { label: '在默认Shell下运行', value: StepRunningMode.Shell },
  // { label: '在Conda环境中运行', value: StepRunningMode.Conda },
]

///////////////////////////////////////////////////////////////////////////////

import { defineStore } from 'pinia'

/** 缓存模块的容器列表 */
export const useCachedModuleContainersStore = defineStore('cachedModuleContainers', () => {
  const cachedData = {} as Record<number, BModuleContainer[]>
  const getContainers = async (moduleId: number, request: () => Promise<BModuleContainer[]>) => {
    if (cachedData[moduleId]) {
      return cachedData[moduleId]
    }
    const containers = await request()
    cachedData[moduleId] = containers
    return containers
  }
  return { getContainers }
})

///////////////////////////////////////////////////////////////////////////////

import { getInject } from '@bios/utils/vue'

type GetModuleContainerList = (moduleId: number) => Promise<BModuleContainer[]>

export const useCachedModuleContainers = (moduleId: Ref<number>) => {
  const getModuleContainerList = getInject('getModuleContainerList', '0xb8ed8079') as GetModuleContainerList
  const { getContainers } = useCachedModuleContainersStore()
  const { data: containerOptions, run } = useRequest(async () => {
    const containers = await getContainers(moduleId.value, () => getModuleContainerList(moduleId.value))
    return containers.map(c => ({ label: c.shortname, value: c.id }))
  })
  watch(moduleId, run)
  return { containerOptions }
}

///////////////////////////////////////////////////////////////////////////////

import { USUAL_RULES } from '@bios/utils/form'

export type BPipelineStepEx = BPipelineStep & {
  running_docker_container_id?: number | null
}

export const useForm = (stepEx: Ref<BPipelineStepEx>) => {
  const formInst = ref()
  const formRules = computed(() => ({
    name: USUAL_RULES.isaVariableStringV2('步骤名称', { notify: true }),
    $docker_image: {
      validator() {
        const d = stepEx.value
        if (!d.running_docker_container_id && !d.running_docker_custom_image) {
          return USUAL_RULES.notify('请至少选择一个Docker镜像版本或输入自定义镜像名称')
        }
      },
    },
  }))
  const validate: () => Promise<void> = () => formInst.value?.validate()
  return { formInst, formRules, validate }
}
