import { ref, watch } from 'vue'
import localforage from 'localforage'
import { cloneDeep, isNil } from 'lodash'
import type { Ref, UnwrapRef } from 'vue'

export function fileSplite(file: File, chunkSize: number): Blob[] {
  const chunks: Blob[] = []
  const totalChunks = Math.ceil(file.size / chunkSize)
  for (let i = 0; i < totalChunks; i++) {
    const chunk = file.slice(i * chunkSize, (i + 1) * chunkSize)
    chunks.push(chunk)
  }
  return chunks
}

export type LocaRefOptions = {
  key?: string
  afterInited?: Function
  watchOptions?: {
    deep?: boolean
    immediate?: boolean
    debounce?: number
  }
}

const refMap = new Map<string, Ref>()
/** 支持通过 localforage 异步存取数据的响应式变量 */
export function largeStorageRef<T>(value: T, key?: string, options?: LocaRefOptions) {
  const { watchOptions } = options ?? {}
  if (isNil(key)) return ref(value)
  if (refMap.has(key)) return refMap.get(key) as Ref<T>
  const data = ref<T>(value)
  localforage.getItem(key).then(result => {
    if (!isNil(result)) data.value = result as UnwrapRef<T>
    if (options?.afterInited) options.afterInited()
  })
  watch(data, v => localforage.setItem(key, cloneDeep(v)), { deep: true, ...watchOptions })
  refMap.set(key, data)
  return data
}
