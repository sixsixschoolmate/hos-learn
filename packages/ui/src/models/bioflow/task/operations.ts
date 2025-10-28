import { NButton } from 'naive-ui'
import IReport from '~icons/carbon/report'
import IResult from '~icons/icon-park-outline/view-grid-detail'
import type { OperationKeyType } from '../../data-table/use-operation-column'
import { renderConfirmButton } from '../../data-table/use-operation-buttons'

export const getTaskOperationButtons = (payload: { showDetailButton: boolean }) => {
  const buttons: OperationKeyType[] = [
    {
      key: 'taskRetry',
      label: '重试',
      checked: true,
      render: (row: BTask) =>
        renderConfirmButton({
          label: '重试',
          disabled: false,
          tooltip: '确认重新执行该任务吗?',
          confirm: async () => {
            BIOS.$message.info(`任务重试功能待实现 ${row.name}`)
          },
        }),
    },
    {
      key: 'taskPause',
      label: '暂停',
      checked: true,
      render: (row: BTask) =>
        renderConfirmButton({
          label: '暂停',
          disabled: false,
          tooltip: '确认暂停该任务吗?',
          confirm: async () => {
            BIOS.$message.info(`任务暂停功能待实现 ${row.name}`)
          },
        }),
    },
    {
      key: 'taskResume',
      label: '恢复',
      checked: true,
      render: (row: BTask) =>
        renderConfirmButton({
          label: '恢复',
          disabled: false,
          tooltip: '确认恢复该任务吗?',
          confirm: async () => {
            BIOS.$message.info(`任务恢复功能待实现 ${row.name}`)
          },
        }),
    },
  ]
  if (payload.showDetailButton) {
    buttons.push({ key: 'detail', checked: true })
  }
  buttons.push({
    label: '结果',
    key: 'taskResult',
    checked: true,
    render: (row: BTask) =>
      h(
        NButton,
        {
          type: 'info',
          disabled: row.permissions?.can_view ?? false,
          onClick: () => {
            BIOS.open(`/tasks/${row.id}/result`)
          },
        },
        { default: () => [h(IResult), '结果'] }
      ),
  })
  buttons.push({
    label: '报告',
    key: 'taskReport',
    checked: true,
    render: (row: BTask) =>
      h(
        NButton,
        {
          type: 'info',
          disabled: row.permissions?.can_view ?? false,
          onClick: () => {
            BIOS.open(`/tasks/${row.id}/report`)
          },
        },
        { default: () => [h(IReport), '报告'] }
      ),
  })
  buttons.push({ key: 'export', checked: false })
  buttons.push({ key: 'destroy', checked: false })
  return buttons
}

export const getSubtaskOperationButtons = (): OperationKeyType[] => [
  {
    label: '结果',
    key: 'taskResult',
    checked: true,
    render: (row: BTask) =>
      h(
        NButton,
        {
          type: 'info',
          disabled: row.permissions?.can_view ?? false,
          onClick: () => {
            BIOS.open(`/tasks/${row.id}/result`)
          },
        },
        { default: () => [h(IResult), '结果'] }
      ),
  },
  {
    label: '报告',
    key: 'taskReport',
    checked: true,
    render: (row: BTask) =>
      h(
        NButton,
        {
          type: 'info',
          disabled: row.permissions?.can_view ?? false,
          onClick: () => {
            BIOS.open(`/tasks/${row.id}/report`)
          },
        },
        { default: () => [h(IReport), '报告'] }
      ),
  },
]
