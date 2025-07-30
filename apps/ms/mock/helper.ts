export type { MockMethod } from 'vite-plugin-mock'

export interface GetListOption<T> {
  total: number
  updateIdValue?: boolean // 使数据 id 值与索引保持一致
  modfify?: (row: T, index: number) => T
}

export const getList = <T>(demo: T[], options: GetListOption<T>): T[] => {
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

export interface GetListPagedOption<T> extends GetListOption<T> {
  page?: number // 1
  pageSize?: number // 10
}

export const getListPaged = <T>(demo: T[], options: GetListPagedOption<T>) => {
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
