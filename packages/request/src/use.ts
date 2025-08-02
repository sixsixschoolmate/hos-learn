import { useRoute } from 'vue-router'
import type { BaseModel } from '@bios/interfaces/models'

export const useRoutePk = () => {
  const route = useRoute()
  return parseInt((route.params as any).pk as string)
}

/** 获取资源详情，请求时阻塞用户页面，自动设置导航栏 */
export const useBlockedRetrieve = <T extends BaseModel>(
  retrieve: (_1: number) => Promise<T>,
  bck: BreadCrumbKey,
  page: 'detail' | 'edit',
  pk?: number
) => {
  pk = pk ?? useRoutePk()
  if (page === 'edit') BIOS.navi.edit(bck)
  else BIOS.navi.detail(bck)
  const { data: record } = useRequest(async () => {
    const res = await BIOS.await(() => retrieve(pk))
    if (page == 'edit') BIOS.navi.edit(bck, res)
    else BIOS.navi.detail(bck, res)
    return res
  })
  return { record }
}
