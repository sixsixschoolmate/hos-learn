type SARecord = Record<string, any>

/* eslint-disable no-unused-vars */
interface BaseSectionDef {
  title: string
  id: string
  icon?: string
}

interface BaseViewDef {
  type: string
}

interface BaseItemDef {
  /** 输入组件的类型，可选值 text, button, checkbox, select, input, input-number, vue */
  type: string
  title: string
  ref: string
  props?: SARecord
  disabled?: boolean
}

interface TextItemDef extends BaseItemDef {
  type: 'text'
  content?: string
}
interface ButtonItemDef extends BaseItemDef {
  type: 'button'
  variant?: string
  action: (e: MouseEvent) => void
}

interface BuiltinSectionDef extends BaseSectionDef {
  builtin: 'files'
}

interface BindableControlDef<T = any> {
  // bind?:
  //   | string
  //   | {
  //       object: any
  //       path: string
  //       callback: (value: any, oldValue: any) => void
  //     }
  value?: {
    current: () => T
    callback: (value: T, oldValue: T) => void
  }
}

interface CheckBoxControlDef extends BaseItemDef, BindableControlDef<boolean> {
  type: 'checkbox'
}

interface InputControlDef extends BaseItemDef, BindableControlDef<string> {
  type: 'input'
  // format?: 'int' | 'float'
  // layout?: 'normal' | 'compact'
}

interface InputNumberControlDef extends BaseItemDef, BindableControlDef<number> {
  type: 'input-number'
  props?: {
    min?: number
    max?: number
    step?: number
  } & SARecord
}

interface SelectControlDef<V = any> extends BaseItemDef, BindableControlDef<V> {
  type: 'select'
  // layout?: 'normal' | 'compact'
  // options: Array<{ value: string; text: string }>
  props: {
    options: { label: string; value: V }[]
  } & SARecord
}

interface VueControlDef extends BaseItemDef {
  type: 'vue'
  component: string
  data?: SARecord
}

export type ItemDef = TextItemDef | ButtonItemDef | CheckBoxControlDef | InputControlDef | InputNumberControlDef | SelectControlDef | VueControlDef

interface ListViewDef extends BaseViewDef {
  type: 'list' | string
  items: ItemDef[]
}

type TableCellData =
  | undefined
  | string
  | number
  | boolean
  | { type: 'checkbox'; checked: boolean; onChange: (n: boolean) => void }
  | { type: 'input'; value: string | number; onChange: (n: string) => void }
  | {
      type: 'select'
      opts: { text: string; value: string }[]
      onChange: (n: string) => void
    }
  | { type: 'button'; content: string; onClick: () => void }

export interface TableViewDef extends BaseViewDef {
  type: 'table'
  columns: string[]
  sortableColumns?: string[]
  ref?: string
  refreshOnDataLoaded?: boolean
  height?: number
  numberOfRows: () => number
  dataFor: (row: number, column: string) => TableCellData
  onClick?: (row: number, column: number, component: any) => void
  onSort?: (key: string, field: any, comp: any) => void
}

interface CustomLegacyViewDef extends BaseViewDef {
  type: 'custom-legacy'
  header_html: string
  body_html: string
}

interface VueViewDef extends BaseViewDef {
  type: 'vue' | string
  component: string
  ref?: string
  data?: any
}

export type ViewDef = ListViewDef | TableViewDef | CustomLegacyViewDef | VueViewDef

interface SinglePageSectionDef extends BaseSectionDef {
  layout: 'single-page' | string
  view: ViewDef
}

interface TabbedSectionDef extends BaseSectionDef {
  layout: 'tabs'
  tabs: {
    name: string
    id: string
    view: ViewDef
  }[]
}

// Views and Tabs

// Controls

// toolbar def

interface ToolbarBaseControlDef {
  id?: string
  class?: string
  outlet?: string
  type: string
}

interface ToolbarBtnDef extends ToolbarBaseControlDef {
  type: 'button'
  name: string
  icon?: string
  pressed?: boolean
  callback: () => void
}

interface ToolbarInputDef extends ToolbarBaseControlDef {
  type: 'input'
  width?: number
  callback?: () => void
  mounted?: () => void
}

interface ToolbarSelectDef extends ToolbarBaseControlDef {
  type: 'select'
  width?: number
  choices: Array<{ text: string; value: string }>
}

interface ToolbarVueDef extends ToolbarBaseControlDef {
  type: 'vue' | string
  component: string
}

export type ToolbarDef = {
  type: 'input-group' | 'btn-group' | 'vue' | string
  id?: string
  class?: string
  items?: (ToolbarBtnDef | ToolbarInputDef | ToolbarSelectDef | ToolbarVueDef)[]
  component?: string
}[]

export interface EditorDef {
  [index: string]: any
  fileSelect?: {
    [key: string]: {
      uploadComponent?: string
    }
  }
  sections: Array<BuiltinSectionDef | SinglePageSectionDef | TabbedSectionDef>
}

export interface OvizEditorType {
  sections: Array<BuiltinSectionDef | SinglePageSectionDef | TabbedSectionDef>
}
