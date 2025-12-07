<template>
  <div class="server-detail-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1>服务器详情</h1>
      <div class="action-buttons">
        <n-button type="primary" @click="handleEdit">
          <template #icon>
            <n-icon><EditOutlined /></n-icon>
          </template>
          编辑
        </n-button>
        <n-button @click="goBack">
          <template #icon>
            <n-icon><ArrowLeftOutlined /></n-icon>
          </template>
          返回列表
        </n-button>
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-state">
      <n-spin size="large" />
      <p>正在加载服务器信息...</p>
    </div>

    <!-- 错误状态 -->
    <div v-if="error && !loading" class="error-state">
      <n-alert type="error" title="加载失败">
        {{ error }}
      </n-alert>
      <n-button @click="fetchServerDetail">重试</n-button>
    </div>

    <!-- 服务器详情内容 -->
    <div v-if="server && !loading" class="server-content">
      <!-- 基本信息 -->
      <n-card title="基本资料" class="section-card">
        <n-descriptions label-placement="left" bordered size="medium">
          <n-descriptions-item label="服务器名称">
            {{ server.name }}
          </n-descriptions-item>
          <n-descriptions-item label="状态">
            <n-tag :type="server.status === 1 ? 'success' : 'error'" size="small">
              {{ server.status === 1 ? '正常' : '异常' }}
            </n-tag>
          </n-descriptions-item>
          <n-descriptions-item label="简要描述" :span="3">
            {{ server.description }}
          </n-descriptions-item>
        </n-descriptions>
      </n-card>

      <!-- 调度器配置 -->
      <n-card title="调度器配置" class="section-card" v-if="server.computing_resource">
        <n-descriptions label-placement="left" bordered size="medium">
          <n-descriptions-item label="Snakemake 核心数">
            {{ server.computing_resource.snakemake_cores || '-' }}
          </n-descriptions-item>
          <n-descriptions-item label="Snakemake 作业数">
            {{ server.computing_resource.snakemake_jobs || '-' }}
          </n-descriptions-item>
          <n-descriptions-item label="Snakemake 线程数">
            {{ server.computing_resource.snakemake_threads || '-' }}
          </n-descriptions-item>
          <n-descriptions-item label="内存限制 (MB)">
            {{ server.computing_resource.snakemake_mem_mb || '-' }}
          </n-descriptions-item>
          <n-descriptions-item label="磁盘空间 (MB)">
            {{ server.computing_resource.snakemake_disk_mb || '-' }}
          </n-descriptions-item>
        </n-descriptions>
      </n-card>

      <!-- 分析服务器数据卷 -->
      <n-card title="分析服务器数据卷" class="section-card">
        <div v-if="volumes.length > 0">
          <n-data-table
            :data="volumes"
            :columns="volumeColumns"
            size="small"
            :bordered="false"
          />
        </div>
        <div v-else class="empty-state">
          <n-empty description="暂无数据卷配置" size="small">
            <template #extra>
              <n-button size="small" @click="refreshVolumes">
                刷新
              </n-button>
            </template>
          </n-empty>
        </div>
      </n-card>

      <!-- 环境文件 -->
      <n-card title="环境文件" class="section-card">
        <n-alert type="info" :show-icon="false">
          环境配置文件用于定义服务器运行时的软件环境和依赖。
        </n-alert>
        
        <div class="environment-actions">
          <n-space>
            <n-button type="primary" size="small" @click="handleEditEnvironment">
              编辑环境配置
            </n-button>
            <n-button size="small">
              下载配置文件
            </n-button>
          </n-space>
        </div>
      </n-card>

      <!-- 更多设置 -->
      <n-card title="更多设置" class="section-card">
        <n-descriptions label-placement="left" bordered size="medium">
          <n-descriptions-item label="创建者">
            {{ server.created_by?.name || '-' }}
          </n-descriptions-item>
          <n-descriptions-item label="更新者">
            {{ server.updated_by?.name || '-' }}
          </n-descriptions-item>
        </n-descriptions>
      </n-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, h } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  NButton,
  NCard,
  NDescriptions,
  NDescriptionsItem,
  NTag,
  NAlert,
  NSpin,
  NDataTable,
  NEmpty,
  NSpace,
  useMessage
} from 'naive-ui'
import type { DataTableColumns } from 'naive-ui'
import { serverApi, volumeApi } from '@/api'

