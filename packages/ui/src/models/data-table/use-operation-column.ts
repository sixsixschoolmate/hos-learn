// 这里是操作列以及按钮组的定义
import { computed, ref, h, type Ref, type VNode } from 'vue'
import { NButtonGroup, NCheckbox, NCheckboxGroup, NPopover, type DataTableColumn } from 'naive-ui'
import IFilter from '~icons/gridicons/filter'
import type { BaseModel, ModelPosterData } from '@bios/interfaces/models'
import { operationButtonQueryDict } from './use-operation-buttons'

export type OperationItem<T extends BaseModel = any> = {
  /** 操作UID */
  key: string
  /** 该操作是否展示在操作列中 */
  checked?: boolean
  /** 操作名称 */
  label?: string
  /** 渲染操作按钮的函数 */
  render?: (_1: T) => VNode
}

type _Option<T extends BaseModel> = {
  api: ApiType<T>
  obpm: boolean
  routeKey: string
  /** 启用 poster 按钮后，此属性用于修改海报后刷新表格显示 */
  tableKeyRef?: Ref<number>
  /** 启用 destroy 按钮后，删除资源成功后可执行此函数 */
  onDestroySuccess?: (_1: T) => void
}

export type OperationKeyType = OperationItem | string

const useOperationItems = <T extends BaseModel>(keys: OperationKeyType[], options: _Option<T>) => {
  const { obpm, routeKey, api } = options
  const items: Required<OperationItem<T>>[] = []
  let posterData: Ref<ModelPosterData<T>> | null = null
  let posterImgId: string | null = null
  for (const d of keys) {
    const key = typeof d === 'string' ? d : d.key
    const checked = typeof d === 'string' ? true : d.checked ?? true
    if (key === 'poster') {
      const useButton = operationButtonQueryDict[key]
      const { config, data, elementId } = useButton<T>(checked, obpm)
      posterData = data
      posterImgId = elementId
      items.push(config({ tableKeyRef: options.tableKeyRef }))
    } else if (key === 'detail') {
      const useButton = operationButtonQueryDict[key]
      const { config } = useButton(checked, obpm, { routeKey })
      items.push(config())
    } else if (key === 'edit') {
      const useButton = operationButtonQueryDict[key]
      const { config } = useButton(checked, obpm, { routeKey })
      items.push(config())
    } else if (key === 'export') {
      const useButton = operationButtonQueryDict[key]
      const { config } = useButton(checked, obpm, { confirm: r => window.biosBlock(() => api.export(r.id)) })
      items.push(config())
    } else if (key === 'destroy') {
      const useButton = operationButtonQueryDict[key]
      const { config } = useButton(checked, obpm, {
        confirm: r => {
          window.biosBlock(async () => {
            const ok = await api.destroy(r.id)
            if (ok) {
              window.$message.success('删除成功！')
              if (options.onDestroySuccess) {
                options.onDestroySuccess(r as T)
              }
            }
          })
        },
      })
      items.push(config())
    } else if (key === 'running') {
      const useButton = operationButtonQueryDict[key]
      const { config } = useButton(checked, obpm, { routeKey })
      items.push(config())
    }
  }
  return { items, posterData, posterImgId }
}

/** 用于渲染【列表页】的操作列和按钮组 */
export const useOperationColumn = <T extends BaseModel>(checkable: boolean, keys: OperationKeyType[], options: _Option<T>) => {
  const { items, posterData, posterImgId } = useOperationItems(keys, options)
  const checked = ref<string[]>(items.filter(d => d.checked).map(d => d.key))
  const render = (row: T) => {
    return h(NButtonGroup, { size: 'small' }, () => {
      return items.filter(d => checked.value!.includes(d.key)).map(d => d.render(row))
    })
  }
  const column = computed<DataTableColumn<T>>(() => ({
    key: '$operations',
    title: () => {
      if (!checkable) return '操作'
      // 一个图标，点击弹出所有操作列表
      const oList = h(
        NPopover,
        { trigger: 'hover', placement: 'bottom' },
        {
          // 图标
          trigger: () => h(IFilter, { class: 'cursor-pointer ml-1' }),
          // 操作列表
          default: () => {
            // 复选框组
            return h(
              NCheckboxGroup,
              {
                value: checked.value,
                onUpdateValue: vs => {
                  checked.value = vs as string[]
                },
              },
              () => {
                // 选项
                return h(
                  'div',
                  { class: 'fy-l sy-1' },
                  items.map(x => h(NCheckbox, { value: x.key, label: x.label }))
                )
              }
            )
          },
        }
      )
      return h('div', { class: 'fx-c' }, ['操作', oList])
    },
    render,
    width: Math.max(65 * checked.value.length + 40, 80),
    align: 'center',
  }))
  return { checked, column, render, posterData, posterImgId }
}

/** 用于渲染【详情页】的操作按钮组 */
export const useOperationButtonGroup = <T extends BaseModel>(keys: OperationKeyType[], options: _Option<T>) => {
  const { items, posterData, posterImgId } = useOperationItems(keys, options)
  const render = (row: T) => h(NButtonGroup, { size: 'small' }, () => items.map(d => d.render(row)))
  return { render, posterData, posterImgId }
}

/** 支持本地缓存的操作列表，会自动移除默认值中不存在的操作 */
export const useCachedOperationKeys = (key: string, initialValue: OperationKeyType[]) => {
  const initial = initialValue.map(v => (typeof v === 'string' ? { key: v, checked: true } : v))
  const data = useLocalStorage(key, initial)
  const cachedDict = Object.fromEntries(data.value.map(d => [d.key, d]))
  data.value = initial.map(d => cachedDict[d.key] ?? d)
  return data
}
