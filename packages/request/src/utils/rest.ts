import saveAs from 'file-saver'
import type { AxiosInstance } from 'axios'
import type { QueryParams, PagedResponseData } from '@bios/interfaces/apiset'

/**
 * @param axios Axios 实例
 * @param routeKey 资源在URL中的关键词
 * @param getPrefix 自定义资源URL前缀，否则使用rtk的值作为前缀
 * @returns 一套请求方法集合
 */
export function getRestApiSet<T extends { id: number }>(axios: AxiosInstance, routeKey: string, getPrefix?: (routeKey: string) => string) {
  const prefix = getPrefix ? getPrefix(routeKey) : routeKey

  /** 非标准请求可以用此方法拼接请求 URL 路径 */
  const getExtraUrl = (extra: string, pk?: number) => (pk ? `${prefix}/${pk}/${extra}/` : `${prefix}/${extra}/`)

  const list = async (params?: QueryParams) => {
    // 强制禁用后端分页功能，服务器总是返回所有数据！
    const resp = await axios.get<PagedResponseData<T>>(`${prefix}/`, { params, headers: { 'X-Disable-Pagination': true } })
    return resp.data.rows
  }

  /** 分页获取资源列表 */
  const listPaged = async (params: { page?: number; page_size?: number } & QueryParams) => {
    const page = params.page ?? 1
    const page_size = params.page_size ?? 10
    params = { ...params, page, page_size }
    const resp = await axios.get(`${prefix}/`, { params })
    return resp.data as PagedResponseData<T>
  }

  /** 获取资源详情 */
  const retrieve = async (pk: number, params?: QueryParams) => {
    const resp = await axios.get<T>(`${prefix}/${pk}/`, { params })
    return resp.data
  }

  /** 删除资源, 删除成功则返回 true */
  const destroy = async (pk: number, params?: QueryParams) => {
    const resp = await axios.delete(`${prefix}/${pk}/`, { params })
    return resp && resp.status === 204
  }

  /** 批量删除资源, 删除成功则返回 true */
  const destroyBatch = async (pks: number[], options?: { params?: QueryParams }) => {
    const promises = pks.map(async pk => {
      const resp = await axios.delete(`${prefix}/${pk}/`, options)
      return resp && resp.status === 204
    })
    return Promise.all(promises)
  }

  /** 创建新的资源 */
  const create = async <D = Record<string, any>>(data: D) => {
    const resp = await axios.post<T>(`${prefix}/`, data)
    return resp.data
  }

  /** 更新资源（此方法使用 PATCH 请求） */
  const update = async (pk: number, data: Partial<T> | FormData) => {
    const resp = await axios.patch<T>(`${prefix}/${pk}/`, data)
    return resp.data
  }

  /** 更新资源的海报（如果有的话）
   * @param pk 资源主键
   * @param file 文件或文件路径
   */
  const uploadPoster = async (pk: number, file: File | string) => {
    const fd = new FormData()
    fd.append('file', file)
    const url = getExtraUrl('poster', pk)
    const resp = await axios.post(url, fd)
    return resp.data as { path: string }
  }

  /** 导出资源 */
  const export_ = async (pk: number, params?: any) => {
    const url = getExtraUrl('export', pk)
    const response = await axios.get<Blob>(url, { params, responseType: 'blob' })
    const filename = /filename="(.*)"/.exec(response.headers['content-disposition'])![1]
    saveAs(response.data, filename)
  }

  /** 导入资源 */

  type FinishPayload<T> = { ok: boolean; message: string; data: T | undefined }
  const importInstances = async (files: File[], options?: { params?: any; onfinish?: (_: FinishPayload<T>) => void }) => {
    const params = options?.params || {}
    params.import = true
    const finish = options?.onfinish ?? ((_: FinishPayload<T>) => {})

    for (let index = 0; index < files.length; index++) {
      const file = files[index]
      let datas: T[]
      try {
        datas = JSON.parse(await file.text())
        datas = Array.isArray(datas) ? datas : [datas]
      } catch (e) {
        const message = `第 ${index + 1} 个文件的内容不是合法的 JSON 格式`
        finish({ ok: false, message, data: undefined })
        continue
      }
      for (const data of datas) {
        const response = await axios.post(prefix + '/', data, { params })
        finish({ ok: response.status === 201, message: response.statusText, data: response.data })
      }
    }
  }

  return {
    /** 资源在URL中的关键词 */
    routeKey,
    /** 资源的URL前缀 */
    prefix,
    /** Axios 实例 */
    axios,
    /** 资源URL拼接 */
    getExtraUrl,
    // 通用请求方法
    list,
    listPaged,
    retrieve,
    destroy,
    destroyBatch,
    create,
    update,
    uploadPoster,
    export: export_,
    importInstances,
  } as ApiType<T>
}
