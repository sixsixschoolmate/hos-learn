export interface FileNode {
  name: string
  path: string
  type: 'file'
  size: string
  size_bytes: number
  mod: string

  ctime: number
  mtime: number
}
export interface DirNode {
  name: string
  path: string
  type: 'dir'
  children: (FileNode | DirNode)[]
  mod: string

  ctime: number
  mtime: number
}
export type FileTreeNode = FileNode | DirNode
