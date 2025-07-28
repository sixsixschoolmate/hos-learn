export type { MockMethod } from 'vite-plugin-mock'

/** 给定示例数据集，返回 list 请求的响应数据 */
export const getListPaged = <T>(
  demo: T[],
  options: {
    total: number
    page?: number // 1
    pageSize?: number // 10
    updateIdValue?: boolean // 使数据 id 值与索引保持一致
  }
) => {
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
