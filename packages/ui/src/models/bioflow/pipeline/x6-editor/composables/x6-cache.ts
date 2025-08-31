import { useLargeStorageRef } from '@bios/utils/vue'

const log = (uid: string, message: string) => console.log(`%c[${uid}] X6Cache: ${message}`, 'color: green; text-size: 10px')

type X6CachePayload = {
  getCachedKey: () => string
  getGraphInst: () => X6Graph
  /** 将流程数据缓存到本地（主要是 steps) */
  dumpPipeline: () => Partial<BPipeline>
  onLoaded: (rd: OnLoadedPayload) => void | Promise<void>
}

type LocalDataType = {
  enabled: boolean
  pipeline: Partial<BPipeline>
  graph: { cells: any[] }
  zoom: number
  translate: { tx: number; ty: number }
}

type OnLoadedPayload = {
  /** 是否启用本地缓存 */
  enabled: () => boolean
  /** 本地是否存在缓存 */
  hasCached: () => boolean
  /** 从本地缓存中恢复 X6 图 */
  loadGraph: () => void
  /** 从本地缓存中恢复流程数据 */
  loadPipeline: (raw: BPipeline) => BPipeline
}

export const useX6Cache = (uid: string, payload: X6CachePayload) => {
  const CKEY = `x6-${uid}-${payload.getCachedKey()}`

  const lsrPayload: Partial<OnLoadedPayload> = {}
  const onLoaded = () => {
    payload.onLoaded(lsrPayload as OnLoadedPayload)
  }

  const { data, dump } = useLargeStorageRef<LocalDataType>({}, CKEY, { onLoaded })
  watch(() => data.value.enabled, dump)

  const enabled = () => data.value?.enabled ?? true

  lsrPayload.enabled = enabled
  lsrPayload.hasCached = () => enabled() && !isEmpty(data.value?.graph)
  lsrPayload.loadGraph = () => {
    const { graph, zoom, translate } = data.value!
    const graphInst = payload.getGraphInst()
    graphInst.fromJSON(graph)
    graphInst.zoomTo(zoom)
    graphInst.translate(translate.tx, translate.ty)
    log(uid, 'X6 Graph loaded from cache')
  }
  lsrPayload.loadPipeline = (raw: BPipeline): BPipeline => {
    if (!enabled()) return raw
    const { pipeline } = data.value!
    const steps = isEmpty(pipeline?.steps) ? raw.steps : pipeline.steps!
    log(uid, 'Bioflow Pipeline loaded from cache')
    return { ...raw, steps }
  }

  const save = (on?: string) => {
    if (!enabled()) return
    log(uid, `Saved on '${on}'`)
    const graph = payload.getGraphInst()
    data.value = {
      enabled: enabled(),
      pipeline: payload.dumpPipeline(),
      graph: graph.toJSON(),
      zoom: graph.zoom(),
      translate: graph.translate(),
    }
  }

  const clear = () => {
    if (!enabled()) return
    data.value = { enabled: true } as LocalDataType
  }

  return { data, save, clear }
}
