import { methods } from '../helper'
import demo from './module-container.json'

export default [
  methods.list('/api/module-containers/', demo, { total: 43 }),
  methods.destroy(/\/api\/module-containers\/\d+\/$/),
  methods.export(/\/api\/module-containers\/\d+\/export\/$/, ({ pk }) => demo.find(m => m.id === pk)),
  methods.create('/api/module-containers/', demo[0]),
  methods.imports('/api/module-containers/import/', demo[0]),
]
