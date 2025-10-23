import { uniq } from 'lodash'
import { StepUtils } from '../../pipeline/running/utils'
import { type RunningModeDataType } from '../../pipeline'

/** 构建模块任务 */
export const makeModuleTask = (payload: {
  module: BModule
  /** 任务名称 */
  name: string
  /** 覆盖模块的默认参数 */
  params: Record<string, any>
  /** 用户输入的文件 */
  files: BFileRow[]
  /** 任务级资源控制参数 */
  taskResources: BPipelineResources
  /** 子任务级资源控制参数 */
  subtaskResources: BStepResources
  /** 运行方式相关参数 */
  runningModeData: Omit<RunningModeDataType, 'running_docker_container_id'>
  /** 其他可选参数 (调试参数) */
  optional?: any
}) => {
  const { module } = payload
  const inputParams = module.params.filter(d => d.is_input)
  // 构建 BTaskUpload 对象
  const paramQda = Object.fromEntries(module.params.map(d => [d.name, d]))
  const taskFeeds = inputParams.map<BFeedInfo>(({ name }) => ({ name, type: 'repeat' }))
  // TODO 用户提供了额外的样本信息时怎么将其传递到 samples 字段中？
  const taskSamples = uniq(payload.files.map(d => d.Repeat)).map(repeat => ({ repeat, name: repeat }))

  // 模拟一个步骤对象
  const step: BStepUpload = {
    name: module.name,
    uuid: BIOS.uuid(),
    description: `Step for module '${module.name}' (UUID: ${module.uuid})`,
    is_merge: false,
    params: module.params
      .filter(d => !d.is_input && !d.is_output)
      .map(d => ({
        name: d.name,
        value: payload.params[d.name] ?? paramQda[d.name].default,
      })),
    feeds: taskFeeds.map(d => {
      const param = paramQda[d.name]
      return {
        required: param.required,
        source: param.name,
        param: BIOS.brief(param),
      }
    }),
    dependencies: [],
    resources: payload.subtaskResources,
    module: BIOS.brief(module),
    x6data: null,
    templates: [],
    // extra_data: {},
    ...payload.runningModeData,
  }

  const subtasks = taskSamples.map<BSubtaskUpload>(sample => ({
    ...step,
    step: BIOS.brief(step),
    uuid: BIOS.uuid(),
    repeat: sample.repeat,
    name: StepUtils.getSubtaskName(step.name, sample.repeat),
    description: `Subtask for sample '${sample.repeat}' of module '${module.name}' (UUID: ${module.uuid})`,
    inputs: {},
  }))

  // 分析子任务各个输入参数的输入源
  StepUtils.setSubtaskInputs(subtasks, payload.files)

  const taskData: BTaskUpload = {
    // basic info
    name: payload.name,
    uuid: BIOS.uuid(),
    description: `Module task for module '${module.name}' (UUID: ${module.uuid})`,
    tags: module.tags || [],
    type: 30,
    project_uuid: null,
    server_id: -1,
    // running data
    feeds: taskFeeds,
    columns: [],
    resources: payload.taskResources,
    templates: [],
    steps: [step],
    subtasks: subtasks,
    files: payload.files,
    samples: taskSamples,
    x6data: null,
    // dev options
    // dev_enabled: isDevMode.value,
    // dev_options: fd.dev_options!,
    ...payload.optional,
  }

  return taskData
}
