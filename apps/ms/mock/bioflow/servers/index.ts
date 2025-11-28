import { methods } from '../../helper'
import DATA from './data.json'
import VOLUMES from '../volumes/data.json'

// 添加调试信息 - 开始
console.log('🔧 === Servers Mock 配置开始加载 ===')
console.log('📂 DATA 文件路径: ./data.json')
console.log('📂 VOLUMES 文件路径: ../volumes/data.json')
console.log('📊 DATA 内容:', DATA)
console.log('📊 VOLUMES 内容:', VOLUMES)
// 添加调试信息 - 结束

const items = Object.values(DATA).sort((a, b) => a.id - b.id)

// 添加调试信息 - 开始
console.log('🔄 处理后的 items 数量:', items.length)
console.log('📋 items 内容:', items)
// 添加调试信息 - 结束

export default [
  // 添加调试信息 - 开始
  {
    ...methods.list('/api/servers/', items),
    response: () => {
      console.log('📡 Mock 请求: GET /api/servers/')
      console.log('📦 返回数据:', items)
      return items
    }
  },
  // 添加调试信息 - 结束
  
  methods.create('/api/servers/', items[0]),
  
  // 添加调试信息 - 开始
  {
    ...methods.detail(/\/api\/servers\/\d+\/$/, ({ pk }: { pk: number }) => {
      const found = items.find(c => c.id === pk)
      console.log(`📡 Mock 请求: GET /api/servers/${pk}/`)
      console.log(`🔍 查找服务器 ID=${pk}, 结果:`, found || '未找到，使用默认值')
      return found || items[0]
    })
  },
  // 添加调试信息 - 结束
  
  methods.update(/\/api\/servers\/\d+\/$/, ({ pk }: { pk: number }) => items.find(c => c.id === pk) || items[0]),
  methods.destroy(/\/api\/servers\/\d+\/$/),
  methods.export(/\/api\/servers\/\d+\/export\/$/, items[0]),
  
  // 添加调试信息 - 开始
  {
    url: '/api/servers/current/',
    method: 'get',
    statusCode: 200,
    timeout: 500,
    response: () => {
      const current = items.find(d => d.id === 4)
      console.log('📡 Mock 请求: GET /api/servers/current/')
      console.log('🔍 查找当前服务器 (ID=4), 结果:', current)
      return current
    },
  },
  // 添加调试信息 - 结束
  
  // 添加调试信息 - 开始
  {
    url: /\/api\/servers\/\d+\/volumes\/$/,
    method: 'get',
    timeout: 500,
    statusCode: 200,
    rawResponse(req: any, res: any) {
      console.log('🔍 === 开始调试服务器卷接口 ===')
      
      // 解析URL获取服务器ID
      const { pk } = methods.parseUrl(req.url)
      console.log(`📡 请求URL: ${req.url}`)
      console.log(`🔢 解析出的服务器ID: ${pk} (类型: ${typeof pk})`)
      
      // 检查VOLUMES数据
      console.log('📊 VOLUMES原始数据结构:', Object.keys(VOLUMES))
      console.log('📋 VOLUMES数据详情:', VOLUMES)
      
      // 获取所有卷并检查
      const allVolumes = Object.values(VOLUMES)
      console.log(`📦 总卷数量: ${allVolumes.length}`)
      
      // 详细检查每个卷
      console.log('🔍 开始检查每个卷的服务器ID匹配:')
      const matchedVolumes = []
      
      for (const volume of allVolumes) {
        console.log(`  检查卷: ${volume.name || '未命名'} (ID: ${volume.id})`)
        console.log(`    卷的服务器对象:`, volume.server)
        console.log(`    卷的服务器ID: ${volume.server?.id} (类型: ${typeof volume.server?.id})`)
        console.log(`    目标服务器ID: ${pk} (类型: ${typeof pk})`)
        console.log(`    是否匹配: ${volume.server?.id === pk}`)
        
        if (volume.server?.id === pk) {
          matchedVolumes.push(volume)
          console.log(`    ✅ 匹配成功!`)
        } else {
          console.log(`    ❌ 不匹配`)
        }
        console.log('    ---')
      }
      
      console.log(`🎯 最终匹配的卷数量: ${matchedVolumes.length}`)
      console.log('📋 匹配的卷数据:', matchedVolumes)
      console.log('🔍 === 结束调试服务器卷接口 ===')
      
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify(matchedVolumes))
    },
  }
  // 添加调试信息 - 结束
]