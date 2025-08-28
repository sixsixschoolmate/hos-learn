import { getRestApiSet, type AxiosInstance } from '../utils'

export default (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BVolume>(axios, 'volumes')
  return {
    ...apiSet,
    tree: async (node: BVolumeDirNode, option?: { depth?: number }) => {
      const depth = option?.depth ?? 1
      const pk = node.$volume!.id
      const relpath = node.$volume!.path
      const url = apiSet.getExtraUrl('tree', pk)
      const response = await axios.get(url, { params: { relpath, depth } })
      const newNode = response.data as BVolumeDirNode
      newNode.children.forEach(d => {
        d.path = `${node.path}/${d.name}`
        d.$volume = node.$volume
      })
      node.children = newNode.children
      node.mod = newNode.mod
      node.mtime = newNode.mtime
      node.ctime = newNode.ctime
    },
  }
}
