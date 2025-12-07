import { default as bioflow } from './bioflow' //生物信息流程相关的 Mock 数据
import { default as bioauth } from './bioauth'
import { default as servers } from './bioflow/servers'///api/servers 没有被Mock拦截,试试拦截

export default [...bioflow, ...bioauth, ...servers]
