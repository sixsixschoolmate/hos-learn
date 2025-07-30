export type BiosConfType = {
  /** 顶部导航栏配置 */
  breadcrumb: {
    confdata: {
      [routeKey: string]: {
        label: string
        urlpath: string
      }
    }
  }
  ui: {
    /** 在用户卡片展示用户组织信息 */
    showOrgInfo?: boolean
    posterSize?: number
  }
  site: {
    alwaysNewPage?: boolean
    $target?: string
  }
}
