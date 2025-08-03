import type { RouteLocationRaw } from 'vue-router'
import { BiosNaviUtils, type BiosNaviUtilsType } from '@bios/ui/default-layout'
import { useThemeStore } from '@bios/ui/default-layout'
import type { BiosConfType } from './type'

declare global {
  const BIOS: {
    navi: BiosNaviUtilsType
    loading: Ref<boolean>
    $message: import('naive-ui').MessageApi
    vueChartLoaders: Record<string, () => any>
    vueChartTransfers: Record<string, (...args: any[]) => any>
    open: (url: string | RouteLocationRaw, timeout?: boolean | number) => void
    await: <T>(_1: () => Promise<T>, _2?: { reload?: boolean }) => Promise<T>
    reload: () => void
    getBreadCrumbData: (_: BreadCrumbKey) => BreadCrumbData
    useThemeStore: typeof useThemeStore
  } & BiosConfType

  interface Window {
    BIOS: typeof BIOS
  }
}

export const useBiosData = (customData: BiosConfType) => {
  const alive = ref(true)
  const router = useRouter()
  const loading = ref(false)

  customData.ui = customData.ui ?? {}
  customData.site = customData.site ?? {}

  window.BIOS = {
    loading,
    ...customData,
    navi: BiosNaviUtils,
    $message: null as any,
    vueChartLoaders: {},
    vueChartTransfers: {},
    useThemeStore,
    reload: () => {
      alive.value = false
      setTimeout(() => nextTick(() => (alive.value = true)), 200)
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

  return { alive, loading }
}
