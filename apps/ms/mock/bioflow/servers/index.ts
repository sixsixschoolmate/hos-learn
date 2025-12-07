// servers mock 配置
import { methods } from '../../helper'
import DATA from './data.json'
import VOLUMES from '../volumes/data.json'

// ========== 模拟数据定义 ==========
// 表格数据（用于列表展示）
const mockServersForTable = [
  { 
    id: 1, 
    name: '百人生信 @ ', 
    creator: 'Mock管理员',
    created_at: '2024-01-01 10:00:00',
    updater: 'Mock管理员',
    updated_at: '2024-01-01 10:00:00',
    $operations: '操作按钮'
  },
  { 
    id: 2, 
    name: 'Mock Production Server', 
    creator: 'Mock管理员',
    created_at: '2024-01-02 11:00:00',
    updater: 'Mock管理员',
    updated_at: '2024-01-02 11:00:00',
    $operations: '操作按钮'
  }
]

// 详情数据（用于编辑页面）
const mockServers = [
  { 
    id: 1, 
    name: '百人生信@', 
    status: 1,
    uuid: 'mock-uuid-1',
    description: '这是Mock数据，不是真实数据,此服务器仅接受以 Docker 方式运行的分析模块，其他方式请勿使用本服务器。',
    created_at: Date.now(),
    updated_at: Date.now(),
    created_by: { id: 1, name: 'Mock管理员' },
    updated_by: { id: 1, name: 'Mock管理员' },
    computing_resource: {
      id: 1,
      scheduler: 1,
      snakemake_cores: 8,
      snakemake_jobs: 8,
      snakemake_threads: 8,
      snakemake_runtime: "",
      snakemake_mem_mb: 8192,
      snakemake_disk_mb: 102400,
      slurm_account: "mock-account",
      slurm_partition: "mock-partition"
    }
  }
]

export default [
  // 测试接口
  {
    url: '/api/test',
    method: 'get',
    response: () => ({ 
      message: 'Mock 测试成功', 
      timestamp: Date.now(),
      data: '这是一个测试响应'
    })
  },
  
  // ========== 服务器列表接口 ==========
  // 支持带斜杠和不带斜杠的URL
  {
    url: '/api/servers',
    method: 'get',
    response: () => DATA
  },
  {
    url: '/api/servers/',
    method: 'get',
    response: () => DATA
  },
  
  // ========== 创建服务器接口 ==========
  {
    url: '/api/servers',
    method: 'post',
    response: (req) => ({
      server: {
        code: 201,
        message: 'created',
        data: {
          ...mockServers[0],
          id: Math.floor(Math.random() * 1000) + 100,
          name: req.body?.name || '新创建的Mock服务器'
        }
      }
    })
  },
  
  // ========== 服务器详情接口 ==========
  // 关键修改：根据路由参数ID返回对应的服务器数据
  {
    url: /\/api\/servers\/(\d+)\/?$/,
    method: 'get',
    response: (req) => {
      // 从URL中提取服务器ID
      const urlMatch = req.url.match(/\/(\d+)\/?$/)
      const serverId = urlMatch ? parseInt(urlMatch[1]) : 1
      
      // 根据ID查找对应的服务器数据
      const foundServer = mockServers.find(server => server.id === serverId) || mockServers[0]
      
      // 如果找不到对应的ID，克隆第一个服务器数据并修改ID
      const serverData = foundServer.id === serverId 
        ? foundServer 
        : { ...mockServers[0], id: serverId }
      
      // 返回符合截图要求的数据结构：{ "server": { "code": 200, ..., "data": {...} } }
      return {
        server: {
          code: 200,
          message: 'success',
          data: serverData
        }
      }
    }
  },
  
  // ========== 更新服务器接口 ==========
  {
    url: /\/api\/servers\/(\d+)\/?$/,
    method: 'put',
    response: (req) => {
      // 从URL中提取服务器ID
      const urlMatch = req.url.match(/\/(\d+)\/?$/)
      const serverId = urlMatch ? parseInt(urlMatch[1]) : 1
      
      // 更新服务器数据
      const updatedServer = {
        ...(mockServers.find(server => server.id === serverId) || mockServers[0]),
        ...req.body,
        updated_at: Date.now()
      }
      
      return {
        server: {
          code: 200,
          message: 'updated',
          data: updatedServer
        }
      }
    }
  },
  
  // ========== 删除服务器接口 ==========
  methods.destroy(/\/api\/servers\/\d+\/$/),
  
  // ========== 导出服务器接口 ==========
  methods.export(/\/api\/servers\/\d+\/export\/$/, DATA[0]),
  
  // ========== 当前服务器接口 ==========
  {
    url: '/api/servers/current/',
    method: 'get',
    response: () => ({
      server: {
        code: 200,
        message: 'success',
        data: mockServers[0]
      }
    })
  },
  
  // ========== 服务器卷接口 ==========
  {
    url: /\/api\/servers\/\d+\/volumes$/,
    method: 'get',
    rawResponse(req, res) {
      // 解析服务器ID
      const { pk } = methods.parseUrl(req.url)
      const serverId = parseInt(pk) || 1
      
      // 根据服务器ID筛选对应的卷
      const allVolumes = Object.values(VOLUMES)
      const matchedVolumes = allVolumes.filter(volume => 
        volume.server?.id === serverId
      )
      
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify(matchedVolumes))
    }
  }
]