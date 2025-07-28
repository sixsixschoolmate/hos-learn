import type { RouteLocationRaw } from 'vue-router'
import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { get } from 'lodash'

type breadcrumbConf = Record<string, { label: string; urlpath: string }>
export type BreadcrumbItem = { title: string; route: RouteLocationRaw }

const getConfData = (): breadcrumbConf => {
  const confdata = get(window, 'bios.breadcrumb.confdata')
  if (!confdata) throw new Error('使用面包屑导航栏需要在应用中配置 window.bios.breadcrumb.confdata')
  return confdata
}

// window.bios.breadcrumb.confdata <= window.bs.AppConf.rt
export const useBreadcrumbStore = defineStore('site-breadcrumb', () => {
  const confdata = getConfData()

  const loading = ref(false)
  // 资源详情页需要等资源详情请求完成之后才能拿到资源名称
  const preset = ref(false)
  const items = ref<BreadcrumbItem[]>([])
  const title = computed(() => items.value.map(d => d.title).join(' / '))
  const key = ref('') //?

  const setItems = (vals: (string | BreadcrumbItem)[]) => {
    items.value = vals.map(v => (typeof v === 'string' ? { title: v, route: '' } : v))
    document.title = title.value
    key.value = Object.keys(confdata).find(k => {
      return confdata[k].label === items.value[0]?.title
    })!
  }

  return { loading, preset, items, title, key, setItems }
})

export const navi = {
  getItems: () => useBreadcrumbStore().items,
  getKey: () => useBreadcrumbStore().key,
  cancelPreset: () => {
    const store = useBreadcrumbStore()
    store.preset = false
  },
  /**
   * 由跳转前的页面控制其导航栏，而不是由自己控制。
   * 通过将 preset 设为 true，跳转后调用 set 时不会触发修改。
   */
  set(list: (string | BreadcrumbItem)[], preset = false) {
    const store = useBreadcrumbStore()
    if (store.preset) {
      store.preset = false
    } else {
      store.preset = preset
      store.setItems(list)
    }
  },
  // v2
  /** 资源动作页：/{resources}[/{action}] */
  actionPage(rtkey: string, action?: string) {
    const confdata = getConfData()
    const d = confdata[rtkey]
    const n1 = { title: d.label, route: '/' + d.urlpath }
    useBreadcrumbStore().setItems(action ? [n1, action] : [d.label])
  },
  /** 对象列表页：/{resources} */
  listPage(rtKey: string) {
    this.actionPage(rtKey)
  },
  /** 对象新建页：/{resources}/create */
  createPage(rtKey: string) {
    this.actionPage(rtKey, '新建')
  },
  /** 对象动作页：/{resources}/{id}[/{action}] */
  detailActionPage(rtKey: string, action: string | undefined, objName: string, objId?: number | string) {
    const confdata = getConfData()
    const d = confdata[rtKey]
    const n1 = { title: d.label, route: '/' + d.urlpath }
    if (action) {
      const n2 = objId ? { title: objName, route: `/${d.urlpath}/${objId}` } : objName
      useBreadcrumbStore().setItems([n1, n2, action])
    } else {
      useBreadcrumbStore().setItems([n1, objName])
    }
  },
  /** 对象详情页：/{resources}/{id} */
  detailPage(rtKey: string, objName: string) {
    this.detailActionPage(rtKey, undefined, objName)
  },
  /** 对象编辑页：/{resources}/{id}/edit */
  editPage(rtKey: string, objName: string, objId?: number | string) {
    this.detailActionPage(rtKey, '编辑', objName, objId)
  },
  /** 对象运行页：/{resources}/{id}/start */
  startPage(rtKey: string, objName: string, objId?: number | string) {
    this.detailActionPage(rtKey, '运行', objName, objId)
  },
}
