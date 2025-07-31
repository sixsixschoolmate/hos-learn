import { methods } from '../helper'
import demo from './module-container.json'

export default [
  methods.list('/api/module-containers/', demo, {
    total: 43,
  }),
]
