import { methods } from '../../helper'
import R1 from './1.json'
import R2 from './2.json'
import R3 from './3.json'

const RS = [R1, R2, R3]

export default [
  methods.list('/api/chart-preloads/', RS, { total: 43 }),
  methods.create('/api/chart-preloads/', R1),
  methods.detail(/\/api\/chart-preloads\/\d+\/$/, ({ pk }) => RS.find(c => c.id === pk) || R1),
  methods.update(/\/api\/chart-preloads\/\d+\/$/, ({ pk }) => RS.find(c => c.id === pk) || R1),
  // methods.uploadPoster(/\/api\/chart-preloads\/\d+\/poster\/$/),
  methods.destroy(/\/api\/chart-preloads\/\d+\/$/),
  methods.imports('/api/chart-preloads/import/', R1),
  methods.export(/\/api\/chart-preloads\/\d+\/export\/$/, R1),
]
