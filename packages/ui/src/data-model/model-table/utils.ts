export interface BaseRecord {
  id: number
  name: string
  poster?: string | null
  description?: string
  /** 用户对该数据实例的操作权限信息 */
  permissions?: {
    [key: string]: boolean
    can_view: boolean
    can_edit: boolean
    can_delete: boolean
  }
}

export type PosterData<T> = {
  show: boolean
  src: string
  record: T | null
}

/** 条件为真时抛出异常 */
export const raise = (cond: boolean, message: string) => {
  if (cond) throw new Error(message)
}
