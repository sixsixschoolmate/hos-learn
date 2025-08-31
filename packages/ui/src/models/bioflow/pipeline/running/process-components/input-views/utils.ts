import { flatten } from 'lodash'
import { computed, ref } from 'vue'
import { computedRef } from '@bios/utils/vue'
import type { FileRow, FileRowGroup } from './typing'

export const K_MERGE = '#merge'
export const K_PLACEHOLDER = '________'

export const hashObject = <T extends Object>(data: T) => {
  const str = JSON.stringify(data)
  let hash = 5381
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) + hash + str.charCodeAt(i)
    hash = hash & 0xffffffff
  }
  return Math.abs(hash).toString(16)
}

export const useUiItemData = (props: { value: FileRowGroup }) => {
  const repeat = computedRef(() => props.value.repeat)
  const feeds = computed(() => props.value.data.map(item => item.feed))
  const load = () => Object.fromEntries(props.value.data.map(item => [item.feed, item.rows]))

  const data = ref(load())
  const emittedData = computed<FileRowGroup>(() => ({
    repeat: repeat.value,
    data: feeds.value.map(feed => ({ feed, rows: data.value[feed] })),
  }))
  const emittedDataHash = computed(() => hashObject(emittedData.value))

  // 修改样本名称时，需要同步修改所有文件行对象的 Repeat 属性
  watch(repeat, v => {
    Object.values(data.value).forEach(rows => {
      rows.forEach(row => {
        row.Repeat = v
      })
    })
  })

  return {
    data,
    emittedData,
    emittedDataHash,
    loadData: () => {
      data.value = load()
    },
    repeat,
    feeds,
  }
}

export const useUiData = (props: { value: FileRow[] }) => {
  const loadMerge = (): FileRowGroup => {
    const rows = props.value.filter(f => f.Repeat === K_MERGE)
    const feeds: string[] = []
    const rowData: { [feed: string]: FileRow[] } = {}
    for (const row of rows) {
      if (!feeds.includes(row.Feed)) feeds.push(row.Feed)
      if (!rowData[row.Feed]) rowData[row.Feed] = []
      rowData[row.Feed].push(row)
    }
    return {
      repeat: K_MERGE,
      data: feeds.map(feed => ({ feed, rows: rowData[feed] })),
    }
  }
  const loadRepeatList = (): FileRowGroup[] => {
    const rows = props.value.filter(f => f.Repeat !== K_MERGE)
    const repeats: string[] = []
    const feeds: { [repeat: string]: string[] } = {}
    const rowData: { [repeat: string]: { [feed: string]: FileRow[] } } = {}
    for (const row of rows) {
      if (!repeats.includes(row.Repeat)) repeats.push(row.Repeat)
      if (!feeds[row.Repeat]) feeds[row.Repeat] = []
      if (!feeds[row.Repeat].includes(row.Feed)) feeds[row.Repeat].push(row.Feed)
      if (!rowData[row.Repeat]) rowData[row.Repeat] = {}
      if (!rowData[row.Repeat][row.Feed]) rowData[row.Repeat][row.Feed] = []
      rowData[row.Repeat][row.Feed].push(row)
    }
    return repeats.map(repeat => ({
      repeat,
      data: feeds[repeat].map(feed => ({
        feed,
        rows: rowData[repeat][feed],
      })),
    }))
  }
  const load = () => [loadMerge(), ...loadRepeatList()]

  const data = ref(load())
  const emittedData = computed(() => flatten(data.value.map(rd => flatten(rd.data.map(fd => fd.rows)))))
  const emittedDataHash = computed(() => hashObject(emittedData.value))
  return {
    data,
    emittedData,
    emittedDataHash,
    loadData: () => {
      data.value = load()
    },
  }
}

export const useCsvData = (props: { value: FileRow[] }) => {
  const SEP = ','
  const KEYS = ['Repeat', 'Feed', 'FilePath'] as (keyof FileRow)[]
  const load = () => [KEYS.join(SEP), ...props.value.map(r => KEYS.map(k => r[k]).join(SEP)), ''].join('\n')
  const data = ref(load())
  const emittedData = computed(() => {
    const arr = data.value.trim().split('\n')
    const headers = arr[0].split(SEP)
    const rows = arr.slice(1).map(line => {
      const vs = line.split(SEP)
      const row = Object.fromEntries(headers.map((h, i) => [h, vs[i]]))
      return row as FileRow
    })
    return rows
  })

  return {
    data,
    emittedData,
    emittedDataHash: data,
    loadData: () => {
      data.value = load()
    },
  }
}

export const useJsonData = (props: { value: FileRow[] }) => {
  const load = () => JSON.stringify(props.value, null, 2)
  const data = ref(load())
  const emittedData = computed(() => JSON.parse(data.value))
  return {
    data,
    emittedData,
    emittedDataHash: data,
    loadData: () => {
      data.value = load()
    },
  }
}
