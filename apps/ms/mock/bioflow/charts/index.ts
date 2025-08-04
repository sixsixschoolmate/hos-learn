import { methods } from '../../helper'
import CHART_1 from './1.json'
import CHART_2 from './2.json'
import CHART_3 from './3.json'

const CHART_LIST = [CHART_1, CHART_2, CHART_3]

export default [
  methods.list('/api/charts/', CHART_LIST, { total: 43 }),
  methods.create('/api/charts/', CHART_1),
  methods.detail(/\/api\/charts\/\d+\/$/, ({ pk }) => CHART_LIST.find(c => c.id === pk) || CHART_1),
  methods.update(/\/api\/charts\/\d+\/$/, ({ pk }) => CHART_LIST.find(c => c.id === pk) || CHART_1),
  methods.uploadPoster(/\/api\/charts\/\d+\/poster\/$/),
  methods.destroy(/\/api\/charts\/\d+\/$/),
  methods.imports('/api/charts/import/', CHART_1),
  methods.export(/\/api\/charts\/\d+\/export\/$/, CHART_1),
]
