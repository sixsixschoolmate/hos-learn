import { methods } from '../../helper'
import DATA from './data.json'

const items = Object.values(DATA).sort((a, b) => a.id - b.id)

export default [
  methods.list('/api/chart-input-adapters/', items),
  methods.create('/api/chart-input-adapters/', items[0]),
  methods.detail(/\/api\/chart-input-adapters\/\d+\/$/, ({ pk }) => items.find(c => c.id === pk) || items[0]),
  methods.update(/\/api\/chart-input-adapters\/\d+\/$/, ({ pk }) => items.find(c => c.id === pk) || items[0]),
  // methods.uploadPoster(/\/api\/chart-input-adapters\/\d+\/poster\/$/),
  methods.destroy(/\/api\/chart-input-adapters\/\d+\/$/),
  methods.imports('/api/chart-input-adapters/import/', items[0]),
  methods.export(/\/api\/chart-input-adapters\/\d+\/export\/$/, items[0]),
]
