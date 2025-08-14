import { useLocalStorage } from '@vueuse/core'

interface Payload {
  cachedKey: () => string
  getGraphInst: () => X6Graph
  /** 将流程数据缓存到本地（主要是 steps) */
  dumpPipeline: () => Partial<BPipeline>
}

type Data = {
  enabled: boolean
  pipeline: Partial<BPipeline>
  graph: { cells: any[] }
  zoom: number
  translate: { tx: number; ty: number }
}

const compress = (data: Data): any => {
  return data
  // const cells = data.graph.cells.map(cell => {
  //   if (cell.shape === 'edge') {
  //     cell.data.dependency.prev = cell.data.dependency.prev.uuid
  //   } else if (!(cell.data.step as X6Step)._is_start) {
  //     cell.data.step = cell.data.step.uuid
  //   }
  //   return cell
  // })
  // return { ...data, graph: { cells } }
}

const decompressGraph = (graph: Data['graph'], steps: X6Step[]): Data['graph'] => {
  return graph
  // const stepQd = Object.fromEntries(steps.map(d => [d.uuid, d]))
  // const cells = graph.cells.map(cell => {
  //   // if (!(cell.data.step as X6Step)?._is_start) console.log(cell)
  //   if (cell.shape === 'edge') {
  //     cell.data.dependency.prev = stepQd[cell.data.dependency.prev]
  //   } else if (!(cell.data.step as X6Step)._is_start) {
  //     cell.data.step = stepQd[cell.data.step]
  //   }
  //   return cell
  // })
  // return { cells }
}

export const useX6Cache = (payload: Payload) => {
  const data = useLocalStorage<Data>(`bios-pipeline-x6-graph-${payload.cachedKey()}`, {} as any)

  const isEnabled = () => data.value.enabled ?? true

  const save = () => {
    if (!isEnabled()) return
    const graph = payload.getGraphInst()
    data.value = compress({
      enabled: isEnabled(),
      pipeline: payload.dumpPipeline(),
      graph: graph.toJSON(),
      zoom: graph.zoom(),
      translate: graph.translate(),
    })
    return data.value
  }

  const loadGraph = (steps: X6Step[]) => {
    const graph = payload.getGraphInst()
    graph.fromJSON(decompressGraph(data.value.graph, steps))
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
    save,
    clear,
    loadGraph,
    loadPipeline,
  }
}
