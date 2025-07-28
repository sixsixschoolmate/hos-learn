import saveAs from 'file-saver'
import type { AxiosResponse } from 'axios'

/** 查询参数集合 */
export interface QueryParams {
  [x: string]: any
  /** 限制返回的字段，自持字符串数组或者逗号分隔的字符串 */
  fields?: string | string[]
  /** 限制资源创建者 */
  Q_created_by__id?: number[]
  /** 限制资源更新者 */
  Q_updated_by__id?: number[]
}

/** 分页请求返回的数据 */
export type PagedResponseData<T> = {
  page: number
  pages: number
  page_size: number
  total: number
  rows: T[]
}

/** 优先级: `window.$message` > `console.log` */
export const $message = (window as any)['$message'] ?? {
  success: console.log,
  error: console.error,
}

/** 移除并返回指定数据对象的某个属性，类似于 Python 的 `{}.pop` */
export const pop = <T>(data: any, key: string, defaultValue?: T) => {
  if (key in data) {
    const val: T = data[key]
    delete data[key]
    return val
  } else if (defaultValue === undefined) {
    throw new Error(`KeyError: ${key}`)
  } else {
    return defaultValue
  }
}

export const parseFileResponse = (
  response: AxiosResponse,
  options?: {
    saveAs?: string | boolean
  }
) => {
  let filename = /filename="(.*)"/.exec(response.headers['content-disposition'])![1]
  if (options?.saveAs) {
    if (typeof options.saveAs === 'string') {
      filename = options.saveAs
    }
    saveAs(response.data, filename)
  }
  return { data: response.data as Blob, filename }
}
