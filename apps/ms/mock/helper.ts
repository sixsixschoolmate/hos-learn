import { get } from 'lodash'

export interface GetListOption<T> {
  total: number
  updateIdValue?: boolean // 使数据 id 值与索引保持一致
  modfify?: (row: T, index: number) => T
}

const getList = <T>(demo: T[], options: GetListOption<T>): T[] => {
  const { total, updateIdValue } = Object.assign({ total: 32, updateIdValue: true }, options)
  const size = Math.ceil(total / demo.length) * demo.length
  const rawRows = new Array(size).fill(demo).flat().slice(0, total)
  const rows = rawRows.map(row => JSON.parse(JSON.stringify(row)))
  if (updateIdValue) {
    rows.forEach((row, index) => {
      row.id = index + 1
    })
  }
  if (options.modfify) {
    const f = options.modfify
    return rows.map((r, i) => f(r, i))
  } else {
    return rows
  }
}

interface GetListPagedOption<T> extends GetListOption<T> {
  page?: number // 1
  pageSize?: number // 10
}

const getListPaged = <T>(demo: T[], options: GetListPagedOption<T>) => {
  const { total, page, pageSize, updateIdValue } = Object.assign({ page: 1, pageSize: 10, updateIdValue: true }, options)
  const size = Math.ceil(total / demo.length) * demo.length
  const rawRows = new Array(size).fill(demo).flat().slice(0, total)
  const rows = rawRows.map(row => JSON.parse(JSON.stringify(row)))
  if (updateIdValue) {
    rows.forEach((row, index) => {
      row.id = index + 1
    })
  }
  return {
    page,
    pages: Math.ceil(total / pageSize),
    page_size: pageSize,
    total,
    rows: rows.slice((page - 1) * pageSize, Math.min(page * pageSize, total)),
  }
}

type UrlTyle = string | RegExp

const getPk = (url: string) => {
  const m = /\/(\w+)\/(\d+)\//.exec(url)!
  return parseInt(m[2])
}

export const methods = {
  list: <T>(url: UrlTyle, demo: T[], options: GetListOption<T>) => ({
    url,
    method: 'get',
    response: () => getList(demo, options),
    timeout: 500,
  }),
  detail: (url: UrlTyle, record: any) => ({
    url,
    method: 'get',
    response: () => record,
    timeout: 500,
  }),
  update: (url: UrlTyle, record: any) => ({
    url,
    method: 'patch',
    statusCode: 200,
    timeout: 500,
    response: ({ url, body, query, headers }) => {
      const pk = getPk(url)
      return { ...record, id: pk, ...body }
    },
  }),
  destroy: (url: UrlTyle) => ({
    url,
    method: 'delete',
    statusCode: 204,
    timeout: 500,
    rawResponse(req, res) {
      const pk = getPk(req.url)
      res.statusCode = pk < 5 ? 403 : 204
      res.end()
    },
  }),
  export: (url: UrlTyle, record: any) => ({
    url,
    method: 'get',
    timeout: 500,
    rawResponse(req, res) {
      const m = /\/(\w+)\/(\d+)\/export/.exec(req.url)!
      const rtk = m[1]
      const pk = m[2]
      const filename = `${rtk}.${pk}.json`
      res.setHeader('Content-Type', 'application/json')
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
      res.end(JSON.stringify(record))
    },
  }),
  uploadPoster: (url: UrlTyle) => ({
    url,
    methods: 'post',
    timeout: 500,
    response: () => ({
      path: 'https://ms.byoryn.cn/assets/avatar-4b4566f1.png',
    }),
  }),
}
