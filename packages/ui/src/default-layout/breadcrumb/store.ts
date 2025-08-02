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
      return confdata[k].label === items.value[0]?.title
    })!
  }

  return { loading, preset, items, title, key, setItems }
})

export const BiosNaviUtils = {
  create(rtk: NaviKeyType) {
    const c = BIOS.breadcrumb.confdata[rtk]
    const items: BcItemType[] = [{ title: c.label, route: `/${c.key}` }, '新建']
    useBreadcrumbStore().setItems(items)
  },
  list(rtk: NaviKeyType) {
    const c = BIOS.breadcrumb.confdata[rtk]
    const items: BcItemType[] = [{ title: c.label, route: `/${c.key}` }]
    useBreadcrumbStore().setItems(items)
  },
  detail<T extends BcModel>(rtk: NaviKeyType, obj?: T) {
    const c = BIOS.breadcrumb.confdata[rtk]
    const items: BcItemType[] = [{ title: c.label, route: `/${c.key}` }]
    if (obj) {
      items.push(obj.name)
    } else {
      items.push('-', '编辑')
    }
  },
  edit<T extends BcModel>(rtk: NaviKeyType, obj?: T, extra?: BcItemType[]) {
    const c = BIOS.breadcrumb.confdata[rtk]
    const items: BcItemType[] = [{ title: c.label, route: `/${c.key}` }]
    if (obj) {
      items.push({ title: obj.name, route: `/${c.key}/${obj.id}` })
      items.push(extra ? { title: '编辑', route: `/${c.key}/${obj.id}/edit` } : '编辑')
    } else {
      items.push('-', '编辑')
    }
    if (extra && extra.length > 0) {
      items.push(...extra)
    }
    useBreadcrumbStore().setItems(items)
    return obj
  },
  run<T extends BcModel>(rtk: NaviKeyType, obj?: T) {
    const c = BIOS.breadcrumb.confdata[rtk]
    const items: BcItemType[] = [{ title: c.label, route: `/${c.key}` }]
    if (obj) {
      items.push({ title: obj.name, route: `/${c.key}/${obj.id}` })
      items.push('运行')
    } else {
      items.push('-', '运行')
    }
    useBreadcrumbStore().setItems(items)
    return obj
  },
  setAction(rtk: NaviKeyType, action: NaviInfoType) {
    const c = BIOS.breadcrumb.confdata[rtk]
    const items: BcItemType[] = [
      { title: c.label, route: `/${c.key}` },
      { title: action.label, route: `/${c.key}/${action.key}` },
    ]
    useBreadcrumbStore().setItems(items)
  },
}
