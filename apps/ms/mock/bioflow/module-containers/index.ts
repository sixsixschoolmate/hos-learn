import { methods } from '../../helper'
import MODULE_CONTAINER_1 from './1.json'

export default [
  methods.list('/api/module-containers/', MODULE_CONTAINER_1, { total: 43 }),
  methods.destroy(/\/api\/module-containers\/\d+\/$/),
  methods.export(/\/api\/module-containers\/\d+\/export\/$/, ({ pk }: { pk: number }) => MODULE_CONTAINER_1.find(m => m.id === pk)),
  methods.create('/api/module-containers/', MODULE_CONTAINER_1[0]),
]
