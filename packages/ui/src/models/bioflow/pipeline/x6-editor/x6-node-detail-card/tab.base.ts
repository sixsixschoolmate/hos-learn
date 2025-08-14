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
  const { data: containers, run } = useRequest(() => getContainers(moduleId.value, () => getModuleContainerList(moduleId.value)))
  const containerOptions = computed(() => containers.value?.map(c => ({ label: c.shortname, value: c.id })) ?? [])
  watch(moduleId, run)
  return { containers, containerOptions }
}

export type X6StepEx = X6Step & {
  running_docker_container_id?: number | null
}
