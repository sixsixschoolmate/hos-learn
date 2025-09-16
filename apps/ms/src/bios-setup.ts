import { BiosNaviUtils } from '@bios/ui/default-layout'
import { useThemeStore } from '@bios/ui/default-layout'
import { useCurrentUserStore } from './store/user'

export const useBiosSetup = (custom: BIOSConfData) => {
  const alive = ref(true)
  const loading = ref(false)
  const router = useRouter()

  custom.ui = custom.ui ?? {}
  custom.site = custom.site ?? {}

  window.BIOS = {
    loading,
    ...custom,
    navi: BiosNaviUtils,
    $message: null as any,
    vueChartLoaders: {},
    pinia: {
      useThemeStore,
      useCurrentUserStore,
    },
    reload: (timeout?: number) => {
      const _reload = (resolve: () => void) => {
        alive.value = false
        setTimeout(() => {
          nextTick(() => {
            alive.value = true
            resolve()
          })
        }, 200)
      }
      return new Promise<void>(resolve => {
        if (timeout === undefined) _reload(resolve)
        else setTimeout(() => _reload(resolve), timeout)
      })
    },
    open: (url, timeout?) => {
      if (timeout === undefined) router.push(url)
      else if (timeout === true) setTimeout(() => router.push(url), 500)
      else if (typeof timeout === 'number') setTimeout(() => router.push(url), timeout)
    },
    await: async <T>(task: () => T | Promise<T>, conf?: { reload?: boolean }) => {
      BIOS.loading.value = true
      try {
        const result = await task()
        if (conf?.reload) BIOS.reload()
        return result
      } catch (e) {
        throw e
      } finally {
        BIOS.loading.value = false
      }
    },
    getBreadCrumbData: (bck: BreadCrumbKey) => {
      return BIOS.breadcrumb.confdata[bck]
    },
    uuid: () => {
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = (Math.random() * 16) | 0
        const v = c === 'x' ? r : (r & 0x3) | 0x8
        return v.toString(16)
      })
    },
    brief: <T extends { id?: number; name?: string; uuid?: string }>(obj: T, opt?: { id?: boolean; name?: boolean; uuid?: boolean }): T => {
      const c = { id: true, name: true, uuid: true, ...opt }
      const result: any = {}
      if (c.id && 'id' in obj) result.id = (obj as any).id
      if (c.name && 'name' in obj) result.name = (obj as any).name
      if (c.uuid && 'uuid' in obj) result.uuid = (obj as any).uuid
      return result as T
    },
  }

  const run = (v: any) => {
    v.forceRedraw = true
    v.run()
  }
  window.oviz = {
    run,
    $preloads: {},
    $components: {},
    $editors: {},
  }

  return { alive, loading }
}
