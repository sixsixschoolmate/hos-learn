import { useRoute } from 'vue-router'

export const useRoutePk = () => {
  const route = useRoute()
  return parseInt((route.params as any).pk as string)
}

/** 获取资源详情，请求时阻塞用户页面，自动设置导航栏 */
export const useBlockedRetrieve = <T extends BaseDataModel>(
  retrieve: (_1: number, _2?: any) => Promise<T>,
  bck: BreadCrumbKey,
  page: 'detail' | 'edit' | 'run' | null,
  pk?: number
) => {
  pk = pk ?? useRoutePk()
  if (page === 'edit') BIOS.navi.edit(bck)
  else if (page === 'run') BIOS.navi.run(bck)
  else BIOS.navi.detail(bck)

  const { data: record } = useRequest(async () => {
    const res = await BIOS.await(() => retrieve(pk))
    if (page === 'edit') BIOS.navi.edit(bck, res)
    else if (page === 'run') BIOS.navi.run(bck, res)
    else if (page === 'detail') BIOS.navi.detail(bck, res)
    return res
  })
  return { record }
}
