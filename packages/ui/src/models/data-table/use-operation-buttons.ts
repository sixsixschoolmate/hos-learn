// 这里是操作列用到的所有按钮
import { h, ref, type Ref } from 'vue'
import { NButton, NPopconfirm } from 'naive-ui'
import IPoster from '~icons/uil/image-upload'
import IEdit from '~icons/akar-icons/edit'
import IExport from '~icons/clarity/export-line'
import IDetail from '~icons/icon-park-outline/view-grid-detail'
import IDestroy from '~icons/material-symbols/delete-outline-rounded'
import IRun from '~icons/codicon/debug-start'
import type { BaseModel, ModelPosterData } from '@bios/interfaces/models'
import { raiseUnless } from '@bios/utils/exjs'

export const usePosterButton = <T extends BaseModel>(checked: boolean, obpm: boolean, options?: { elementId?: string }) => {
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

export const useDetailButton = <T extends BaseModel>(checked: boolean, obpm: boolean, options: { routeKey?: string; click?: (_1: T) => void }) => {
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
              raiseUnless(options.routeKey, '默认跳转到详情页时需要提供资源的路由关键字')
              raiseUnless(row.id, '默认跳转到详情页时需要提供资源的 ID')
              const target = window.biosConf.site.defaultTarget
              window.open(`/${options.routeKey}/${row.id}`, target)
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

export const useEditButton = <T extends BaseModel>(checked: boolean, obpm: boolean, options: { routeKey?: string; click?: (_1: T) => void }) => {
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
              raiseUnless(options.routeKey, '默认跳转到编辑页时需要提供资源的路由关键字')
              raiseUnless(row.id, '默认跳转到编辑页时需要提供资源的 ID')
              const target = window.biosConf.site.defaultTarget
              window.open(`/${options.routeKey}/${row.id}/edit`, target)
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

export const useExportButton = <T extends BaseModel>(checked: boolean, obpm: boolean, options: { confirm: (_1: T) => void }) => {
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

export const useDestroyButton = <T extends BaseModel>(checked: boolean, obpm: boolean, options: { confirm: (_1: T) => void }) => {
  const config = () => {
    const render = (row: T) => {
      return h(
        NPopconfirm,
        {
          positiveText: '确认',
          negativeText: '取消',
          onPositiveClick: () => options.confirm(row),
        },
        {
          trigger: () => h(NButton, { type: 'error', disabled: obpm && !row.permissions?.can_delete }, { default: () => [h(IDestroy), '删除'] }),
          default: () => '确认删除此资源吗?',
        }
      )
    }
    return { label: '删除', key: 'destroy', checked, render }
  }
  return { config }
}

export const useRunningButton = <T extends BaseModel>(checked: boolean, obpm: boolean, options: { routeKey?: string; click?: (_1: T) => void }) => {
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
              raiseUnless(options.routeKey, '默认跳转到运行页时需要提供资源的路由关键字')
              raiseUnless(row.id, '默认跳转到运行页时需要提供资源的 ID')
              const target = window.biosConf.site.defaultTarget
              window.open(`/${options.routeKey}/${row.id}/running`, target)
            }
          },
        },
        { default: () => [h(IRun), '运行'] }
      )
    }
    return { label: '运行', key: 'running', checked, render }
  }
  return { config }
}

export const operationButtonQueryDict = {
  poster: usePosterButton,
  detail: useDetailButton,
  edit: useEditButton,
  export: useExportButton,
  destroy: useDestroyButton,
  running: useRunningButton,
}
