import { methods } from '../../helper'
import DATA from './data.json'

const items = Object.values(DATA).sort((a, b) => a.id - b.id)

export default [
  methods.list('/api/volumes/', items),
  methods.create('/api/volumes/', items[0]),
  methods.detail(/\/api\/volumes\/\d+\/$/, ({ pk }) => items.find(c => c.id === pk) || items[0]),
  methods.update(/\/api\/volumes\/\d+\/$/, ({ pk }) => items.find(c => c.id === pk) || items[0]),
  methods.destroy(/\/api\/volumes\/\d+\/$/),
  methods.imports('/api/volumes/import/', items[0]),
  methods.export(/\/api\/volumes\/\d+\/export\/$/, items[0]),
]
