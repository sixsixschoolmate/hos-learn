import { debounce, get, set } from 'lodash'
import { computed, ref, type Ref } from 'vue'

export interface Tag {
  id: number
  label: string
  value: string
}

/** 数据标签过滤器 */
export const useTagFilter = <T extends { tags?: Tag[] }>(records: Ref<T[]>) => {
  const isTagFilterShown = ref(true)
  const activeTagIndex = ref(0)
  const tagOptions = computed(() => {
    // 标签统计
    const pks: number[] = []
    const qdict: Record<number, Tag> = {}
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
    // 无效索引
    if (!tagOptions.value[activeTagIndex.value]) activeTagIndex.value = 0
    // 所有
    if (activeTagIndex.value === 0) return [...seqs]
    // 特定标签
    const opt = tagOptions.value[activeTagIndex.value]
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

/** 搜索过滤器 */
export const useKeywordFilter = <T = any>(options: { template?: (_: T) => string }) => {
  const keyword = ref('')
  const updateKeyword = debounce((v: string) => {
    keyword.value = v
  }, 300)

  const get_template_str = options.template ?? ((r: any) => r.name.toLowerCase())
  const get_or_set_template = (r: any) => {
    if (get(r, '$template') === undefined) {
      set(r, '$template', get_template_str(r))
    }
    return get(r, '$template') as string
  }

  const filterOnKeyword = (seqs: T[]) => {
    if (keyword.value.trim() === '') return [...seqs]
    const kw = keyword.value.toLowerCase()
    return seqs.filter(x => get_or_set_template(x).includes(kw))
  }

  return { keyword, updateKeyword, filterOnKeyword }
}
