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

/**
 * 同时发起一组异步请求，阻塞用户页面，调用完成后自动设置面包屑导航。
 * @param payload.page 只有指定此参数时才会自动设置面包屑导航（需要 `BIOS.navi` 对象提供同名方法）
 * @param payload.bcKey 面包屑导航的关键字，例如 `'PIPELINE'`
 * @param payload.bcTask 当前任务中用于渲染面包屑导航的关键字，默认值为 `BIOS.getBreadCrumbData(bcKey).skey`
 * @param payload.tasks 任务列表，键名为任务名称，键值为返回 Promise 的函数
 */
export const useBlockedRetrieveEx = <T extends Record<string, () => Promise<any>>>(payload: {
  tasks: T
  bcKey: BreadCrumbKey
  bcTask?: keyof T
  page?: 'detail' | 'edit' | 'run'
}) => {
  const { tasks, bcKey, page, bcTask } = payload
  // mainKey 默认取 bcKey 对应的资源名称的单数形式，例如 pipeline
  const mainKey = (bcTask ?? BIOS.getBreadCrumbData(bcKey).skey) as keyof T
  if (page) BIOS.navi[page](bcKey)

  type Results = { [K in keyof T]: T[K] extends () => Promise<infer R> ? R : never }

  // 当主任务执行完成后修改面包屑导航
  const fixedTasks = Object.fromEntries(
    Object.entries(tasks).map(([key, task]) => {
      if (key !== mainKey) return [key, task]
      const fixedTask = async () => {
        const res = await task()
        if (page) BIOS.navi[page](bcKey, res)
        return res
      }
      return [key, fixedTask]
    })
  )

  const { data } = useRequest(async () => {
    const entries = Object.entries(fixedTasks)
    const results = await BIOS.await(() => Promise.all(entries.map(([_, fn]) => fn())))
    const resultData = Object.fromEntries(entries.map(([key], i) => [key, results[i]]))
    return resultData as Results
  })
  return { data }
}
