/**
 * 集成了上传、输入和选择的文件选择器，支持
 * 1. 通过【本地文件上传组件】上传文件
 * 2. 通过【文件路径输入组件】输入文件路径
 * 3. 通过【文件树选择组件】选择文件
 */
export { default as BrFileSelect } from './index.vue'
export type { UploadedFile, BrUploadedFileOrList, BrFileSelectOption } from './typing'
