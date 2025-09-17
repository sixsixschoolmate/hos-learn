import { groupBy, uniq } from 'lodash'
import { joinRepeat, type RunningModeDataType } from '../../pipeline'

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
  const taskSamples = uniq(payload.files.map(d => d.Repeat)).map(name => ({ name }))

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
    extra_data: {},
    ...payload.runningModeData,
  }

  const fileQdict: { [repeat: string]: { [feed: string]: BFileRow[] } } = {}
  Object.entries(groupBy(payload.files, 'Repeat')).forEach(([repeat, files]) => {
    fileQdict[repeat] = groupBy(files, 'Feed')
  })

  const subtasks = taskSamples.map<BSubtaskUpload>(sample => ({
    ...step,
    step: BIOS.brief(step),
    uuid: BIOS.uuid(),
    repeat: sample.name,
    name: joinRepeat(step.name, sample.name),
    description: `Subtask for sample '${sample.name}' of module '${module.name}' (UUID: ${module.uuid})`,
    inputs: Object.fromEntries(step.feeds.map(d => [d.param.name, fileQdict[sample.name][d.source].map(d => d.FilePath)])),
  }))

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