const route = useRoute()
const router = useRouter()
const message = useMessage()

// 响应式数据
const server = ref<any>(null)
const volumes = ref<any[]>([])
const loading = ref(true)
const error = ref<string>('')

// 获取服务器ID
const getServerId = () => {
  const id = (route.params as { pk?: string }).pk || (route.params as { id?: string }).id
  return id ? Number(id) : null
}

// 获取服务器详情
const fetchServerDetail = async () => {
  const serverId = getServerId()
  if (!serverId) {
    error.value = '服务器ID不存在'
    message.error('服务器ID不存在')
    return
  }

  loading.value = true
  error.value = ''
  
  try {
  // 获取服务器信息
  const response = await serverApi.retrieve(serverId) as any 
  
  // 根据Mock数据结构进行解析
  let serverData = null
  
  // 情况1：多层嵌套结构
  if (response?.server?.server?.code === 200 && response.server.server.data) {
    serverData = response.server.server.data
  } 
  // 情况2：标准结构
  else if (response?.code === 200 && response.data) {
    serverData = response.data
  } 
  // 情况3：简单结构
  else if (response?.data) {
    serverData = response.data
  }
  // 情况4：直接就是数据
  else if (response) {
    serverData = response
  }
  // 情况5：无法解析
  else {
    throw new Error('API返回的数据格式不正确')
  }
  
  // 赋值给响应式变量
  server.value = serverData
  
  // 获取数据卷信息
  if (serverData?.id) {
    await fetchVolumes(serverData.id)
  }
} catch (err: any) {
  console.error('获取服务器详情失败:', err)
  error.value = err.message || '加载服务器信息失败'
  message.error(error.value)
} finally {
  loading.value = false
}
}

// 获取数据卷
const fetchVolumes = async (serverId: number) => {
  try {
    const volumesResponse = await serverApi.getAvailableVolumes(serverId)
    volumes.value = volumesResponse || []
  } catch (err: any) {
    console.error('获取数据卷失败:', err)
    volumes.value = []
  }
}

// 刷新数据卷
const refreshVolumes = async () => {
  const serverId = getServerId()
  if (serverId) {
    await fetchVolumes(serverId)
    message.success('数据卷已刷新')
  }
}

// 编辑服务器
const handleEdit = () => {
  const serverId = getServerId()
  if (serverId) {
    router.push(`/servers/${serverId}/edit`)
  }
}

// 编辑环境配置
const handleEditEnvironment = () => {
  message.info('环境配置编辑功能开发中')
}

// 返回列表
const goBack = () => {
  router.push('/servers')
}

// 数据卷表格列定义
const volumeColumns: DataTableColumns<any> = [
  {
    title: '名称',
    key: 'name',
    width: 150
  },
  {
    title: '路径',
    key: 'path',
    width: 200
  },
  {
    title: '类型',
    key: 'type',
    width: 100
  },
  {
    title: '状态',
    key: 'status',
    width: 100,
    render: (row) => {
      return h(NTag, {
        type: row.status === 'active' ? 'success' : 'error',
        size: 'small'
      }, {
        default: () => row.status === 'active' ? '活跃' : '停用'
      })
    }
  }
]

// 组件挂载时获取数据
onMounted(() => {
  fetchServerDetail()
})
</script>

<style scoped>
.server-detail-page {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-header h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #333;
}

.action-buttons {
  display: flex;
  gap: 12px;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 0;
  color: #666;
}

.loading-state p {
  margin-top: 16px;
}

.error-state {
  padding: 40px;
  text-align: center;
}

.error-state .n-alert {
  margin-bottom: 20px;
}

.section-card {
  margin-bottom: 20px;
}

.section-card:last-child {
  margin-bottom: 0;
}

.environment-actions {
  margin-top: 16px;
}

.empty-state {
  padding: 40px 0;
  text-align: center;
}
</style>