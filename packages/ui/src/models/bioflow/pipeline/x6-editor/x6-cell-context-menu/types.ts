/** 不知道从哪里导入，就直接声明必要属性了 */
export type ContextMenuEvent = {
  clientX: number
  clientY: number
}

export type NodeEmitterPayload = { graph: X6Graph; node: X6Node; event: ContextMenuEvent; scene: string }
export type EdgeEmitterPayload = { graph: X6Graph; edge: X6Edge; event: ContextMenuEvent; scene: string }
