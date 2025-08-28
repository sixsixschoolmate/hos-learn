export interface FileNode {
  name: string
  path: string
  type: 'file'
  size: string
  size_bytes: number
  mod: string
  ctime: number
  mtime: number
  $volume?: BVolume
}
export interface DirNode {
  name: string
  path: string
  type: 'dir'
  mod: string
  ctime: number
  mtime: number
  $volume?: BVolume
  children: (FileNode | DirNode)[]
}
export type TreeNode = FileNode | DirNode

export type GetSubTreeMethod = (dirNode: BVolumeDirNode, depth?: number) => Promise<void>

export interface BrFileTreeSelectProps {
  /** 文件树的根节点 */
  rootNodes: BVolumeTreeNode[]
  /** 选择的节点是目录还是文件 */
  checkedType: 'file' | 'dir'
  /** 是否支持多选 */
  multiple?: boolean
  /** 请求子树结构的异步方法 */
  getSubTree: GetSubTreeMethod
}
