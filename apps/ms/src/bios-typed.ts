import type { RouteLocationRaw } from 'vue-router'
import type { BiosNaviUtilsType, ThemeStoreType } from '@bios/ui/default-layout'
import type { CurrentUserStoreType } from './store/user'

export {}

declare global {
  /** 如果确实是任意类型，请使用 AnyType */
  type AnyType = any

  type BIOSConfData = {
    /** 顶部导航栏配置 */
    breadcrumb: {
      confdata: { [breadCrumbKey: string]: BreadCrumbData }
    }
    ui: {
      /** 在用户卡片展示用户组织信息 */
      showOrgInfo?: boolean
      posterSize?: number
    }
    site: {
      defaultTarget?: '_blank' | '_self' | '_parent' | '_top' | string
    }
  }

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
    reload: (timeout?: number) => void
    /** 获取面包屑导航配置 */
    getBreadCrumbData: (_: BreadCrumbKey) => BreadCrumbData
    uuid: () => string
    brief: <T extends { id?: number; name?: string; uuid?: string }>(obj: T, opt?: { id?: boolean; name?: boolean; uuid?: boolean }) => T

    pinia: {
      useThemeStore: () => ThemeStoreType
      useCurrentUserStore: () => CurrentUserStoreType
    }

    /** Vue Chart 组件的渲染代码直接集成在前端代码库中，使用前需要先注册 */
    vueChartLoaders: {
      [vchart_uuid: string]: {
        meta: { name: string; uuid: string }
        getVueComponent: () => AnyType
        formatDemoDataSet: (_1: BDemoDataItem['datasets']) => { [prop: string]: () => AnyType }
      }
    }
  } & BIOSConfData

  interface Window {
    BIOS: typeof BIOS
    /** 存储与Chart出图相关的数据 */
    oviz: {
      /** 强制重新运行 Oviz Visualizer 实例的 run() 方法 */
      run: (v: AnyType) => void
      $preloads: Record<string, AnyType>
      $components: Record<string, AnyType>
      $editors: Record<string, AnyType>
      /** Oviz 向服务器请求绘图输入数据文件时需要 Axios 实例 */
      // $axios?: AxiosInstance
      // $userApi?: UserApi
    }

    // Oviz 绘图支持挂载的全局包
    /** Oviz 包的挂载点 */
    gon: {
      urls: {
        baseURL: string
        Authorization: string
        chosen_file_paths: string
        chosenPathConfigs: {
          headers?: Record<string, string | undefined>
        }
      }
    }
    Oviz: AnyType
    lodash: AnyType
    d3: AnyType
  }

  type SetChosenFilePathsURLType = (target: string | Record<string, { url: string } | { url: string }[]>, baseURL?: string) => void
}
