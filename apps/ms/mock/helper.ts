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

const parseUrl = (url: string) => {
  const m = /\/(?<rtk>[-\w]+)\/(?<pk>\d+)\/((?<extra>[-\w]+)\/)?/.exec(url)!
  const qd: any = { ...m.groups! }
  qd.pk = parseInt(qd.pk)
  return qd
}

export const methods = {
  parseUrl,
  list: <T>(url: UrlTyle, demo: T[], options?: GetListOption<T>) => ({
    url,
    method: 'get',
    response: () => (options ? getList(demo, options) : demo),
    timeout: 500,
  }),
  detail: (url: UrlTyle, record: any) => ({
    url,
    method: 'get',
    timeout: 500,
    rawResponse(req, res) {
      const { rtk, pk } = parseUrl(req.url)
      if (typeof record === 'object') {
        res.end(JSON.stringify(record))
      } else {
        res.end(JSON.stringify(record({ pk })))
      }
    },
  }),
  update: (url: UrlTyle, record: any) => ({
    url,
    method: 'patch',
    statusCode: 200,
    timeout: 500,
    rawResponse(req, res) {
      const { rtk, pk } = parseUrl(req.url)
      if (typeof record === 'object') {
        res.end(JSON.stringify(record))
      } else {
        res.end(JSON.stringify(record({ pk })))
      }
    },
  }),
  create: (url: UrlTyle, record: any) => ({
    url,
    method: 'post',
    statusCode: 201,
    timeout: 500,
    response: ({ url, body, query, headers }) => {
      return { ...record, ...body }
    },
  }),
  destroy: (url: UrlTyle, threshold = 0) => ({
    url,
    method: 'delete',
    statusCode: 204,
    timeout: 500,
    rawResponse(req, res) {
      const { pk } = parseUrl(req.url)
      res.statusCode = pk < threshold ? 403 : 204
      res.end()
    },
  }),
  export: (url: UrlTyle, record: any) => ({
    url,
    method: 'get',
    timeout: 500,
    rawResponse(req, res) {
      const { rtk, pk } = parseUrl(req.url)
      const filename = `${rtk}.${pk}.json`
      res.setHeader('Content-Type', 'application/json')
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
      if (typeof record === 'object') {
        res.end(JSON.stringify(record))
      } else {
        res.end(JSON.stringify(record({ pk })))
      }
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
  imports: (url: UrlTyle, record: any) => ({
    url,
    method: 'post',
    statusCode: 201,
    timeout: 500,
    response: ({ url, body, query, headers }) => {
      return [
        { ok: true, message: '导入成功', data: { ...record, id: 1 } },
        { ok: false, message: '导入失败', data: { ...record, id: 2 } },
        { ok: true, message: '导入成功', data: { ...record, id: 3 } },
      ]
    },
  }),
}
