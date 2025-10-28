export const CONF_DATA = {
  start: {
    id: 'start',
    label: '开始',
    fill: '#f1cc97',
    tooltip: '代表用户提供的输入文件列表，此步骤负责将文件分组并派发到对应的后续分析步骤',
  },
  m0: {
    fill: '#605ff1',
    tooltip: '【双击编辑】综合任务：在多样本分析中，此步骤将合并「所有同类型的单样本任务」的结果',
  },
  m1: {
    fill: '#c1c0ff',
    tooltip: '【双击编辑】综合任务：在多样本分析中，此步骤作为「其他综合任务」的后续步骤',
  },
  r: {
    fill: '#a7d5a8',
    tooltip: '【双击编辑】单样本任务：在多样本分析中，此步骤将独立处理每个样本的数据',
  },
  // section start 节点样式
  default: {
    fill: '#fff',
    stroke: '#0000',
    textColor: '#000',
  },
  highlight: {
    stroke: '#3399ff',
  },
  disabled: {
    fill: '#dddddd51',
    textColor: '#ccc',
  },
  notReady: {
    fill: '#ff000099',
    textColor: '#000',
  },
  // section end 节点样式
  edge: {
    default: '#666',
    focused: '#3399ff',
    optional: '#04f704',
    highlight: '#3399ff',
  },
}
