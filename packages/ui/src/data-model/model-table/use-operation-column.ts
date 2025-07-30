import { h, ref, type VNode } from 'vue'
import { NButtonGroup, NCheckbox, NCheckboxGroup, NPopover, type DataTableColumn } from 'naive-ui'
import IFilter from '~icons/gridicons/filter'

type OperationItem<T> = {
  /** 操作名称 */
  label: string
  /** 操作UID */
  key: string
  /** 该操作是否展示在操作列中 */
  checked: boolean
  /** 渲染操作按钮的函数 */
  render: (_1: T) => VNode
}

type UseOperationColumnOption<T> = {
  items: OperationItem<T>[]
  /** 展示更多操作选择面板 */
  checkable?: boolean
}

export const useOperationColumn = <T>(options: UseOperationColumnOption<T>) => {
  const { items, checkable } = Object.assign({ checkable: true }, options)
  const checked = ref<string[]>(items.filter(d => d.checked).map(d => d.key))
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
                onUpdateValue: vs => (checked.value = vs as string[]),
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
    render: (row: T) => {
      return h(NButtonGroup, { size: 'small' }, () => {
        return items.filter(d => checked.value!.includes(d.key)).map(d => d.render(row))
      })
    },
    width: Math.max(65 * checked.value.length + 40, 80),
    align: 'center',
  }))
  return { checked, column }
}
