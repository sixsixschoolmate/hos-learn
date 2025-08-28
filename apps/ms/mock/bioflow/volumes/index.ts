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
  {
    url: /\/api\/volumes\/\d+\/tree\/$/,
    method: 'get',
    timeout: 500,
    statusCode: 200,
    rawResponse(req, res) {
      const data: BVolumeDirNode = {
        name: 'test',
        path: '/test',
        type: 'dir',
        mod: '',
        ctime: Date.now(),
        mtime: Date.now(),
        children: [
          {
            name: 'test.txt',
            path: '/test.txt',
            type: 'file',
            size: '1 KB',
            size_bytes: 1024,
            mod: 'rw-r--r--',
            ctime: Date.now(),
            mtime: Date.now(),
          },
          {
            name: 'test.dir',
            path: '/test.dir',
            type: 'dir',
            mod: 'drwxr-xr-x',
            ctime: Date.now(),
            mtime: Date.now(),
            children: [],
          },
        ],
      }
      res.end(JSON.stringify(data))
    },
  },
]
