import { useProcessStore } from './store'
import { K_MERGE } from '../input-sample-list'
import { X6Editor } from '../../x6-editor'
import { StepUtils } from '../utils'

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

/** 深度复制步骤对象，但是保留指定的引用字段，如 module */
const makeUploadSubtask = (step: BStepUpload, repeat: string): BSubtaskUpload => {
  // 保留指定的引用字段
  type D = BStepUpload & BSubtaskUpload
  const refkeys: (keyof D)[] = ['module', 'dependencies']
  const cloned = cloneDeep(omit(step, refkeys))
  const picked = pick(step, refkeys) as Pick<D, (typeof refkeys)[number]>
  return {
    ...cloned,
    ...picked,
    step,
    repeat,
    inputs: {},
    uuid: BIOS.uuid(),
    dependencies: picked.dependencies.map(StepUtils.briefDependItem),
    // 将流程步骤关联到子任务上
    $metadata: { step },
  }
}

const generateSubtaskSteps = (store: StoreType): BSubtaskUpload[] => {
  // 先产生所有的任务步骤
  const taskSteps: BSubtaskUpload[] = []
  store.pipelineGraphSteps.forEach(rawStep => {
    if (rawStep.is_merge) {
      taskSteps.push(makeUploadSubtask(rawStep, K_MERGE))
    } else {
      store.repeatNames.forEach(repeat => {
        const step = makeUploadSubtask(rawStep, repeat)
        step.name = StepUtils.getSubtaskName(step.name, repeat)
        taskSteps.push(step)
      })
    }
  })

  // 分析子任务各个输入参数的输入源
  StepUtils.setSubtaskInputs(taskSteps, store.files)

  // 再修改步骤的依赖
  const pipeStepDict = Object.fromEntries(store.pipelineGraphSteps.map(step => [step.name, step]))
  taskSteps.forEach(step => {
    if (step.is_merge) {
      const deps2d = step.dependencies.map(dep => {
        const prevPipeStep = pipeStepDict[dep.prev.name]
        if (prevPipeStep.is_merge) {
          return [StepUtils.briefDependItem(dep)]
        } else {
          return store.repeatNames.map(repeat => {
            const newDep = StepUtils.briefDependItem(dep)
            newDep.prev.name = StepUtils.getSubtaskName(newDep.prev.name, repeat)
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
          return StepUtils.briefDependItem(dep)
        } else {
          const newDep = StepUtils.briefDependItem(dep)
          newDep.prev.name = StepUtils.getSubtaskName(newDep.prev.name, step.repeat)
          return newDep
        }
      })
    }
  })

  return taskSteps
}
