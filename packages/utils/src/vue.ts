import type { Ref } from 'vue'
import { ref, watch, computed } from 'vue'
import { cloneDeep, debounce } from 'lodash'
import { useRoute, useRouter } from 'vue-router'
import localforage from 'localforage'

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

/** 用于 NTabs 组件的 model 值，支持从 URL 读取，支持使用 localStorage 缓存到本地 */
export function hashableTabRef(defaultValue: string, cachedKey?: string) {
  const route = useRoute()
  const router = useRouter()

  let value: string
  if (cachedKey === undefined) {
    value = defaultValue
  } else {
    const val = localStorage.getItem(cachedKey)
    value = val === null ? defaultValue : val
  }

  const tabRef = ref(route.hash === '' ? value : route.hash.slice(1))

  const change = (v: string) => {
    if (cachedKey !== undefined) {
      localStorage.setItem(cachedKey, v)
    }
    router.replace({ ...route, hash: '#' + v })
  }

  watch(tabRef, change, { immediate: true })

  const reset = () => {
    tabRef.value = defaultValue
  }
  Object.defineProperty(tabRef, 'reset', { value: reset })
  return tabRef as Ref<string> & { reset: typeof reset }
}

/** 从 URL 查询参数中提取资源主键 */
export function useRouteQueryPk(name: string) {
  const route = useRoute()
  const data = { pk: -1, ok: true, error: '' }
  if (route.query[name] === undefined) {
    data.ok = false
    data.error = `Missing query parameter: ${name}`
    return data
  }
  try {
    data.pk = parseInt(route.query[name] as string)
  } catch (e) {
    data.ok = false
    data.error = `Invalid ${name} ID: ${route.query[name]}`
  }
  return data
}

/** 提取父组件注入的工具，并且提供一个确定的错误码方便调试 */
export const getInject = <T>(key: string, code: string) => {
  const res = inject(key)
  if (res === undefined) {
    throw new Error(`[${code}] 请使用 provide 注入 ${key}`)
  }
  return res as T
}

type LocaRefOptions = {
  debounce?: number
  /** 在数据从本地恢复后执行的回调 */
  onLoaded?: Function
  /** watch 监听选项 */
  watch?: {
    deep?: boolean
    immediate?: boolean
  }
}

const refMap = new Map<string, Ref>()

/** 支持通过 localforage 异步存取数据的响应式变量 */
export function largeStorageRef<T>(value: T, cacheKey: string, options?: LocaRefOptions) {
  // 未指定缓存键是返回普通的ref响应式变量
  if (isNil(cacheKey)) return ref(value)
  // 缓存响应式变量的引用，避免多次定义引用相同数据的响应式变量
  if (refMap.has(cacheKey)) return refMap.get(cacheKey) as Ref<T>
  // 新建响应式变量
  const data = ref<T>(value)
  // 从本地恢复数据
  localforage.getItem(cacheKey).then(result => {
    if (!isNil(result)) data.value = result as T
    if (options?.onLoaded) options.onLoaded()
  })
  // 将响应式变量的数据保存到本地
  const setData = (v: T) => localforage.setItem(cacheKey, v)
  const setDataDeb = options?.debounce && options.debounce > 0 ? debounce(setData, options.debounce) : setData
  const watchOptions = Object.assign({ deep: true }, options?.watch)
  watch(data, v => setDataDeb(v), watchOptions)
  // 缓存响应式变量的引用
  refMap.set(cacheKey, data)
  return data
}
