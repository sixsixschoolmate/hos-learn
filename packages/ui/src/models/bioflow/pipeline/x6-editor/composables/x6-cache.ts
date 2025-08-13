import { useLocalStorage } from '@vueuse/core'

export const useX6Cache = (key: string, getGraph: () => X6Graph) => {
  const data = useLocalStorage<{
    graph: { cells: any[] }
    zoom: number
    translate: { tx: number; ty: number }
  }>(`bios-pipeline-x6-graph-${key}`, {} as any)

  const dump = () => {
    const graph = getGraph()
    data.value = {
      graph: graph.toJSON(),
      zoom: graph.zoom(),
      translate: graph.translate(),
    }
    return data.value
  }

  const load = () => {
    const graph = getGraph()
    graph.fromJSON(data.value.graph)
    graph.zoomTo(data.value.zoom)
    graph.translate(data.value.translate.tx, data.value.translate.ty)
  }

  const clear = () => {
    data.value = {} as any
  }

  return {
    hasCached: () => !!data.value?.graph?.cells,
    dump,
    load,
    clear,
  }
}
