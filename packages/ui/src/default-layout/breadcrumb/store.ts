import type { RouteLocationRaw } from 'vue-router'
import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

type BcModel = { id: number; name: string }
export type BcItem = { title: string; route: RouteLocationRaw }
type BcItemType = string | BcItem

export const useBreadcrumbStore = defineStore('site-breadcrumb', () => {
  const confdata = BIOS.breadcrumb.confdata
  const loading = ref(false)
  // 资源详情页需要等资源详情请求完成之后才能拿到资源名称
  const preset = ref(false)
  const items = ref<BcItem[]>([])
  const title = computed(() => items.value.map(d => d.title).join(' / '))
  const key = ref('') //?

  const setItems = (vals: BcItemType[]) => {
    items.value = vals.map(v => (typeof v === 'string' ? { title: v, route: '' } : v))
    document.title = title.value
    key.value = Object.keys(confdata).find(k => {
      // FIXME 这里的判断不优雅！
      return confdata[k].label === items.value[0]?.title
    })!
  }

  return { loading, preset, items, title, key, setItems }
})

export const BiosNaviUtils = {
  create(bck: BreadCrumbKey) {
    const bc = BIOS.breadcrumb.confdata[bck]
    const items: BcItemType[] = [{ title: bc.label, route: `/${bc.ckey}` }, '新建']
    useBreadcrumbStore().setItems(items)
  },
  list(bck: BreadCrumbKey) {
    const bc = BIOS.breadcrumb.confdata[bck]
    const items: BcItemType[] = [{ title: bc.label, route: `/${bc.ckey}` }]
    useBreadcrumbStore().setItems(items)
  },
  detail<T extends BcModel>(bck: BreadCrumbKey, record?: T) {
    const bc = BIOS.breadcrumb.confdata[bck]
    const items: BcItemType[] = [{ title: bc.label, route: `/${bc.ckey}` }]
    if (record) {
      items.push(record.name)
    } else {
      items.push('----')
    }
    useBreadcrumbStore().setItems(items)
    return record
  },
  edit<T extends BcModel>(bck: BreadCrumbKey, record?: T, extra?: BcItemType[]) {
    const bc = BIOS.breadcrumb.confdata[bck]
    const items: BcItemType[] = [{ title: bc.label, route: `/${bc.ckey}` }]
    if (record) {
      items.push({ title: record.name, route: `/${bc.ckey}/${record.id}` })
      items.push(extra ? { title: '编辑', route: `/${bc.ckey}/${record.id}/edit` } : '编辑')
    } else {
      items.push('----', '编辑')
    }
    if (extra && extra.length > 0) {
      items.push(...extra)
    }
    useBreadcrumbStore().setItems(items)
    return record
  },
  run<T extends BcModel>(bck: BreadCrumbKey, record?: T) {
    const bc = BIOS.breadcrumb.confdata[bck]
    const items: BcItemType[] = [{ title: bc.label, route: `/${bc.ckey}` }]
    if (record) {
      items.push({ title: record.name, route: `/${bc.ckey}/${record.id}` })
      items.push('运行')
    } else {
      items.push('----', '运行')
    }
    useBreadcrumbStore().setItems(items)
    return record
  },
  //##
  setAction(bck: BreadCrumbKey, action: { label: string; key?: string }, suffix?: string) {
    const bc = BIOS.breadcrumb.confdata[bck]
    const items: BcItemType[] = [
      { title: bc.label, route: `/${bc.ckey}` },
      { title: action.label, route: action.key ? `/${bc.ckey}/${action.key}` : '' },
    ]
    if (suffix) {
      items.push({ title: suffix, route: '' })
    }
    useBreadcrumbStore().setItems(items)
  },
}

export type BiosNaviUtilsType = typeof BiosNaviUtils
