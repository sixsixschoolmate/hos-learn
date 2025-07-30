import saveAs from 'file-saver'
import type { AxiosInstance } from 'axios'
import type { ApiSetInfo, QueryParams, PagedResponseData } from '@bios/interfaces/apiset'
import { $message, pop } from './helper'

/**
 * @param axios Axios 实例
 * @param rtk 资源在URL中的关键词
 * @param getPrefix 自定义资源URL前缀，否则使用rtk的值作为前缀
 * @returns 一套请求方法集合
 */
export function getRestApiSet<T extends { id: number }>(axios: AxiosInstance, rtk: string, getPrefix?: (rtk: string) => string) {
  const prefix = getPrefix ? getPrefix(rtk) : rtk

  /** 非标准请求可以用此方法拼接请求 URL 路径 */
  const getExtraUrl = (extra: string, pk?: number) => (pk ? `${prefix}/${pk}/${extra}/` : `${prefix}/${extra}/`)

  const list = async (params?: QueryParams) => {
    // 强制禁用后端分页功能，服务器总是返回所有数据！
    const resp = await axios.get<T[]>(`${prefix}/`, { params, headers: { 'X-Disable-Backend-Pagination': 'True' } })
    return resp.data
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
  const retrieve = async (pk: number, options?: { params?: QueryParams }) => {
    const resp = await axios.get<T>(`${prefix}/${pk}/`, options)
    return resp.data
  }

  /** 删除资源, 删除成功则返回 true */
  const destroy = async (pk: number, options?: { params?: QueryParams; oklog?: string }) => {
    const oklog = pop<string>(options, 'oklog')
    const resp = await axios.delete(`${prefix}/${pk}/`, options)
    const isok = resp && resp.status === 204
    if (isok && oklog) $message.success(oklog)
    return isok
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
  const create = async <D = Record<string, any>>(data: D, options?: { oklog?: string }) => {
    const oklog = pop<string>(options, 'oklog')
    const resp = await axios.post<T>(`${prefix}/`, data)
    if (!!resp.data.id && oklog) $message.success(oklog)
    return resp.data
  }

  /** 更新资源（此方法使用 PATCH 请求） */
  const update = async (pk: number, data: Partial<T> | FormData, options?: { oklog?: string }) => {
    const oklog = pop<string>(options, 'oklog')
    const resp = await axios.patch<T>(`${prefix}/${pk}/`, data)
    if (!!resp.data.id && oklog) $message.success(oklog)
    return resp.data
  }

  /** 更新资源的海报（如果有的话）
   * @param pk 资源主键
   * @param file 文件或文件路径
   */
  const updatePoster = async (pk: number, file: File | string) => {
    const fd = new FormData()
    fd.append('file', file)
    const urlpath = getExtraUrl('poster', pk)
    const resp = await axios.post(urlpath, fd)
    return resp.data as { path: string }
  }

  /** 导出资源 */
  const exportInstance = async (pk: number, params?: any) => {
    const urlpath = getExtraUrl('export', pk)
    const response = await axios.get<Blob>(urlpath, { params, responseType: 'blob' })
    const filename = /filename="(.*)"/.exec(response.headers['content-disposition'])![1]
    saveAs(response.data, filename)
  }

  /** 导入资源 */
  const importInstances = async (files: File[], params?: any) => {
    const urlpath = getExtraUrl('import')
    const fd = new FormData()
    files.forEach(f => fd.append('files', f))
    const response = await axios.post(urlpath, fd, { params })
    return response.data as { ok: boolean; message: string; data: T }[]
  }

  return {
    /** 资源在URL中的关键词 */
    rtk,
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
    updatePoster,
    uploadPoster: updatePoster,
    exportInstance,
    export: exportInstance,
    importInstances,
  } as ApiSetInfo<T>
}
