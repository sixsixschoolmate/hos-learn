import { methods } from '../../helper'
import DATA from './data.json'

const items = Object.values(DATA).sort((a, b) => a.id - b.id)

export default [
  methods.list('/api/chart-components/', items),
  methods.create('/api/chart-components/', items[0]),
  methods.detail(/\/api\/chart-components\/\d+\/$/, ({ pk }) => items.find(c => c.id === pk) || items[0]),
  methods.update(/\/api\/chart-components\/\d+\/$/, ({ pk }) => items.find(c => c.id === pk) || items[0]),
  // methods.uploadPoster(/\/api\/chart-components\/\d+\/poster\/$/),
  methods.destroy(/\/api\/chart-components\/\d+\/$/),
  methods.imports('/api/chart-components/import/', items[0]),
  methods.export(/\/api\/chart-components\/\d+\/export\/$/, items[0]),
]
