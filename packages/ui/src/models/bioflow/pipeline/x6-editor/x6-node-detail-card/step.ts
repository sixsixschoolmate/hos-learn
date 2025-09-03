import { defineStore } from 'pinia'
import { useSettableRef } from '@bios/utils/vue'

const defineStoreFactory = (rawStep: X6Step) => {
  return defineStore(`step-detail-${rawStep.uuid}`, () => {
    const step = shallowRef(rawStep)

    const { data: baseData, setData: setBaseData } = useSettableRef(() => {
      return pick(rawStep, [
        'name',
        'description',
        'is_merge',
        'running_mode',
        'running_docker_container',
        'running_docker_custom_image',
        'running_docker_container_id',
      ])
    })

    const { data: paramData, setData: setParamData } = useSettableRef(() => {
      return Object.fromEntries(rawStep.params.map(d => [d.name, d.value]))
    })

    const { data: resourceData, setData: setResourceData } = useSettableRef(() => ({ ...rawStep.computing_resource }))

    /** 发生更新的步骤数据 */
    const getUpdatedStepPartialData = () => {
      return {
        ...baseData.value,
        params: rawStep.params.map(d => ({ ...d, value: paramData.value[d.name] })),
        computing_resource: resourceData.value,
      } as Partial<X6Step>
    }

    // 用于强制重新渲染 NTabs 节点
    const { data: key, setData: updateKey } = useSettableRef(() => Date.now().toString())

    const reRender = () => {
      setBaseData()
      setParamData()
      setResourceData()
      updateKey()
    }

    return { step, baseData, paramData, resourceData, getUpdatedStepPartialData, reRender, key }
  })
}

type UseStoreType = ReturnType<typeof defineStoreFactory>
const cachedUseStoreData: Record<string, UseStoreType> = {}

export const getUseStepDetailStore = (step: X6Step) => {
  if (!cachedUseStoreData[step.uuid]) {
    cachedUseStoreData[step.uuid] = defineStoreFactory(step)
  }
  return cachedUseStoreData[step.uuid]
}

export type StepDetailStoreType = ReturnType<UseStoreType>
