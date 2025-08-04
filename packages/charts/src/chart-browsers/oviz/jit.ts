/** 从自定义组件的脚本字符串中提取组件的类名。提取失败时抛出异常 */
export function getOvizComponentClassName(script: string) {
  const match = /class\s+(\w+)\s+extends\s+(\w+)\.Component\s+{/.exec(script)
  if (!match) throw new Error('Class name of oviz component not found!')
  return match[1]
}

export function getOvizComponentCode(data: BChartComponent) {
  const compName = getOvizComponentClassName(data.script)
  const template = data.template.replaceAll('${', '\\${').replaceAll('`', '\\`')
  const compDef = data.script.replace('${template}', template)
  return {
    componentClassName: compName,
    componentClassBody: `${compDef}\nreturn ${compName}`,
    defineEditorFunctionName: `define${compName}Editor`,
    defineEditorFunctionBody: `${data.editor}\nreturn typeof defineEditor === 'function' ? defineEditor : undefined`,
  }
}
