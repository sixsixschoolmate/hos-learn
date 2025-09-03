import { computed, ref } from 'vue'
import { computedRef } from '@bios/utils/vue'
import { hashObject } from '@bios/utils/exjs'
import { isValidJsVariableName } from '@bios/utils/form'
import type { FileRow, FileRowGroup } from './typing'
import { useProcessStore } from '../store'

export const K_MERGE = '#merge'
export const K_REPEAT = '#default'
export const K_PLACEHOLDER = '________'

const ColumnValidators = {
  Repeat: (v: string | undefined) => {
    if (v === undefined || v.length === 0) return false
    return v === K_MERGE || v === K_REPEAT || isValidJsVariableName(v)
  },
  Feed: (v: string | undefined) => {
    if (v === undefined || v.length === 0) return false
    return isValidJsVariableName(v)
  },
  FilePath: (v: string | undefined) => {
    if (v === undefined || v.length === 0) return false
    return true
  },
}

const validateFileRow = (row: FileRow) => {
  return Object.entries(ColumnValidators).every(([key, validate]) => validate(row[key]))
}

export const createFileRow = (repeat: string, feed: string) => ({
  Repeat: repeat,
  Feed: feed,
  FilePath: K_PLACEHOLDER,
})

export const useUiItemData = (props: { value: FileRowGroup }) => {
  const repeat = computedRef(() => props.value.repeat)
  const feeds = computed(() => props.value.data.map(item => item.feed))
  const load = () => Object.fromEntries(props.value.data.map(item => [item.feed, item.rows.map(r => r.FilePath)]))

  const data = ref(load())
  const emittedData = computed<FileRowGroup>(() => ({
    repeat: repeat.value,
    data: feeds.value.map(feed => ({
      feed,
      rows: data.value[feed].map(v => ({
        Repeat: repeat.value,
        Feed: feed,
        FilePath: v,
      })),
    })),
  }))
  const emittedDataHash = computed(() => hashObject(emittedData.value))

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

export const useUiData = () => {
  const store = useProcessStore()

  const loadMerge = (): FileRowGroup => {
    const rows = store.files.filter(f => f.Repeat === K_MERGE)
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
    const rows = store.files.filter(f => f.Repeat !== K_MERGE)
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
  const load = () => {
    const ms = loadMerge()
    const rds: FileRowGroup[] = []
    if (ms.data.length > 0) rds.push(ms)
    rds.push(...loadRepeatList())
    return rds
  }

  const data = ref(load())
  const removable = computed(() => {
    const least = store.feeds.find(f => f.type === 'merge') ? 2 : 1
    return data.value.length > least
  })
  const remove = (index: number) => {
    data.value = data.value.filter((_, i) => i !== index)
  }

  const emittedData = computed(() =>
    data.value
      .map(rd => rd.data.map(fd => fd.rows))
      .flat()
      .flat()
  )
  const emittedDataHash = computed(() => hashObject(emittedData.value))

  const loadData = () => (data.value = load())
  watch(() => store.files, loadData)
  watch(emittedDataHash, () => (store.files = emittedData.value))

  return { data, emittedDataHash, removable, remove, loadData }
}

export const useCsvData = (sep: ComputedRef<string>) => {
  const store = useProcessStore()

  const KEYS = ['Repeat', 'Feed', 'FilePath'] as (keyof FileRow)[]
  const load = () => [KEYS.join(sep.value), ...store.files.map(r => KEYS.map(k => r[k]).join(sep.value)), ''].join('\n')
  const data = ref(load())
  const emittedData = computed(() => {
    try {
      const arr = data.value.trim().split('\n')
      const headers = arr[0].split(sep.value)
      const rows: FileRow[] = []
      for (const line of arr.slice(1)) {
        const vs = line.split(sep.value)
        const row = Object.fromEntries(headers.map((h, i) => [h, vs[i]])) as FileRow
        if (!validateFileRow(row)) return null
        else rows.push(row)
      }
      return rows
    } catch {
      return null
    }
  })
  const emittedDataHash = data

  const loadData = () => (data.value = load())
  watch([sep, () => store.files], loadData)
  watch(emittedDataHash, () => {
    if (emittedData.value === null) {
      store.inputEditorError = 'Invalid CSV data'
    } else {
      store.inputEditorError = null
      store.files = emittedData.value
    }
  })

  return { data, loadData }
}

export const useJsonData = () => {
  const store = useProcessStore()

  const load = () => JSON.stringify(store.files, null, 2)
  const data = ref(load())
  const emittedData = computed(() => {
    try {
      const rows = JSON.parse(data.value) as FileRow[]
      for (const row of rows) {
        if (!validateFileRow(row)) return null
      }
      return rows
    } catch {
      return null
    }
  })
  const emittedDataHash = data

  const loadData = () => (data.value = load())
  watch(() => store.files, loadData)
  watch(emittedDataHash, () => {
    if (emittedData.value === null) {
      store.inputEditorError = 'Invalid JSON data'
    } else {
      store.inputEditorError = null
      store.files = emittedData.value
    }
  })

  return { data, loadData }
}
