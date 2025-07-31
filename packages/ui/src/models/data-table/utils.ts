/** 批量操作辅助工具。
 * @param name 操作名称
 * @param pks 批量操作的资源的主键数组
 * @param task 针对每个主键的异步操作，返回一个布尔值表示操作是否成功
 */
export const batchOperateHelper = async (name: string, pks: number[], task: (pk: number) => Promise<boolean>) => {
  const vs = await window.biosBlock(() => Promise.all(pks.map(task)))
  const success = vs
    .map((v, i) => ({ v, i }))
    .filter(x => x.v)
    .map(x => pks[x.i])
  const failed = vs
    .map((v, i) => ({ v, i }))
    .filter(x => !x.v)
    .map(x => pks[x.i])
  if (failed.length > 0) {
    window.$message.success(`${name}失败: ${failed.join(', ')}`)
  }
  if (success.length > 0) {
    window.$message.success(`${name}成功: ${success.join(', ')}`)
  }
  return { success, failed }
}
