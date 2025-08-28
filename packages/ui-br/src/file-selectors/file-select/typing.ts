import type { UploadFileInfo } from 'naive-ui'
import type { BrFileTreeSelectProps } from '../file-tree-select'

/** 上传的文件对象或者文件路径字符串 */
export type UploadedFile = UploadFileInfo | string
export type BrUploadedFileOrList = UploadedFile | UploadedFile[] | null

export type BrFileSelectOption = {
  /** 是否支持多个文件 */
  multiple: boolean
  uploadable?: boolean
  inputable?: boolean
  /** 启用文件树选择器 */
  selectable?: boolean
  treeOptions?: BrFileTreeSelectProps
}
