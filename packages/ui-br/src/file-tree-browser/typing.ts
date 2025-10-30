import type { TreeOption } from 'naive-ui'

export type FileType = 'S_IFREG' | 'S_IFDIR' | 'S_IFLNK' | 'S_IFCHR' | 'S_IFBLK' | 'S_IFIFO' | 'S_IFSOCK'

/** 服务器提供的文件节点 */
interface RemoteFileNode {
  /** 文件名 */
  name: string
  /** 相对文件路径 (相对根由调用者自行决定) */
  relpath: string
  /** 绝对文件路径 */
  fullpath: string
  /** 文件类型 */
  ftype: FileType
  /** 文件大小 (单位: 字节) */
  size: number
  /** 人类可读的文件大小, 例如 4.0 KiB */
  size_h: string
  /** 文件权限，八进制字符串表示, 例如 493 */
  mod: string
  /** 人类可读的文件权限, 例如 -rw-r--r-- */
  mod_h: string
  /** 最后访问时间 (单位: 毫秒) */
  atime: number
  /** 创建时间 (单位: 毫秒) */
  ctime: number
  /** 修改时间 (单位: 毫秒) */
  mtime: number
  /** 硬链接数 */
  nlink: number
  /** 所有者用户 ID */
  uid: number
  /** 所有者组 ID */
  gid: number
  children?: FileNode[]
}

/** UI 需要的文件节点会对服务器提供的文件节点进行扩展 */
export interface FileNode extends RemoteFileNode {
  /** 是否为叶子节点 */
  isLeaf?: boolean
}

export type BrTreeOption = TreeOption & { fnode: FileNode }
export type BrTreeOptions = BrTreeOption[]
