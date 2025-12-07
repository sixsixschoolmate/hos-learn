// import { methods } from '../../helper'
// import DATA from './data.json'

// const items = Object.values(DATA).sort((a, b) => a.id - b.id)

// export default [
//   methods.list('/api/chart-input-adapters/', items),
//   methods.create('/api/chart-input-adapters/', items[0]),
//   methods.detail(/\/api\/chart-input-adapters\/\d+\/$/, ({ pk }: { pk: number }) => items.find(c => c.id === pk) || items[0]),
//   methods.update(/\/api\/chart-input-adapters\/\d+\/$/, ({ pk }: { pk: number }) => items.find(c => c.id === pk) || items[0]),
//   // methods.uploadPoster(/\/api\/chart-input-adapters\/\d+\/poster\/$/),
//   methods.destroy(/\/api\/chart-input-adapters\/\d+\/$/),
//   methods.export(/\/api\/chart-input-adapters\/\d+\/export\/$/, items[0]),
// ]
import { methods } from '../../helper'
import DATA from './data.json'

// 将对象转换为数组并排序
const items = Object.values(DATA).sort((a, b) => a.id - b.id)

export default [
  // 关键修改：直接返回数组，不要包裹格式
  {
    url: '/api/chart-input-adapters/',
    method: 'get',
    response: () => items  // 直接返回数组
  },
  {
    url: '/api/chart-input-adapters',
    method: 'get',
    response: () => items  // 直接返回数组
  },
  // 其他接口保持不变
  methods.create('/api/chart-input-adapters/', items[0]),
  methods.detail(/\/api\/chart-input-adapters\/\d+\/$/, ({ pk }: { pk: number }) => items.find(c => c.id === pk) || items[0]),
  methods.update(/\/api\/chart-input-adapters\/\d+\/$/, ({ pk }: { pk: number }) => items.find(c => c.id === pk) || items[0]),
  methods.destroy(/\/api\/chart-input-adapters\/\d+\/$/),
  methods.export(/\/api\/chart-input-adapters\/\d+\/export\/$/, items[0]),
]