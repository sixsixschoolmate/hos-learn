import type { Ref, ShallowRef } from 'vue'
import { ref, watch, computed, inject } from 'vue'
import { cloneDeep, debounce, isNil } from 'lodash'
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

/** Deprecated! 用于 NTabs 组件的 model 值，支持从 URL 读取，支持使用 localStorage 缓存到本地 */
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

type HashTabOption = {
  /** 保存标签数据的根对象 */
  rootKey?: string
  /** 第一次加载指定标签页时的回调 */
  onFirstLoad?: (tab: string) => Promise<void>
  /** 每次进入指定标签页时的回调 */
  onEnter?: (tab: string) => Promise<void>
}

/** Deprecated! Use `useLazyHashTabRef` instead! */
export const hashableLazyLoadingTabRef = (defaultValue: string, cachedKey?: string, options?: HashTabOption) => {
  const tabValue = hashableTabRef(defaultValue, cachedKey)
  const loadedTabs = reactive<Record<string, boolean>>({ [tabValue.value]: true })
  const execHooks = (val: string, mounted = false) => {
    const { onFirstLoad, onEnter } = options || {}
    // 仅在“直接进入目标标签页”或者“第一次从其他标签页手动切换到目标标签页”时执行 onFirstLoad
    if (onFirstLoad && (mounted || !loadedTabs[val])) onFirstLoad(val)
    if (onEnter) onEnter(val)
  }
  execHooks(tabValue.value, true)
  watch(tabValue, val => {
    execHooks(val)
    loadedTabs[val] = true
  })
  return { tabValue, loadedTabs }
}

const useHashTabRef = (defaultValue: string, cacheKey: string, rootKey?: string) => {
  rootKey = rootKey ?? 'site-lazy-hash-tabs'

  const route = useRoute()
  const router = useRouter()

  // 从 localStorage 恢复缓存数据，结合 URL hash 初始化标签页
  const cacheText = localStorage.getItem(rootKey) ?? '{}'
  const cacheData = JSON.parse(cacheText) as Record<string, string>
  const cacheValue = cacheData[cacheKey] ?? defaultValue
  const tabRef = ref(route.hash === '' ? cacheValue : route.hash.slice(1))

  // 切换标签页时保存到 localStorage 并更新 URL hash
  const handleChange = (val: string) => {
    cacheData[cacheKey] = val
    localStorage.setItem(rootKey, JSON.stringify(cacheData))
    router.replace({ ...route, hash: '#' + val })
  }
  watch(tabRef, handleChange, { immediate: true })

  // 支持 reset 方法重置标签页为默认值
  const reset = () => {
    tabRef.value = defaultValue
  }
  Object.defineProperty(tabRef, 'reset', { value: reset })

  // 优化响应式对象的类型推导
  return tabRef as Ref<string> & { reset: typeof reset }
}

export const useLazyHashTabRef = (defaultValue: string, cacheKey: string, options?: HashTabOption) => {
  const tabRef = useHashTabRef(defaultValue, cacheKey, options?.rootKey)
  const loadedTabs = reactive<Record<string, boolean>>({ [tabRef.value]: true })
  const execHooks = (val: string, mounted = false) => {
    const { onFirstLoad, onEnter } = options || {}
    // 仅在“直接进入目标标签页”或者“第一次从其他标签页手动切换到目标标签页”时执行 onFirstLoad
    if (onFirstLoad && (mounted || !loadedTabs[val])) onFirstLoad(val)
    if (onEnter) onEnter(val)
  }
  execHooks(tabRef.value, true)
  watch(tabRef, val => {
    execHooks(val)
    loadedTabs[val] = true
  })
  return { tabRef, loadedTabs }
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
export const getInject = <T>(
  key: string,
  options?: {
    required?: boolean
    message?: string
    errcode?: string
    alert?: boolean
  }
) => {
  const injected = inject(key)
  if ((options?.required ?? true) && isNil(injected)) {
    let message = options?.message ?? `应用需要注入 ${key}`
    if (options?.errcode) {
      message = `[${options.errcode}] ` + message
    }
    if (options?.alert ?? true) {
      BIOS.$message.error(message, { duration: 10000 })
      setTimeout(() => {
        throw new Error(message)
      }, 0)
    } else {
      throw new Error(message)
    }
  }
  return injected as T
}

export const getRequiredInject = <T>(key: string, comp: string) => {
  return getInject<T>(key, { required: true, message: `${comp} requires ${key}`, alert: true })
}

type LocaRefOptions = {
  debounce?: number
  /** 在数据从本地恢复后执行的回调 */
  onLoaded?: () => void | Promise<void>
  /** watch 监听选项 */
  watch?: {
    deep?: boolean
    immediate?: boolean
  }
}

const _LS_REF_MAPS = new Map<string, Ref>()

/** 支持通过 localforage 异步存取数据的响应式变量 */
export const useLargeStorageRef = <T>(value: any, cacheKey: string, options?: LocaRefOptions) => {
  const hasCachedRef = _LS_REF_MAPS.has(cacheKey)
  const data = (hasCachedRef ? _LS_REF_MAPS.get(cacheKey) : ref(value)) as Ref<T>
  const loaded = ref(false)

  if (hasCachedRef) {
    setTimeout(() => {
      loaded.value = true
      if (options?.onLoaded) options.onLoaded()
    }, 0)
  } else {
    localforage.getItem<T>(cacheKey).then(res => {
      loaded.value = true
      data.value = isNil(res) ? value : res!
      if (options?.onLoaded) options.onLoaded()
    })
  }

  const _dump_ = () => {
    localforage.setItem(cacheKey, cloneDeep(data.value))
  }

  const deb = options?.debounce ?? 0
  const dump = deb > 0 ? debounce(_dump_, deb) : _dump_
  watch(data, dump, options?.watch)

  _LS_REF_MAPS.set(cacheKey, data)
  return { data, loaded, dump }
}

export const isTestMode = () => {
  const params = new URLSearchParams(window.location.search)
  const val = params.get('test') ?? 'false'
  return ['true', '1'].includes(val.toLowerCase())
}

export type ComponentInstType<T extends abstract new (...args: any) => any> = InstanceType<T> & HTMLElement
export type ComponentInstRef<T extends abstract new (...args: any) => any> = Readonly<ShallowRef<ComponentInstType<T>>>

/** 提升 useTemplateRef 的类型推导。
 * @param options.settable 是否支持手动关联组件实例，使用形式为:
 * ```vue
 * <script setup lang="ts">
 * // 第一个参数不会起作用, 此时相当于 ref(),  只是 useInstRef 添加了组件类型的推导
 * const inst = useInstRef('inst', SomeComponent, { settable: true })
 * // 需要定义一个手动关联的函数
 * const setInst = (el: any) => { inst.value = el }
 * </script>
 *
 * <template>
 * <SomeComponent :ref="(el) => setInst(el)" />
 * </template>
 * ```
 */
export const useInstRef = <T extends abstract new (...args: any) => any>(key: string, VueComponent: T, options?: { settable?: boolean }) => {
  type D = ComponentInstType<typeof VueComponent>
  const inst = options?.settable ? ref<D>() : useTemplateRef<D>(key)
  return inst as Ref<D>
}

export const useNFormInstRef = (key: string) => {
  type T = import('naive-ui').FormInst
  const inst = useTemplateRef<T>(key)
  return inst as Ref<T>
}

/** 提供一个额外的 set 方法修改 ref 的数据 */
export const useSettableRef = <T>(getData: () => T) => {
  const data = ref(getData())
  return {
    data,
    setData: () => {
      data.value = getData()
    },
  }
}
