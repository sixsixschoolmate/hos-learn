import { pick } from 'lodash'
import { ref, watch } from 'vue'
import { hashableTabRef } from '@bios/utils/vue'
import { diffObjects } from '@bios/utils/exjs'

/** 只有打开标签页时才请求模块的镜像列表 */
export const useContainerLazyLoading = (page: 'detail' | 'edit', tab: string, load: () => Promise<BModuleContainer[]>) => {
  const tabValue = hashableTabRef('intro', `bios-module-${page}-active-tab`)
  const containers = ref<BModuleContainer[]>()
  watch(
    tabValue,
    async val => {
      if (val === tab) {
        if (containers.value === undefined) {
          containers.value = await window.biosBlock(load)
        }
      }
    },
    { immediate: true }
  )
  return { tabValue, containers }
}

/** 记录原始对象，当响应式对象发生变化时方便进行比对 */
export const useComparableRecords = <T>(initialRecord: T) => {
  const origin = cloneDeep(initialRecord)
  const record = ref(cloneDeep(initialRecord))
  /** 比较原始对象与差异数据的差异，对差异数据进行二次检验 */
  const diffWithDelta = (delta: any) => {
    const res = diffObjects(pick(origin, Object.keys(delta)), delta)
    return { delta: res, empty: isEmpty(res) }
  }
  return { origin, record, diffWithDelta }
}
