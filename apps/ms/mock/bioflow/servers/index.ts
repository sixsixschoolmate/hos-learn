import { methods } from '../../helper'
import DATA from './data.json'

const items = Object.values(DATA).sort((a, b) => a.id - b.id)

export default [
  methods.list('/api/servers/', items),
  methods.create('/api/servers/', items[0]),
  methods.detail(/\/api\/servers\/\d+\/$/, ({ pk }) => items.find(c => c.id === pk) || items[0]),
  methods.update(/\/api\/servers\/\d+\/$/, ({ pk }) => items.find(c => c.id === pk) || items[0]),
  methods.destroy(/\/api\/servers\/\d+\/$/),
  methods.imports('/api/servers/import/', items[0]),
  methods.export(/\/api\/servers\/\d+\/export\/$/, items[0]),
  {
    url: '/api/servers/current/',
    method: 'get',
    statusCode: 200,
    timeout: 500,
    response: () => items[0],
  },
]
