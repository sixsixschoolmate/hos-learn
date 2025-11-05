import './data-tag'
import './module'
import './chart'
import './chart-preload'
import './chart-component'
import './chart-input-adapter'
import './pipeline'
import './server'
import './volume'
import './report'

declare global {
  /** 提供 BIOFLOW 数据模型的四个基本字段: `id`, `uuid`, `name`, `description` */
  interface BCoreModel {
    id: number
    uuid: string
    name: string
    // label: string
    description: string
  }

  /**
   * 继承自 `BCoreModel` 接口, 其中
   * - `BCoreModel` 接口提供四个基本字段: `id`, `uuid`, `name`, `description`
   * - 自身提供四个表时间戳或用户的字段: `created_at`, `updated_at`, `creator`, `updater`
   * - 自身提供的表数据特性和权限的几个字段: `tags`, `poster`, `permissions`
   */
  interface BDataModel extends BCoreModel {
    /** 创建此资源的毫秒时间戳 */
    created_at: number
    /** 最后更新此资源的毫秒时间戳 */
    updated_at: number
    /** 创建此资源的用户 */
    creator: any
    /** 最后更新此资源的用户 */
    updater: any
    /** 此资源的标签列表（请确保该类资源启用了标签功能） */
    tags: BDataTag[]
    /** 此资源的海报 URL 地址（请确保该类资源启用了海报功能） */
    poster?: string
    /** 当前用户对该资源的操作权限信息（请确保该类资源启用了权限功能） */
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
