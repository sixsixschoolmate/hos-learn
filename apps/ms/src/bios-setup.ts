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
    useThemeStore,
    useCurrentUserStore,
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
    $useCurrentUserStore: useCurrentUserStore,
    $useThemeStore: useThemeStore,
  }

  return { alive, loading }
}
