import * as parser from '@babel/parser'
import type { FunctionDeclaration, ExpressionStatement, Statement, CallExpression, ObjectExpression, ObjectProperty } from '@babel/types'

export class ScriptAST {
  public code: string

  private argumentNode: ObjectExpression
  private compsNode: ObjectProperty | undefined

  constructor(code: string) {
    this.code = code

    const ast = parser.parse(code).program.body
    const visualize = ast.find(node => node.type === 'FunctionDeclaration' && node.id?.name === 'visualize')! as FunctionDeclaration
    const ovizVisualize = visualize.body.body.find(node => this.isOvizVisualize(node))! as ExpressionStatement
    this.argumentNode = (ovizVisualize.expression as CallExpression).arguments[0] as ObjectExpression
    this.compsNode = this.argumentNode.properties.find(
      node => node.type === 'ObjectProperty' && node.key.type === 'Identifier' && node.key.name === 'components'
    ) as ObjectProperty | undefined
  }

  private isOvizVisualize(node: Statement): boolean {
    return (
      node.type === 'ExpressionStatement' &&
      node.expression.type === 'CallExpression' &&
      node.expression.callee.type === 'MemberExpression' &&
      node.expression.callee.object.type === 'Identifier' &&
      node.expression.callee.object.name === 'Oviz' &&
      node.expression.callee.property.type === 'Identifier' &&
      node.expression.callee.property.name === 'visualize'
    )
  }

  hasComps(): boolean {
    return this.compsNode !== undefined
  }

  getCompKeys(): string[] {
    if (this.hasComps()) {
      const value = (this.compsNode as ObjectProperty).value as ObjectExpression
      return value.properties.map(node => {
        if (node.type === 'ObjectProperty' && node.key.type === 'Identifier') return node.key.name
        return ''
      })
    }
    return []
  }

  replaceComp(options?: { globalComponentSet?: string }): string {
    const s = `components: ${options?.globalComponentSet ?? 'window.oviz.$components'}`
    if (this.hasComps()) {
      return this.code.slice(0, this.compsNode!.start!) + s + this.code.slice(this.compsNode!.end!)
    } else {
      return this.code.slice(0, this.argumentNode.start! + 1) + s + ',' + this.code.slice(this.argumentNode.start! + 1)
    }
  }
}
