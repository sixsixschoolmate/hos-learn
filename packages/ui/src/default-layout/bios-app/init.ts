import type { RouteLocationRaw } from 'vue-router'
import { BiosNaviUtils, type BiosNaviUtilsType } from '@bios/ui/default-layout'
// import { useThemeStore } from '@bios/ui/default-layout'
import type { BiosConfType } from './type'

declare global {
  const BIOS: {
    /** 快速设置导航栏 */
    navi: BiosNaviUtilsType
    loading: Ref<boolean>
    $message: import('naive-ui').MessageApi
    /** 打开新页面，支持延时跳转 */
    open: (url: string | RouteLocationRaw, timeout?: boolean | number) => void
    /** 等待异步任务执行完成，期间会阻塞用户页面 */
    await: <T>(_1: () => Promise<T>, _2?: { reload?: boolean }) => Promise<T>
    /** 重新加载当前页面 */
    reload: () => void
    /** 获取面包屑导航配置 */
    getBreadCrumbData: (_: BreadCrumbKey) => BreadCrumbData
    // useThemeStore: typeof useThemeStore

    /** Vue Chart 组件的渲染代码直接集成在前端代码库中，使用前需要先注册 */
    vueChartLoaders: Record<string, () => any>

    /** 一般 Vue Chart 组件会定义一些属性用来获取绘图需要的数据，此方法用来设置这些属性值 */
    vueChartTransfers: Record<string, (...args: any[]) => any>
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
    // useThemeStore,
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
