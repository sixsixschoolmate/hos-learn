import './data-tag'
import './module'
import './graph'
import './subtask'
import './chart'
import './chart-preload'
import './chart-component'
import './chart-input-adapter'
import './pipeline'
import './server'
import './volume'

declare global {
  interface BaseDataModel {
    id: number
    uuid: string
    name: string
    description: string
    created_at: number
    updated_at: number
    created_by: any
    updated_by: any
    tags: BDataTag[]
    poster?: string
    permissions?: {
      [key: string]: boolean
      can_view: boolean
      can_edit: boolean
      can_delete: boolean
    }
  }

  interface BDemoDataItem {
    name: string
    datasets: {
      filekey: string
      files: string[]
    }[]
  }

  /** 资源海报的展示数据 */
  type ModelPosterData<T> = {
    show: boolean
    mode: 'view' | 'edit' | null
    src: string
    record: T | null
  }
}
