import { methods } from '../../helper'
import DATA from './data.json'

const items = Object.values(DATA).sort((a, b) => a.id - b.id)

export default [
  methods.list('/api/pipelines/', items),
  methods.create('/api/pipelines/', items[0]),
  methods.detail(/\/api\/pipelines\/\d+\/$/, ({ pk }) => items.find(c => c.id === pk) || items[0]),
  methods.update(/\/api\/pipelines\/\d+\/$/, ({ pk }) => items.find(c => c.id === pk) || items[0]),
  // methods.uploadPoster(/\/api\/pipelines\/\d+\/poster\/$/),
  methods.destroy(/\/api\/pipelines\/\d+\/$/),
  methods.imports('/api/pipelines/import/', items[0]),
  methods.export(/\/api\/pipelines\/\d+\/export\/$/, items[0]),
  methods.uploadPoster(/\/api\/pipelines\/\d+\/poster\/$/),
]
