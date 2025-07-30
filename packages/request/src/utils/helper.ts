import saveAs from 'file-saver'
import type { AxiosResponse } from 'axios'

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
