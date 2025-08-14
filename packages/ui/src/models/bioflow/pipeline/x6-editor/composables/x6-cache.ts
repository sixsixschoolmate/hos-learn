import { useLocalStorage } from '@vueuse/core'

interface Payload {
  cachedKey: () => string
  enable: () => boolean
  getGraphInst: () => X6Graph
  /** 将流程数据缓存到本地（主要是 steps) */
  dumpPipeline: () => Partial<BPipeline>
}

export const useX6Cache = (payload: Payload) => {
  const data = useLocalStorage<{
    pipeline: Partial<BPipeline>
    graph: { cells: any[] }
    zoom: number
    translate: { tx: number; ty: number }
  }>(`bios-pipeline-x6-graph-${payload.cachedKey()}`, {} as any)

  const save = () => {
    if (!payload.enable()) return
    const graph = payload.getGraphInst()
    data.value = {
      pipeline: payload.dumpPipeline(),
      graph: graph.toJSON(),
      zoom: graph.zoom(),
      translate: graph.translate(),
    }
    return data.value
  }

  const loadGraph = () => {
    const graph = payload.getGraphInst()
    graph.fromJSON(data.value.graph)
    graph.zoomTo(data.value.zoom)
    graph.translate(data.value.translate.tx, data.value.translate.ty)
  }

  const clear = () => {
    if (!payload.enable()) return
    data.value = {} as any
  }

  const loadPipeline = (raw: BPipeline): BPipeline => {
    if (!payload.enable()) return raw
    const steps = isEmpty(data.value.pipeline?.steps) ? raw.steps : data.value.pipeline.steps!
    return { ...raw, steps }
  }

  return {
    data,
    /** 本地是否存在缓存 */
    hasCached: () => payload.enable() && !isEmpty(data.value),
    save,
    clear,
    loadGraph,
    loadPipeline,
  }
}
