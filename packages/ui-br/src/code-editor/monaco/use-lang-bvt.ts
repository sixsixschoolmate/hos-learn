import * as monaco from 'monaco-editor'

// 定义语言扩展
monaco.languages.register({
  id: 'bvt',
  extensions: ['.bvt'],
  aliases: ['Oviz Template Language'],
})

// 定义语言配置
monaco.languages.setLanguageConfiguration('bvt', {
  comments: {
    lineComment: '//',
    blockComment: ['/*', '*/'],
  },
  brackets: [
    ['{', '}'],
    ['[', ']'],
    ['(', ')'],
  ],
  autoClosingPairs: [
    { open: '{', close: '}' },
    { open: '[', close: ']' },
    { open: '(', close: ')' },
    { open: "'", close: "'", notIn: ['string', 'comment'] },
    { open: '"', close: '"', notIn: ['string', 'comment'] },
  ],
  surroundingPairs: [
    { open: '{', close: '}' },
    { open: '[', close: ']' },
    { open: '(', close: ')' },
    { open: "'", close: "'" },
    { open: '"', close: '"' },
  ],
})

// 定义词法分析器
// https://github.com/microsoft/vscode/blob/main/src/vs/editor/standalone/common/themes.ts
monaco.languages.setMonarchTokensProvider('bvt', {
  tokenizer: {
    root: [
      // 字符串
      [/(".*"|'.*'|`.*`)/, 'string'],
      // 数字
      [/\d+%?/, 'number'],
      // 关键字
      [/@(for)|(\sin\s)|@(if)|@(else)|@(while)|@(let)|@(expr)/, 'keyword'],
      // 注释
      [/\/\/.*/, 'comment'],
      // 组件的属性
      [/(\w+)(\s*=\s*)/, ['key', '']],
      // @函数
      [/(@[-\w]+)(\()/, ['emphasis', '']],

      // 组件名称
      [/(\s[A-Z]\w+)(\s*{)/, ['strong', '']],
      [/^([A-Z]\w+)(\s*{)/, ['strong', '']],
      // 组件名称带 .
      [/(\s[A-Z]\w+)(\.\w+)(\s*{)/, ['strong', '', '']],
      [/^([A-Z]\w+)(\.\w+)(\s*{)/, ['strong', '', '']],
      // 组件名称带 ()
      [/(\s[A-Z]\w+)(\()(".*"|'.*'|`.*`)(\))(\s*{)/, ['strong', '', 'string', '', '']],
      [/(\s[A-Z]\w+)(\()(\d+%?)(\))(\s*{)/, ['strong', '', 'number', '', '']],
      [/(\s[A-Z]\w+)(\(.*\))(\s*{)/, ['strong', '', '']],
    ],
  },
})
