import { groupBy } from 'lodash'
import { K_REPEAT } from './input-sample-list'

const getSubtaskName = (stepName: string, repeatName: string) => {
  if (repeatName === K_REPEAT) return stepName
  return `${stepName}_${repeatName}`
}

const briefDependItem = (dep: BStepDependItem) =>
  ({
    ...dep,
    prev: { name: dep.prev.name },
    outkey: { name: dep.outkey.name },
    inkey: { name: dep.inkey.name },
  } as BStepDependItem)

const setSubtaskInputs = (subtasks: BSubtaskUpload[], files: BFileRow[]) => {
  const fileQdict: { [repeat: string]: { [feed: string]: BFileRow[] } } = {}
  Object.entries(groupBy(files, 'Repeat')).forEach(([repeat, files]) => {
    fileQdict[repeat] = groupBy(files, 'Feed')
  })
  subtasks.forEach(step => {
    const rqd = fileQdict[step.repeat]
    // 先按参数对输入源分组，因为一个参数可能存在多个输入源
    const feedGroup = groupBy(step.feeds, d => d.param.name)
    Object.entries(feedGroup).forEach(([paramName, feeds]) => {
      const row2d = feeds.map(fd => rqd[fd.source])
      step.inputs[paramName] = row2d.flat().map(r => r.FilePath)
    })
  })
}

export const StepUtils = {
  /** 根据步骤名称和样本名称计算子任务名称 */
  getSubtaskName,
  /** 简化依赖项对象的引用关系，只保留关键字段 */
  briefDependItem,
  /** 在 `subtask.feeds` 正常的情况下，计算 `subtask.inputs` */
  setSubtaskInputs,
}
