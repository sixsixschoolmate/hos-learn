// 这里是操作列用到的所有按钮
import { h, ref, type Ref } from 'vue'
import { NButton, NPopconfirm, type ButtonProps } from 'naive-ui'
import { IPoster, IEdit, IExport, IDetail, IDestroy, IRun } from '@bios/ui-br/iconset1'
import { raiseUnless } from '@bios/utils/exjs'

export const renderConfirmButton = (payload: {
  label: string
  disabled: boolean
  tooltip: string
  confirm: () => void
  Icon?: any
  type?: ButtonProps['type']
}) => {
  return h(
    NPopconfirm,
    { positiveText: '确认', negativeText: '取消', onPositiveClick: payload.confirm },
    {
      trigger: () => {
        return h(
          NButton,
          { type: payload.type ?? 'default', disabled: payload.disabled },
          { default: () => (payload.Icon ? [h(payload.Icon), payload.label] : [payload.label]) }
        )
      },
      default: () => payload.tooltip,
    }
  )
}

//## 通用操作按钮 ##//

export const usePosterButton = <T extends BDataModel>(checked: boolean, obpm: boolean, options?: { elementId?: string }) => {
  const elementId = options?.elementId ?? 'bios-modal-poster-img'
  const data: Ref<ModelPosterData<T>> = ref({ show: false, mode: null, src: '', record: null })

  const config = (options?: { tableKeyRef?: Ref<number> }) => {
    const render = (row: T) => {
      return h(
        NButton,
        {
          type: 'default',
          disabled: obpm && !row.permissions?.can_edit,
          onClick: () => {
            if (options?.tableKeyRef) {
              options.tableKeyRef.value = options.tableKeyRef.value + 1
            }
            data.value = { show: true, mode: 'edit', src: row.poster ?? '/logo.jpg', record: row }
          },
        },
        { default: () => [h(IPoster), '海报'] }
      )
    }
    return { label: '海报', key: 'poster', checked, render }
  }

  return { elementId, data, config }
}

export const useDetailButton = <T extends BDataModel>(checked: boolean, obpm: boolean, options: { ckey?: string; click?: (_1: T) => void }) => {
  const config = () => {
    const render = (row: T) => {
      return h(
        NButton,
        {
          type: 'info',
          disabled: obpm && !row.permissions?.can_view,
          onClick: () => {
            if (options.click) options.click(row)
            else {
              raiseUnless(options.ckey, '默认跳转到详情页时需要提供资源的路由关键字')
              raiseUnless(row.id, '默认跳转到详情页时需要提供资源的 ID')
              BIOS.open(`/${options.ckey}/${row.id}`)
            }
          },
        },
        { default: () => [h(IDetail), '详情'] }
      )
    }
    return { label: '详情', key: 'detail', checked, render }
  }
  return { config }
}

export const useEditButton = <T extends BDataModel>(checked: boolean, obpm: boolean, options: { ckey?: string; click?: (_1: T) => void }) => {
  const config = () => {
    const render = (row: T) => {
      return h(
        NButton,
        {
          type: 'warning',
          disabled: obpm && !row.permissions?.can_edit,
          onClick: () => {
            if (options.click) options?.click(row)
            else {
              raiseUnless(options.ckey, '默认跳转到编辑页时需要提供资源的路由关键字')
              raiseUnless(row.id, '默认跳转到编辑页时需要提供资源的 ID')
              BIOS.open(`/${options.ckey}/${row.id}/edit`)
            }
          },
        },
        { default: () => [h(IEdit), '编辑'] }
      )
    }
    return { label: '编辑', key: 'edit', checked, render }
  }
  return { config }
}

export const useExportButton = <T extends BDataModel>(checked: boolean, obpm: boolean, options: { confirm: (_1: T) => void }) => {
  const config = () => {
    const render = (row: T) => {
      return h(
        NButton,
        {
          type: 'success',
          disabled: obpm && !row.permissions?.can_view,
          onClick: () => options.confirm(row),
        },
        { default: () => [h(IExport), '导出'] }
      )
    }
    return { label: '导出', key: 'export', checked, render }
  }
  return { config }
}

export const useDestroyButton = <T extends BDataModel>(checked: boolean, obpm: boolean, options: { confirm: (_1: T) => void }) => ({
  config: () => ({
    label: '删除',
    key: 'destroy',
    checked,
    render: (row: T) =>
      renderConfirmButton({
        confirm: () => options.confirm(row),
        disabled: obpm && !row.permissions?.can_delete,
        Icon: IDestroy,
        label: '删除',
        tooltip: '确认删除此资源吗?',
      }),
  }),
})

export const useRunningButton = <T extends BDataModel>(checked: boolean, obpm: boolean, options: { ckey?: string; click?: (_1: T) => void }) => {
  const config = () => {
    const render = (row: T) => {
      return h(
        NButton,
        {
          type: 'default',
          disabled: obpm && !(row.permissions?.can_run ?? row.permissions?.can_view),
          onClick: () => {
            if (options.click) options?.click(row)
            else {
              raiseUnless(options.ckey, '默认跳转到运行页时需要提供资源的路由关键字')
              raiseUnless(row.id, '默认跳转到运行页时需要提供资源的 ID')
              BIOS.open(`/${options.ckey}/${row.id}/run`)
            }
          },
        },
        { default: () => [h(IRun), '运行'] }
      )
    }
    return { label: '运行', key: 'run', checked, render }
  }
  return { config }
}

export const operationButtonQueryDict = {
  poster: usePosterButton,
  detail: useDetailButton,
  edit: useEditButton,
  export: useExportButton,
  destroy: useDestroyButton,
  run: useRunningButton,
}
