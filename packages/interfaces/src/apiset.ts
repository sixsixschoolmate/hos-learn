import './globals'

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

declare global {
  type ApiType<T> = {
    /** 资源在后端 URL 中的关键词，通常与 ckey 一致 */
    routeKey: string
    getExtraUrl: (extra: string, pk?: number) => string
    /** 一次性获取所有资源 */
    list: (params?: QueryParams) => Promise<PagedResponseData<T>>
    listPaged: (params?: { page?: number; page_size?: number } & QueryParams) => Promise<PagedResponseData<T>>
    /** 获取资源详情 */
    retrieve: (pk: number, params?: QueryParams) => Promise<T>
    update: (pk: number, data: any) => Promise<T>
    create: (data: any) => Promise<T>
    /** 导出一个资源 */
    export: (_1: number, ...args: LeftArgs) => Promise<void>
    /** 删除一个资源 */
    destroy: (_1: number, ...args: LeftArgs) => Promise<boolean>
    /** 为指定的资源上传海报 */
    uploadPoster: (_1: number, _2: string | File, ...args: LeftArgs) => Promise<{ path: string }>
    /** 批量导入 */
    importInstances: <T>(
      files: File[],
      options?: {
        params?: any
        onfinish?: (_1: { ok: boolean; message: string; data: T | undefined }) => void
      }
    ) => Promise<void>
  }
}

export type { ApiType }
