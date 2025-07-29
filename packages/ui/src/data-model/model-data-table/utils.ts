import { type DataTableColumn } from 'naive-ui'
import { BrTooltip } from '../../br-components/tooltip'

export const getIdColumn = <T extends { id: number }>(): DataTableColumn<T> => {
  return { title: 'ID', key: 'id', width: 100, sorter: (a, b) => a.id - b.id }
}

export interface ActivePosterInfo<T> {
  show: boolean
  src: string
  record: T | null
}

export const getNameColumn = <
  T extends {
    id: number
    name: string
    poster?: string | null
    description?: string
  }
>(options: {
  rtkey: string
  defaultPoster?: string
  activePoster?: Ref<ActivePosterInfo<T>>
}): DataTableColumn<T> => {
  const width: number = window.biosConf.ui!.posterSize ?? 28
  const { rtkey, activePoster, defaultPoster } = Object.assign({ defaultPoster: '/logo.png' }, options)
  return {
    title: '名称',
    key: 'name',
    render: (row: T) => {
      const src = row.poster ?? defaultPoster
      return h('div', { class: 'fx-l gap-2' }, [
        // 展示资源海报，点击将海报设为激活状态
        h('img', {
          src,
          width,
          height: width,
          style: 'cursor: pointer',
          onClick: () => {
            if (activePoster) {
              activePoster.value = { show: true, src, record: row }
            }
          },
        }),
        // 显示资源名称，鼠标悬停时显示描述信息，点击跳转到资源详情页
        h(BrTooltip, { content: row.description }, { default: () => h('a', { href: `/${rtkey}/${row.id}`, target: '_blank' }, row.name) }),
      ])
    },
  }
}
