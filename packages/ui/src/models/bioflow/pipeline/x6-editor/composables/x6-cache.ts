import { useLargeStorageRef } from '@bios/utils/vue'

const log = (guid: string, message: string) => console.info(`%c[${guid}] ${message}`, 'color: green; text-size: 10px')

type X6CachePayload = {
  getGraphInst: () => X6Graph
  /** 将流程数据缓存到本地（主要是 steps) */
  dumpSteps: () => X6Step[]
  onLoaded: (rd: OnLoadedPayload) => void | Promise<void>
}

type LocalDataType = {
  enabled: boolean
  steps: X6Step[]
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
  loadSteps: (rawSteps: X6Step[]) => X6Step[]
}

export const useX6Cache = (guid: string, payload: X6CachePayload) => {
  const CKEY = `x6-${guid}`

  const lsrPayload: Partial<OnLoadedPayload> = {}
  const onLoaded = () => {
    payload.onLoaded(lsrPayload as OnLoadedPayload)
  }

  const { data, dump } = useLargeStorageRef<LocalDataType>({}, CKEY, { onLoaded })
  watch(() => data.value.enabled, dump)

  /** 是否启用本地缓存 */
  const enabled = () => data.value?.enabled ?? true

  lsrPayload.enabled = enabled
  lsrPayload.hasCached = () => enabled() && !isEmpty(data.value?.graph)
  lsrPayload.loadGraph = () => {
    const { graph, zoom, translate } = data.value!
    const graphInst = payload.getGraphInst()
    graphInst.fromJSON(graph)
    graphInst.zoomTo(zoom)
    graphInst.translate(translate.tx, translate.ty)
    const c = { nodes: graphInst.getNodes().length, edges: graphInst.getEdges().length }
    log(guid, `Pipeline graph loaded: ${c.nodes} nodes, ${c.edges} edges`)
  }
  lsrPayload.loadSteps = (rawSteps: X6Step[]): X6Step[] => {
    if (!enabled()) return rawSteps
    const { steps } = data.value!
    const finalSteps = isEmpty(steps) ? rawSteps : steps
    log(guid, `Pipeline steps loaded: ${finalSteps.length} ${isEmpty(steps) ? 'remote' : 'cached'} steps`)
    return finalSteps
  }

  const save = (on?: string) => {
    if (!enabled()) return
    const graph = payload.getGraphInst()
    const { cells } = graph.toJSON()
    data.value = {
      enabled: enabled(),
      steps: payload.dumpSteps(),
      graph: {
        cells: cells.map(cell => {
          if (cell.shape?.endsWith('-node')) {
            const exks = Object.keys(cell.data).filter(k => k.startsWith('$$'))
            cell.data = omit(cell.data, exks)
          }
          return cell
        }),
      },
      zoom: graph.zoom(),
      translate: graph.translate(),
    }
    const c = { steps: data.value.steps.length, nodes: graph.getNodes().length, edges: graph.getEdges().length }
    log(guid, `Saved on '${on}': ${c.steps} steps, ${c.nodes} nodes, ${c.edges} edges`)
  }

  const clear = () => {
    if (!enabled()) return
    data.value = { enabled: true } as LocalDataType
  }

  return { data, save, clear }
}
