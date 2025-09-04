import { filterComputingResouce } from '../../server/scheduler/utils'
import type { PipelineRunningData } from './process-components'

/** 运行进程代码 */
export const PROCESS_CODE = {
  /** 流程步骤编辑环节 */
  STEPS: 1,
  /** 输入参数设置环节 */
  INPUTS: 2,
  /** 子任务参数调整环节 */
  SUBTASKS: 3,
  /** 计算资源配置环节 */
  RESOURCES: 4,
} as const

type VT = (typeof PROCESS_CODE)[keyof typeof PROCESS_CODE]

export const PROCESS_CONFS: { [code in VT]: { title: string; description: string } } = {
  [PROCESS_CODE.STEPS]: { title: '配置分析步骤', description: '通过分析步骤构建您的管道系统' },
  [PROCESS_CODE.INPUTS]: { title: '指定输入数据', description: '为您的管道系统指定输入数据' },
  [PROCESS_CODE.SUBTASKS]: { title: '生成子任务', description: '基于管道系统和输入数据生成任务示意图' },
  [PROCESS_CODE.RESOURCES]: { title: '启动任务', description: '设置分析服务器的资源控制参数以启动任务' },
}

type StepConf = {
  code: number
  component: any
  isActive: (code: number) => boolean
  getInst: () => any
  setInst: (el: any) => void
  /** 测试当前步骤的数据是否准备就绪 */
  validate: () => Promise<void>
  /** 测试当前步骤及其所有前置步骤的数据是否准备就绪 */
  validateAll: () => Promise<void>
}

export const useProcessData = (components: any[]) => {
  const options = Object.values(PROCESS_CODE).map(code => ({ ...PROCESS_CONFS[code], code }))
  const instListRef = shallowRef<any[]>([])
  const confs: { [code: number]: StepConf } = {}
  for (let i = 0; i < options.length; i++) {
    const code = (i + 1) as VT
    confs[code] = {
      code,
      component: components[code - 1],
      isActive: c => c === code,
      getInst: () => instListRef.value[i],
      setInst: el => {
        instListRef.value[i] = el
      },
      validate: () => instListRef.value[i].validate(),
      validateAll: async () => {
        if (code > 1) await confs[code - 1].validateAll()
        await confs[code].validate()
      },
    }
  }
  return { options, confs, instListRef }
}

const brief = <T>(obj: T) => pick(obj, ['id', 'name', 'uuid']) as T
export const cleanRunningData = (raw: PipelineRunningData) => {
  // 流程步骤
  raw.steps = raw.steps.map(step => ({
    ...step,
    module: brief(step.module),
    feeds: step.feeds.map(feed => ({ ...feed, param: brief(feed.param) })),
    dependencies: step.dependencies.map(dep => ({
      ...dep,
      prev: brief(dep.prev),
      inkey: brief(dep.inkey),
      outkey: brief(dep.outkey),
    })),
    computing_resource: filterComputingResouce(step.computing_resource, 'subtask'),
  }))
  // 子任务
  raw.subtasks = raw.subtasks.map(subtask => ({
    ...subtask,
    module: brief(subtask.module),
    feeds: subtask.feeds.map(feed => ({ ...feed, param: brief(feed.param) })),
    dependencies: subtask.dependencies.map(dep => ({
      ...dep,
      prev: brief(dep.prev),
      inkey: brief(dep.inkey),
      outkey: brief(dep.outkey),
    })),
    computing_resource: filterComputingResouce(subtask.computing_resource, 'subtask'),
  }))
  return cloneDeep(raw)
}
