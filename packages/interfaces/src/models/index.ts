/** 资源模型的底模 */
export interface BaseModel {
  id: number
  name: string
  poster?: string | null
  description?: string
  tags?: BDataTag[]
  created_at?: number
  created_by?: { id: number; name: string }
  updated_at?: number
  updated_by?: { id: number; name: string }
  /** 用户对该数据实例的操作权限信息 */
  permissions?: {
    [key: string]: boolean
    can_view: boolean
    can_edit: boolean
    can_delete: boolean
  }
}

/** 资源海报的展示数据 */
export type ModelPosterData<T> = {
  show: boolean
  mode: 'view' | 'edit' | null
  src: string
  record: T | null
}
