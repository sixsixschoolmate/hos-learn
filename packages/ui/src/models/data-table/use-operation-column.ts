// 这里是操作列以及按钮组的定义
import { computed, ref, h, type Ref, type VNode } from 'vue'
import { NButtonGroup, NCheckbox, NCheckboxGroup, NPopover, type DataTableColumn } from 'naive-ui'
import { IFilter } from '@bios/ui-br/iconset1'
import { operationButtonQueryDict } from './use-operation-buttons'

export type OperationItem<T extends BDataModel = any> = {
  /** 操作UID */
  key: string
  /** 该操作是否展示在操作列中 */
  checked?: boolean
  /** 操作名称 */
  label?: string
  /** 渲染操作按钮的函数 */
  render?: (_1: T) => VNode
}

type _Option<T extends BDataModel> = {
  api: ApiType<T>
  obpm: boolean
  ckey: string
  /** 启用 poster 按钮后，此属性用于修改海报后刷新表格显示 */
  tableKeyRef?: Ref<number>
  /** 启用 destroy 按钮后，删除资源成功后可执行此函数 */
  onDestroySuccess?: (_1: T) => void
}

export type OperationKeyType = string | OperationItem

const useOperationItems = <T extends BDataModel>(keys: OperationKeyType[], options: _Option<T>) => {
  const { obpm, ckey, api } = options
  const items: Required<OperationItem<T>>[] = []
  let posterData: Ref<ModelPosterData<T>> | null = null
  let posterImgId: string | null = null

  type KeyType = keyof typeof operationButtonQueryDict

  /** 添加一个简单的通用操作按钮 */
  const pushPresetButton = (key: KeyType, checked: boolean, options: any) => {
    const useButton = operationButtonQueryDict[key]
    if (!useButton) throw new Error(`操作按钮 ${key} 不存在`)
    const { config } = useButton(checked, obpm, options)
    items.push(config())
  }

  for (const d of keys) {
    // 在操作项中传入了自定义渲染函数时
    if (typeof d !== 'string' && d.render) {
      items.push({
        key: d.key,
        checked: d.checked ?? true,
        label: d.label ?? d.key,
        render: d.render,
      })
    } else {
      const key = (typeof d === 'string' ? d : d.key) as KeyType
      const checked = typeof d === 'string' ? true : d.checked ?? true
      if (key === 'poster') {
        const useButton = operationButtonQueryDict[key]
        const { config, data, elementId } = useButton<T>(checked, obpm)
        posterData = data
        posterImgId = elementId
        items.push(config({ tableKeyRef: options.tableKeyRef }))
      } else if (key === 'export') {
        pushPresetButton(key, checked, {
          confirm: (obj: T) => BIOS.await(() => api.export(obj.id)),
        })
      } else if (key === 'destroy') {
        pushPresetButton(key, checked, {
          confirm: (obj: T) => {
            BIOS.await(async () => {
              if (await api.destroy(obj.id)) {
                BIOS.$message.success('删除成功！')
                options.onDestroySuccess?.(obj as T)
              }
            })
          },
        })
      } else {
        pushPresetButton(key, checked, { ckey })
      }
    }
  }
  return { items, posterData, posterImgId }
}

/** 用于渲染【列表页】的操作列和按钮组 */
export const useOperationColumn = <T extends BDataModel>(checkable: boolean, keys: OperationKeyType[], options: _Option<T>) => {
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
export const useOperationButtonGroup = <T extends BDataModel>(keys: OperationKeyType[], options: _Option<T>) => {
  const { items, posterData, posterImgId } = useOperationItems(keys, options)
  const render = (row: T) => h(NButtonGroup, { size: 'small' }, () => items.map(d => d.render(row)))
  return { render, posterData, posterImgId }
}

/** 支持本地缓存的操作列表，会自动移除默认值中不存在的操作 */
export const useCacheInstanceOperationList = (cacheKey: string, initialValue: OperationKeyType[]) => {
  const formatItems = (items: OperationKeyType[]): OperationItem[] => {
    return items.map(v => (typeof v === 'string' ? { key: v, checked: true } : v))
  }

  // 保存渲染函数，防止丢失
  const formattedItems = formatItems(initialValue)
  const renderQd = Object.fromEntries(formattedItems.filter(d => d.render).map(d => [d.key, d.render]))

  const totalKey = 'site-instance-operations'
  const totalRef = useLocalStorage<Record<string, OperationItem[]>>(totalKey, {})

  if (cacheKey in totalRef.value) {
    // 存在缓存，则按缓存优先的原则合并新传入的配置（主要是为了解决开发时缓存不更新的问题）
    const cachedDict = Object.fromEntries(totalRef.value[cacheKey].map(d => [d.key, d]))
    totalRef.value[cacheKey] = formattedItems.map(d => cachedDict[d.key] ?? d)
  } else {
    // 不存在缓存，则直接使用新传入的配置
    totalRef.value[cacheKey] = formattedItems
  }

  // 还原渲染函数
  // prettier-ignore
  totalRef.value[cacheKey].filter(d => renderQd[d.key]).forEach(d => { d.render = renderQd[d.key] })

  // 即时同步到本地缓存
  const data = ref(totalRef.value[cacheKey])
  watch(data, v => {totalRef.value[cacheKey] = v}, { deep: true }) // prettier-ignore
  return data
}
