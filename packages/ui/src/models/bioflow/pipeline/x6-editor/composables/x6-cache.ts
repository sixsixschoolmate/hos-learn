import { useLocalStorage } from '@vueuse/core'

interface Payload {
  cachedKey: () => string
  getGraphInst: () => X6Graph
  /** 将流程数据缓存到本地（主要是 steps) */
  dumpPipeline: () => Partial<BPipeline>
}

export const useX6Cache = (payload: Payload) => {
  const data = useLocalStorage<{
    enabled: boolean
    pipeline: Partial<BPipeline>
    graph: { cells: any[] }
    zoom: number
    translate: { tx: number; ty: number }
  }>(`bios-pipeline-x6-graph-${payload.cachedKey()}`, {} as any)
  const isEnabled = () => data.value.enabled ?? true
  const save = () => {
    if (!isEnabled()) return
    const graph = payload.getGraphInst()
    data.value = {
      enabled: isEnabled(),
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
    if (!isEnabled()) return
    data.value = {} as any
  }

  const loadPipeline = (raw: BPipeline): BPipeline => {
    if (!isEnabled()) return raw
    const steps = isEmpty(data.value.pipeline?.steps) ? raw.steps : data.value.pipeline.steps!
    return { ...raw, steps }
  }

  return {
    data,
    /** 本地是否存在缓存 */
    hasCached: () => isEnabled() && !isEmpty(data.value),
    setEnabled: (v: boolean) => (data.value.enabled = v),
    save,
    clear,
    loadGraph,
    loadPipeline,
  }
}
