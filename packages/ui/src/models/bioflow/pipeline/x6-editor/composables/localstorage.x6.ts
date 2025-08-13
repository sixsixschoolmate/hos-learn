import { useLocalStorage } from '@vueuse/core'

export const useX6LocalStorage = (key: string, getGraph: () => X6Graph) => {
  const data = useLocalStorage<any>(`bios-pipeline-xgraph-x6data-${key}`, {})
  const dump = () => {
    const graph = getGraph()
    data.value = {
      cells: graph.toJSON().cells,
      zoom: graph.zoom(),
      translate: graph.translate(),
    }
    return data.value
  }
  const load = () => {
    const graph = getGraph()
    graph.fromJSON(data.value)
    graph.zoomTo(data.value.zoom)
    graph.translate(data.value.translate.tx, data.value.translate.ty)
  }
  const clear = () => {
    data.value = {}
  }
  return { data, dump, load, clear }
}
