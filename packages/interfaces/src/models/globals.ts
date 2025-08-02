import './data-tag'
import './module'
import './graph'
import './chart'
import './chart-preload'
import './chart-component'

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
}
