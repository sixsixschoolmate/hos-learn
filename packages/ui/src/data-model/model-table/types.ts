import type { UnwrapRef } from 'vue'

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
  mode: 'view' | 'edit' | null
  src: string
  // record: T | UnwrapRef<T> | null
  record: T | null
}
