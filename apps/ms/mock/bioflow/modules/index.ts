import { methods } from '../../helper'
import MODULE_1 from './1.json'
import MODULE_CONTAINER_1 from '../module-containers/1.json'

export default [
  methods.list('/api/modules/', [MODULE_1], {
    total: 43,
    modfify: (row, idx) => {
      const id = idx % 5
      row.name = `模块${idx}`
      row.tags = [{ id, label: `测试${id}`, value: `test${id}` }]
      return row
    },
  }),
  methods.detail(/\/api\/modules\/\d+\/$/, MODULE_1),
  methods.update(/\/api\/modules\/\d+\/$/, MODULE_1),
  methods.create('/api/modules/', MODULE_1),
  methods.export(/\/api\/modules\/\d+\/export\/$/, MODULE_1),
  methods.destroy(/\/api\/modules\/\d+\/$/),
  methods.uploadPoster(/\/api\/modules\/\d+\/poster\/$/),
  {
    url: /\/api\/modules\/\d+\/containers\/$/,
    methods: 'get',
    timeout: 500,
    response: () => MODULE_CONTAINER_1,
  },
  methods.imports('/api/modules/import/', [MODULE_1]),
]
