import { methods } from '../../helper'
import CHART_1 from './1.json'
import CHART_2 from './2.json'
import CHART_3 from './3.json'

const CHART_LIST = [CHART_1, CHART_2, CHART_3]

export default [
  methods.list('/api/charts/', CHART_LIST, { total: 43 }),
  methods.create('/api/charts/', CHART_LIST[0]),
  methods.detail(/\/api\/charts\/\d+\/$/, CHART_LIST[0]),
  methods.update(/\/api\/charts\/\d+\/$/, CHART_LIST[0]),
  methods.uploadPoster(/\/api\/charts\/\d+\/poster\/$/),
  methods.destroy(/\/api\/charts\/\d+\/$/),
  methods.imports('/api/charts/import/', CHART_LIST[0]),
  methods.export(/\/api\/charts\/\d+\/export\/$/, ({ pk }) => CHART_LIST.find(m => m.id === pk)),
]
