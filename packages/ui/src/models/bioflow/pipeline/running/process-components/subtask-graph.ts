import { uuidv4 } from '@bios/utils/exjs'

import { useProcessStore } from './store'
import { K_MERGE, K_REPEAT } from './input-views'
import { X6Editor } from '../../x6-editor'

type StoreType = ReturnType<typeof useProcessStore>

export { X6Editor }
export const useSubtaskGenerator = () => {
  const store = useProcessStore()

  const setData = () => {
    store.taskGraphSteps = generateSubtaskSteps(store)
  }
  return { store, setData }
}

/////////////////////////////////////////////////////////////////////////////////////

/** 只保留对象的 name 属性 */
const shakeDep = (dep: BPipelineStepDependency) =>
  ({
    ...dep,
    prev: { name: dep.prev.name },
    outkey: { name: dep.outkey.name },
    inkey: { name: dep.inkey.name },
  } as BPipelineStepDependency)

/** 连接步骤名称和样本名称 */
const joinRepeat = (stepName: string, repeatName: string) => {
  if (repeatName === K_REPEAT) return stepName
  return `${stepName}_${repeatName}`
}

/** 深度复制步骤对象，但是保留指定的引用字段，如 module */
const cloneStep = (rawStep: BPipelineStep, repeat: string): BPipelineStep => {
  // 保留指定的引用字段
  const refkeys = ['module', 'dependencies']
  let newStep = { ...cloneDeep(omit(rawStep, refkeys)), ...pick(rawStep, refkeys) }
  delete newStep.id
  newStep.uuid = uuidv4()
  newStep.dependencies = newStep.dependencies!.map(shakeDep)
  newStep.$repeatName = repeat
  return newStep as BPipelineStep
}

const generateSubtaskSteps = (store: StoreType): BPipelineStep[] => {
  // 先产生所有的任务步骤
  const taskSteps: BPipelineStep[] = []
  store.pipeGraphSteps.forEach(rawStep => {
    if (rawStep.is_merge) {
      taskSteps.push(cloneStep(rawStep, K_MERGE))
    } else {
      store.repeatNames.forEach(repeat => {
        const step = cloneStep(rawStep, repeat)
        step.name = joinRepeat(step.name, repeat)
        taskSteps.push(step)
      })
    }
  })

  // 再修改步骤的依赖
  const pipeStepDict = Object.fromEntries(store.pipeGraphSteps.map(step => [step.name, step]))
  taskSteps.forEach(step => {
    if (step.is_merge) {
      const deps2d = step.dependencies.map(dep => {
        const prevPipeStep = pipeStepDict[dep.prev.name]
        if (prevPipeStep.is_merge) {
          return [shakeDep(dep)]
        } else {
          return store.repeatNames.map(repeat => {
            const newDep = shakeDep(dep)
            newDep.prev.name = joinRepeat(newDep.prev.name, repeat)
            return newDep
          })
        }
      })
      step.dependencies = deps2d.flat()
    } else {
      step.dependencies = step.dependencies.map(dep => {
        const prevPipeStep = pipeStepDict[dep.prev.name]
        if (prevPipeStep === undefined) {
          const items = [
            `步骤 ${step.name} 的依赖项 ${dep.prev.name} 未找到，请检查步骤名称是否正确`,
            '\nPipeline Step Dict:\n',
            pipeStepDict,
            '\nCurrent Step:\n',
            step,
            '\nCurrent Step Dependency:\n',
            dep,
          ]
          console.error(...items)
          throw new Error(items[0] as string)
        }
        if (prevPipeStep.is_merge) {
          return shakeDep(dep)
        } else {
          const newDep = shakeDep(dep)
          newDep.prev.name = joinRepeat(newDep.prev.name, step.$repeatName!)
          return newDep
        }
      })
    }
  })

  return taskSteps
}
