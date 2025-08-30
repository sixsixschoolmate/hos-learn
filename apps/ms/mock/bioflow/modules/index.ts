import { methods } from '../../helper'
import MODULE_CONTAINER_1 from '../module-containers/1.json'
import DATA from './data.json'

const items = Object.values(DATA).sort((a, b) => a.id - b.id)

export default [
  methods.list('/api/modules/', items),
  methods.detail(/\/api\/modules\/\d+\/$/, ({ pk }) => items.find(c => c.id === pk) || items[0]),
  methods.update(/\/api\/modules\/\d+\/$/, ({ pk }) => items.find(c => c.id === pk) || items[0]),
  methods.create('/api/modules/', items[0]),
  methods.export(/\/api\/modules\/\d+\/export\/$/, ({ pk }) => items.find(c => c.id === pk) || items[0]),
  methods.destroy(/\/api\/modules\/\d+\/$/),
  methods.imports('/api/modules/import/', [items[0]]),
  methods.uploadPoster(/\/api\/modules\/\d+\/poster\/$/),
  {
    url: /\/api\/modules\/\d+\/containers\/$/,
    methods: 'get',
    timeout: 500,
    response: () => MODULE_CONTAINER_1,
  },
  {
    url: /\/api\/modules\/\d+\/running\/$/,
    methods: 'post',
    timeout: 500,
    response: () => ({ id: 1, name: 'test' }),
  },
]
