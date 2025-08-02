import { useRoute } from 'vue-router'
import type { BaseModel } from '@bios/interfaces/models'

export const useRoutePk = () => {
  const route = useRoute()
  return parseInt((route.params as any).pk as string)
}

/** 获取资源详情，请求时阻塞用户页面，自动设置导航栏 */
export const useBlockedRetrieve = <T extends BaseModel>(
  retrieve: (_1: number) => Promise<T>,
  rtk: NaviKeyType,
  page: 'detail' | 'edit',
  pk?: number
) => {
  pk = pk ?? useRoutePk()
  if (page === 'edit') BIOS.navi.edit(rtk)
  else BIOS.navi.detail(rtk)
  const { data: record } = useRequest(async () => {
    const res = await BIOS.await(() => retrieve(pk))
    if (page == 'edit') BIOS.navi.edit(rtk, res)
    else BIOS.navi.detail(rtk, res)
    return res
  })
  return { record }
}
