/** 不知道从哪里导入，就直接声明必要属性了 */
export type ContextMenuEvent = {
  clientX: number
  clientY: number
}

export type NodeEmitterPayload = { graph: XGraph; node: XNode; event: ContextMenuEvent; scene: string }
export type EdgeEmitterPayload = { graph: XGraph; edge: XEdge; event: ContextMenuEvent; scene: string }
