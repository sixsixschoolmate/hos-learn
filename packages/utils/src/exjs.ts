export const raise = (message: string) => {
  throw new Error(message)
}

export const raiseWhen = (cond: boolean, message: string) => {
  if (cond) throw new Error(message)
}

export const raiseUnless = (cond: any, message: string, alert = false) => {
  if (!!cond) return
  if (alert) {
    BIOS.$message.error(message, { duration: 10000 })
    setTimeout(() => {
      throw new Error(message)
    }, 0)
  } else {
    throw new Error(message)
  }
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

// 计算两个对象（支持数组和嵌套对象）之间的差异，返回差异部分
type DiffResult = {
  [key: string]: any
}

export const diffObjects = (a: any, b: any) => {
  if (a === b) return {}
  const diff: DiffResult = {}
  const keys = new Set([...Object.keys(a), ...Object.keys(b)])
  for (const key of keys) {
    if (!deepEqual(a[key], b[key])) {
      diff[key] = b[key]
    }
  }
  return diff
}

/** 依赖的深度比较函数, 支持基本类型、对象和数组 */
export const deepEqual = (a: any, b: any) => {
  if (a === b) return true
  // 都是数组
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false
    for (let i = 0; i < a.length; i++) {
      if (!deepEqual(a[i], b[i])) return false
    }
    return true
  }
  // 都是对象
  if (typeof a === 'object' && typeof b === 'object' && a && b) {
    const keysA = Object.keys(a)
    const keysB = Object.keys(b)
    if (keysA.length !== keysB.length) return false
    const keys = new Set([...keysA, ...keysB])
    for (const key of keys) {
      if (!deepEqual(a[key], b[key])) return false
    }
    return true
  }
  // 类型不一致
  return false
}

// 生成 uuid v4
export const uuidv4 = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

export const hashObject = <T extends Object>(data: T) => {
  const str = JSON.stringify(data)
  let hash = 5381
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) + hash + str.charCodeAt(i)
    hash = hash & 0xffffffff
  }
  return Math.abs(hash).toString(16)
}
