import { methods } from '../../helper'

const DATA_TAG_LIST = [
  { id: 1, label: 'TAG1', value: 'tag1' },
  { id: 2, label: 'TAG2', value: 'tag2' },
  { id: 3, label: 'TAG3', value: 'tag3' },
]

export default [methods.list('/api/tags/', DATA_TAG_LIST, { total: DATA_TAG_LIST.length })]
