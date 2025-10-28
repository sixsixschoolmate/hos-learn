/** 已创建: 仅创建，未运行 */
export const TASK_CREATED = 'CREATED'

/** 排队中: 已投递调度器，正在排队；获得资源后自动转入 RUNNING（终态前唯一入口） */
export const TASK_PENDING = 'PENDING'

/** 运行中: 至少一个子任务正在执行 */
export const TASK_RUNNING = 'RUNNING'

/** 已成功（终态）: 所有子任务成功，整体输出完整可用 */
export const TASK_SUCCESS = 'SUCCESS'

/** 已失败（终态）: 首次执行后存在失败的子任务 */
export const TASK_FAILED = 'FAILED'

/** 宽松暂停中: 暂停指令已收到，不再下发新子任务；待当前正在运行的子任务正常结束后自动转入 PAUSED */
export const TASK_LOOSE_PAUSING = 'LOOSE_PAUSING'

/** 严格暂停中: 暂停指令已收到，不再下发新子任务；立即杀死所有正在运行的子任务，结束后自动转入 PAUSED */
export const TASK_STRICT_PAUSING = 'STRICT_PAUSING'

/** 已暂停: 所有子任务均不再运行 */
export const TASK_PAUSED = 'PAUSED'

/** 重试中: 系统已决定重试，正在重新排队；retry_count≥1，其余行为同 PENDING */
export const TASK_RETRYING = 'RETRYING'

/** 已达重试上限（终态）: 已达最大重试上限仍无法成功，不再自动重试 */
export const TASK_MAX_RETRY_EXCEEDED = 'MAX_RETRY_EXCEEDED'

/** 任务状态元数据列表 */
export const taskStatusMetaList = [
  { label: '已创建', value: TASK_CREATED, fill: '#D3D3D3' },
  { label: '等待中', value: TASK_PENDING, fill: '#FFD700' },
  { label: '运行中', value: TASK_RUNNING, fill: '#ADD8E6' },
  { label: '已成功', value: TASK_SUCCESS, fill: '#98FB98' },
  { label: '已失败', value: TASK_FAILED, fill: '#FFC0CB' },
  { label: '已暂停', value: TASK_PAUSED, fill: '#D8BFD8' },
  { label: '暂停中', value: TASK_LOOSE_PAUSING, fill: '#FFA07A' },
  { label: '严格暂停中', value: TASK_STRICT_PAUSING, fill: '#FFA07A', hidden: true },
  { label: '重试中', value: TASK_RETRYING, fill: '#F0E68C', hidden: true },
  { label: '重试上限', value: TASK_MAX_RETRY_EXCEEDED, fill: '#FF4500', hidden: true },
]

/** 获取任务状态颜色映射 */
export const getTaskStatusColorDict = () => Object.fromEntries(taskStatusMetaList.map(d => [d.value, d.fill]))

/** 获取任务状态方向选择器选项 */
export const directionSelectorOptions = [
  { label: 'Left To Right', value: 'LR' },
  { label: 'Right To Left', value: 'RL' },
  { label: 'Top To Bottom', value: 'TB' },
  { label: 'Bottom To Top', value: 'BT' },
]

export const isSomeTypeCode = (code: Nillable<BTaskStatus>, data: any) => {
  if (code === null || code === undefined) return false
  return Object.values(data).includes(code)
}

/** 运行完成的任务（任务终态）：成功、失败、达到重试上限 */
export const isFinalCode = (code: Nillable<BTaskStatus>) => isSomeTypeCode(code, TASK_FINAL_VALUES)
export const TASK_FINAL_VALUES = { TASK_SUCCESS, TASK_FAILED, TASK_MAX_RETRY_EXCEEDED }
/** 可以被暂停的任务： 待执行、执行中、重试中 */
export const isPausableCode = (code: Nillable<BTaskStatus>) => isSomeTypeCode(code, TASK_PAUSABLE_VALUES)
export const TASK_PAUSABLE_VALUES = { TASK_PENDING, TASK_RUNNING, TASK_RETRYING }
/** 停止的任务: 成功、失败、已暂停、达到重试上限 */
export const isStoppedCode = (code: Nillable<BTaskStatus>) => isSomeTypeCode(code, TASK_STOPPED_VALUES)
export const TASK_STOPPED_VALUES = { TASK_SUCCESS, TASK_FAILED, TASK_PAUSED, TASK_MAX_RETRY_EXCEEDED }
/** 可强制重启的任务： 成功、失败、已暂停、达到重试上限 */
export const isRerunableCode = (code: Nillable<BTaskStatus>) => isSomeTypeCode(code, TASK_RERUNABLE_VALUES)
export const TASK_RERUNABLE_VALUES = { TASK_SUCCESS, TASK_FAILED, TASK_PAUSED, TASK_MAX_RETRY_EXCEEDED }
/** 可恢复的任务状态： 待执行、失败、已暂停 */
export const isResumableCode = (code: Nillable<BTaskStatus>) => isSomeTypeCode(code, TASK_RESUMABLE_VALUES)
export const TASK_RESUMABLE_VALUES = { TASK_PENDING, TASK_FAILED, TASK_PAUSED }
/** 状态刷新时需要保持的状态 */
export const TASK_MAINTAINED_VALUES = { TASK_PAUSED, TASK_MAX_RETRY_EXCEEDED }
/** 不可以被删除的任务 */
export const isUnremovableCode = (code: Nillable<BTaskStatus>) => isSomeTypeCode(code, TASK_UNREMOVABLE_VALUES)
export const TASK_UNREMOVABLE_VALUES = { TASK_RUNNING, TASK_LOOSE_PAUSING, TASK_STRICT_PAUSING }
