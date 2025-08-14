import type { OrderableFormColumn as Column } from '../../movable-list'

const ESCAPES = [
  ['@q;', "'"],
  ['@qq;', '"'],
  ['@lb;', '{'],
  ['@rb;', '}'],
  ['@t;', '\\t'],
  ['@n;', '\\n'],
  ['@softn;', '\\\n'],
]

type Item = { name: string | null; val: string | null }

export const isNil = <T>(v: T | null | undefined): v is null | undefined => v === null || v === undefined

const decode = (str: string): string => {
  for (let index = 0; index < ESCAPES.length; index++) {
    const a = ESCAPES[index]
    str = str.replaceAll(a[0], a[1])
  }
  return str
}

const encode = (str: string): string => {
  for (let index = 0; index < ESCAPES.length; index++) {
    const a = ESCAPES[index]
    str = str.replaceAll(a[1], a[0])
  }
  str = str.replaceAll(
    /@lb;@lb;(OUTPUT_DIR|DOCKER_RUN|DATA_DIR|NONE|params.[-\w]+|params\[\d+\]|input.[-\w]+|input\[\d+\]|output.[-\w]+|output\[\d+\])@rb;@rb;/g,
    '{{$1}}'
  )
  return str
}

export const splitArglist = (text: string): Item[] => {
  text = text.trim()
  if (text === '') return []
  const arr = text.match(/'(.*?)'/g)
  if (isNil(arr)) throw new Error('Syntax error: ' + text)
  const items: Item[] = []
  for (let index = 0; index < arr.length; index++) {
    const qstr = arr[index]
    let str = qstr.substring(1, qstr.length - 1)
    const m = str.match(/^([-\w+]+)=(.*)$/)
    items.push({ name: m ? m[1] : null, val: decode(m ? m[2] : str) })
  }
  return items
}

export const mergeArglist = (items: Item[]): string => {
  const arr: string[] = []
  for (let index = 0; index < items.length; index++) {
    const item = items[index]
    const val = item.val?.trim()
    if (!isNil(val) && val !== '') {
      const val2 = encode(val)
      const name = item.name?.trim()
      if (name) arr.push(`'${name}=${val2}'`)
      else arr.push(`'${val2}'`)
    }
  }
  return arr.join(' ')
}

export const getColumns = (name: boolean) => {
  const columns: Column[] = []
  if (name) {
    columns.push({
      key: 'name',
      label: '名称（可选）',
      span: 4,
      default: null,
      el: 'input',
      elProps: {
        placeholder: '',
      },
    })
  }
  columns.push({
    key: 'val',
    label: '值',
    span: name ? 20 : 24,
    default: null,
    el: 'input',
    elProps: {
      type: 'textarea',
      placeholder: '',
      rows: 1,
    },
  })
  return columns
}
