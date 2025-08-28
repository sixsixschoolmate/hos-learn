/**
 * 基于 NTreeSelect 组件封装的文件树浏览和选择组件，支持：
 * 1. 选择目录或者文件节点
 * 2. 支持单选和多选设置
 * 3. 支持子节点树的懒加载
 */
export { default as BrFileTreeSelect } from './index.vue'
export type {
  /** 文件节点 */
  FileNode as BrFileNode,
  /** 目录节点 */
  DirNode as BrDirNode,
  /** 树节点 */
  TreeNode as BrTreeNode,
  BrFileTreeSelectProps,
} from './typing'
