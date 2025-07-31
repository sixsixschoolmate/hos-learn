export const raise = (message: string) => {
  throw new Error(message)
}

export const raiseWhen = (cond: boolean, message: string) => {
  if (cond) throw new Error(message)
}

export const raiseUnless = (cond: any, message: string) => {
  if (!cond) throw new Error(message)
}

export const exdict = {
  /** 移除并返回指定数据对象的某个属性，类似于 Python 的 `{}.pop` */
  pop<T>(data: any, key: string, defaultValue?: T) {
    if (key in data) {
      const val: T = data[key]
      delete data[key]
      return val
    } else if (defaultValue === undefined) {
      throw new Error(`KeyError: ${key}`)
    } else {
      return defaultValue
    }
  },
  /** data 未定义时直接返回 undefined */
  pop2<T>(data: any | undefined, key: string, defaultValue?: T) {
    if (data === undefined) return undefined
    return this.pop(data, key, defaultValue)
  },
}
