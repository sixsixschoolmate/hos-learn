import { useRoute } from 'vue-router'
import type { BaseModel } from '@bios/interfaces/models'

export const useRoutePk = () => {
  const route = useRoute()
  return parseInt((route.params as any).pk as string)
}

/** 获取资源详情，请求时阻塞用户页面，自动设置导航栏 */
export const useBlockedRetrieve = <T extends BaseModel>(retrieve: (_1: number) => Promise<T>, rtk: string, page: 'detail' | 'edit', pk?: number) => {
  pk = pk ?? useRoutePk()
  if (page === 'edit') window.biosNavi.edit(rtk, '-')
  else window.biosNavi.detail(rtk, '-')
  const { data: record } = useRequest(async () => {
    const res = await window.biosBlock(() => retrieve(pk))
    if (page == 'edit') window.biosNavi.edit(rtk, res.name, pk)
    else window.biosNavi.detail(rtk, res.name)
    return res
  })
  return { record }
}
