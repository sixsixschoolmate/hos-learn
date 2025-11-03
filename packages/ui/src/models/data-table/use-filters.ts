// 标签过滤器和搜索过滤器
import { debounce, get, set } from 'lodash'
import { computed, ref, type Ref } from 'vue'
import { useShowTagFilter } from './utils'

/** 数据标签过滤器 */
export const useTagFilter = <T extends { tags?: BDataTag[] }>(records: Ref<T[]>, skey: string) => {
  const isTagFilterShown = useShowTagFilter(skey)
  const activeTagIndex = useLocalStorage(`bios-${skey}-list-active-tag-index`, 0)
  const tagOptions = computed(() => {
    // 标签统计
    const pks: number[] = []
    const qdict: Record<number, BDataTag> = {}
    const countdict: Record<number, number> = {}
    records.value.forEach(rec => {
      rec.tags?.forEach(tag => {
        // 修改计数器
        if (countdict[tag.id]) countdict[tag.id]++
        else countdict[tag.id] = 1
        // 记录不重复的tag对象
        if (!(tag.id in qdict)) {
          pks.push(tag.id)
          qdict[tag.id] = tag
        }
      })
    })
    // 标签数据格式化
    const options = pks.map(tid => {
      const $tag = qdict[tid]
      const $num = countdict[tid]
      const label = `${$tag.label} (${$num})`
      return { label, value: $tag.id, $num, $tag }
    })
    // 标签排序
    const orderedOptions = options.sort((a, b) => a.$num - b.$num)
    const all = { label: `所有 (${records.value.length})`, value: 0, $num: records.value.length, $tag: null }
    return [all, ...orderedOptions]
  })
  const filterOnTag = (seqs: T[]) => {
    const index = tagOptions.value[activeTagIndex.value] ? activeTagIndex.value : 0
    if (index === 0) return [...seqs]
    const opt = tagOptions.value[index]
    return seqs.filter(d => {
      if (d.tags) {
        for (const tag of d.tags) {
          if (tag.id === opt.$tag?.id) {
            return true
          }
        }
      }
      return false
    })
  }
  return {
    /** 数据标签列表是否折叠 */
    isTagFilterShown,
    /** 当前激活的标签列表 */
    activeTagIndex,
    /** 标签列表选项 */
    tagOptions,
    /** 按数据标签过滤 */
    filterOnTag,
  }
}

export type KeywordFilterOption<T> = {
  template?: (_1: T) => string
  placeholder?: string
  /** 搜索时忽略大小写 (default: true) */
  ignoreCase?: boolean
}

/** 搜索过滤器 */
export const useKeywordFilter = <T = any>(options?: KeywordFilterOption<T>) => {
  const ignoreCase = options?.ignoreCase ?? true

  const keyword = ref('')
  const updateKeyword = debounce((v: string) => {
    keyword.value = v
  }, 300)

  const _template = options?.template ?? ((r: any) => r.name)
  const _case = (v: string) => (ignoreCase ? v.toLowerCase() : v)

  const goc = (r: any) => {
    if (get(r, '$template') === undefined) {
      set(r, '$template', _case(_template(r)))
    }
    return get(r, '$template') as string
  }
  const filterOnKeyword = (seqs: T[]) => {
    if (keyword.value.trim() === '') return [...seqs]
    const kw = _case(keyword.value)
    return seqs.filter(x => goc(x).includes(kw))
  }
  return { keyword, updateKeyword, filterOnKeyword }
}
