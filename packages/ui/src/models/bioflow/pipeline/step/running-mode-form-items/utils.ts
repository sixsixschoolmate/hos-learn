import type { FormRules } from 'naive-ui'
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

export const useCachedModuleContainers = (moduleId: Ref<number>, getModuleContainerList: (m: number) => Promise<BModuleContainer[]>) => {
  const { getContainers } = useCachedModuleContainersStore()
  const { data: containers, run } = useRequest(() => getContainers(moduleId.value, () => getModuleContainerList(moduleId.value)))
  const containerOptions = computed(() => containers.value?.map(c => ({ label: c.shortname, value: c.id })) ?? [])
  watch(moduleId, run)
  return { containers, containerOptions }
}

export const StepRunningMode: Record<string, number> = {
  Shell: 1,
  // Conda: 2,
  Docker: 3,
} as const

export const StepRunningModeOptions = [
  { label: '在默认Shell下运行', value: StepRunningMode.Shell },
  { label: '在Docker容器中运行', value: StepRunningMode.Docker },
  // { label: '在Conda环境中运行', value: StepRunningMode.Conda },
]

export type RunningModeDataType = {
  running_mode: number
  running_docker_container: BModuleContainer | null
  running_docker_container_id: number | null
  running_docker_custom_image: string | null
}

// 与组件匹配的表单验证规则
export const getStepRunningModeFormRules = (form: Ref<any>): FormRules => {
  return {
    running_mode: [{ required: true }],
    $running_docker_image: [
      {
        required: form.value.running_mode === StepRunningMode.Docker,
        validator() {
          const d = form.value
          if (!d.running_docker_container_id && !d.running_docker_custom_image) {
            return new Error('请至少选择一个Docker镜像版本或输入自定义镜像名称')
          }
        },
      },
    ],
  }
}
