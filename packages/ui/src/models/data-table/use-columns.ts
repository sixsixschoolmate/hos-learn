// 这里是数据表的常用列,表格列定义的通用工具函数
import { h, type Ref } from 'vue'
import { type DataTableColumn } from 'naive-ui'
import { raiseUnless } from '@bios/utils/exjs'
import { BrTime } from '@bios/ui-br'
import { BrTooltip } from '@bios/ui-br'

export const getIdColumn = <T extends { id: number }>(): DataTableColumn<T> => {
  return { title: 'ID', key: 'id', width: 60, align: 'center', sorter: (a, b) => a.id - b.id }
}

export const getDatetimeColumn = <T>(options: { title: string; key: string }): DataTableColumn<T> => {
  const { title, key } = options
  const getk = (r: any) => r[key]
  return {
    title,
    key,
    align: 'center',
    ellipsis: true,
    width: 120,
    render: (row: T) => h(BrTime, { value: getk(row) }),
    sorter: (a: T, b: T) => getk(a) - getk(b),
  }
}

export const getCreatedAtColumn = <T>() => getDatetimeColumn<T>({ title: '创建时间', key: 'created_at' })

export const getUpdatedAtColumn = <T>() => getDatetimeColumn<T>({ title: '更新时间', key: 'updated_at' })

export const getUserColumn = <T>(options: { title: string; key: string }): DataTableColumn<T> => {
  const { title, key } = options
  const getk = (r: any): { id: number; name: string } | undefined => r[key]
  return { title, key, align: 'center', width: 100, ellipsis: true, render: (row: T) => getk(row)?.name ?? '--' }
}

export const getCreatedByColumn = <T>() => getUserColumn<T>({ title: '创建者', key: 'created_by' })

export const getUpdatedByColumn = <T>() => getUserColumn<T>({ title: '更新者', key: 'updated_by' })

type UseNameColumnOption<T> = {
  ckey: string
  /** 是否启用海报显示，默认不启用 */
  poster?: {
    enable?: boolean
    default?: string
    active?: Ref<ModelPosterData<T>>
  }
}

export const useNameColumn = <T extends BDataModel>(options: UseNameColumnOption<T>) => {
  const column: DataTableColumn<T> = {
    title: '名称',
    key: 'name',
    ellipsis: true,
    resizable: true,
    width: 150,
    titleAlign: 'center',
    render: (row: T) => {
      // 显示资源名称，鼠标悬停时显示描述信息，点击跳转到资源详情页
      // @ts-ignore
      const target = BIOS.site.$target
      const vTitle = h(
        BrTooltip,
        { content: row.description },
        // () => h('a', { href: `/${options.ckey}/${row.id}`, target }, row.name)
        // () => h(NText, { onClick: () => BIOS.open(`/${options.ckey}/${row.id}`) }, () => row.name)
        () => row.name
      )
      if (!options.poster?.enable) return vTitle

      //- Enable Poster -//
      raiseUnless(options.poster.active, '启用资源海报时需要提供海报模态框绑定的响应式数据')
      const defaultPoster = options.poster.default ?? '/logo.jpg'
      const src = row.poster ?? defaultPoster
      // @ts-ignore
      const width: number = BIOS.ui!.posterSize ?? 28
      const activeRef = options.poster!.active!
      // 展示资源海报，点击将海报设为激活状态
      const vPoster = h('img', {
        src,
        width,
        height: width,
        style: 'cursor: pointer',
        onClick: () => {
          activeRef.value = { show: true, mode: 'view', src, record: row }
        },
      })
      return h('div', { class: 'fx-l sx-2' }, [vPoster, vTitle])
    },
  }
  return { column }
}
