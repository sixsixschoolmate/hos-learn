import type { Ref } from 'vue'
import { ref, watch, computed } from 'vue'
import { useRoute } from 'vue-router'
import { cloneDeep, debounce } from 'lodash'

/**
 * 结合了可读写响应式变量和计算响应式变量的特点：
 * - 响应式变量本身支持修改
 * - 当依赖的响应式变量改变时，会重置修改，根据依赖重新计算值
 */
export function computedRef<T>(
  // computedCallable: () => UnwrapRef<T>,
  computedCallable: () => T,
  options?: {
    /** 提供默认值 */
    defaultValue?: T | undefined
    /** 是否深度监测 computer 的返回值 */
    deep?: boolean
    /** 是否立即将 computer 的结果赋给目标变量 */
    immediate?: boolean
    /** 将 compter 结果赋给目标变量时是否使用全复制 */
    cloneDeep?: boolean
    debounce?: number
  }
) {
  const roRef = computed(computedCallable)
  const data = ref(options?.defaultValue)
  const reset = () => {
    data.value = options?.cloneDeep ? cloneDeep(roRef.value) : roRef.value
  }
  if (options?.debounce) {
    const debounced = debounce(reset, options?.debounce)
    watch(roRef, debounced, { immediate: true, ...options })
  } else {
    watch(roRef, reset, { immediate: true, ...options })
  }
  Object.defineProperty(data, 'reset', { value: reset })
  return data as Ref<T> & { reset: typeof reset }
}

export const useRoutePk = () => {
  const route = useRoute()
  return parseInt((route.params as any).pk as string)
}
