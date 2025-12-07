<!-- 服务器详情页 -->
<script setup lang="ts">
import { NTabPane, NTabs, NDescriptions, NDescriptionsItem, NTag, NSpace, NButton } from 'naive-ui'
//import type { BServer, BVolume } from '@bios/interfaces'

interface Props {
//   server?: BServer | null
//   volumes?: BVolume[]
     server?: any
     volumes?: any[]
}

defineProps<Props>()
const emit = defineEmits<{
  'edit': [void]
}>()

const handleEdit = () => {
  emit('edit')
}

const formatBytes = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}
</script>

<template>
  <NTabs type="line" animated>
    <!-- 基本信息 Tab -->
    <NTabPane name="basic" tab="基本资料">
      <div class="tab-content">
        <NDescriptions label-placement="left" bordered size="medium" class="mb-4">
          <NDescriptionsItem label="服务器名称">
            {{ server?.name || '-' }}
          </NDescriptionsItem>
          <NDescriptionsItem label="服务器状态">
            <NTag :type="server?.status === 1 ? 'success' : 'error'" size="small">
              {{ server?.status === 1 ? '正常' : '异常' }}
            </NTag>
          </NDescriptionsItem>
          <NDescriptionsItem label="服务器UUID">
            <code>{{ server?.uuid || '-' }}</code>
          </NDescriptionsItem>
          <NDescriptionsItem label="描述" :span="3">
            {{ server?.description || '无描述' }}
          </NDescriptionsItem>
        </NDescriptions>

        <!-- Docker运行说明 -->
        <n-card title="运行说明" size="small" class="mb-4">
          <p class="text-gray-600">
            此服务器仅接受以 Docker 方式运行的分析模块，其他方式请勿使用本服务器。
          </p>
        </n-card>
      </div>
    </NTabPane>

    <!-- 调度器配置 Tab -->
    <NTabPane name="scheduler" tab="调度器配置">
      <div class="tab-content" v-if="server?.computing_resource">
        <n-card title="Snakemake 配置" size="small" class="mb-4">
          <NDescriptions label-placement="left" bordered size="small">
            <NDescriptionsItem label="CPU 核心数">
              {{ server.computing_resource.snakemake_cores || '-' }}
            </NDescriptionsItem>
            <NDescriptionsItem label="作业数">
              {{ server.computing_resource.snakemake_jobs || '-' }}
            </NDescriptionsItem>
            <NDescriptionsItem label="线程数">
              {{ server.computing_resource.snakemake_threads || '-' }}
            </NDescriptionsItem>
            <NDescriptionsItem label="内存限制">
              {{ formatBytes((server.computing_resource.snakemake_mem_mb || 0) * 1024 * 1024) }}
            </NDescriptionsItem>
            <NDescriptionsItem label="磁盘空间">
              {{ formatBytes((server.computing_resource.snakemake_disk_mb || 0) * 1024 * 1024) }}
            </NDescriptionsItem>
          </NDescriptions>
        </n-card>

        <n-card title="SLURM 配置" size="small" v-if="server.computing_resource.slurm_account">
          <NDescriptions label-placement="left" bordered size="small">
            <NDescriptionsItem label="账户">
              {{ server.computing_resource.slurm_account || '-' }}
            </NDescriptionsItem>
            <NDescriptionsItem label="分区">
              {{ server.computing_resource.slurm_partition || '-' }}
            </NDescriptionsItem>
          </NDescriptions>
        </n-card>
      </div>
      <div v-else class="empty-state">
        <p>暂无调度器配置</p>
      </div>
    </NTabPane>

    <!-- 数据卷 Tab -->
    <NTabPane name="volumes" tab="分析服务器数据卷">
      <div class="tab-content">
        <n-card size="small">
          <template #header>
            <div class="flex justify-between items-center">
              <span>数据卷列表</span>

            </div>
          </template>

          <n-data-table
            v-if="volumes && volumes.length > 0"
            :data="volumes"
            :columns="[
              { title: '名称', key: 'name' },
              { title: '类型', key: 'type' },
              { title: '路径', key: 'path' },
              { title: '状态', key: 'status', render: (row) => 
                row.status === 'active' ? '活跃' : '停用'
              },
              { title: '创建时间', key: 'created_at', render: (row) => 
                row.created_at ? new Date(row.created_at).toLocaleString() : '-'
              },
            ]"
            size="small"
          />
          <div v-else class="empty-table">
            <p>暂无数据卷配置</p>
          </div>
        </n-card>
      </div>
    </NTabPane>

    <!-- 环境文件 Tab -->
    <NTabPane name="environment" tab="环境文件">
      <div class="tab-content">
        <n-card size="small">
          <n-alert type="info" title="环境配置说明">
            环境配置文件用于定义服务器运行时的软件环境和依赖。
          </n-alert>
          
          <div class="mt-4">
            <n-space>
              <n-button type="primary" size="small" @click="handleEdit">
                编辑环境配置
              </n-button>
              <n-button size="small">
                下载配置文件
              </n-button>
            </n-space>
          </div>
        </n-card>
      </div>
    </NTabPane>

    <!-- 更多设置 Tab -->
    <NTabPane name="more" tab="更多设置">
      <div class="tab-content">
        <n-card title="服务器元数据" size="small" class="mb-4">
          <NDescriptions label-placement="left" bordered size="small">
            <NDescriptionsItem label="创建者">
              {{ server?.created_by?.name || '-' }}
            </NDescriptionsItem>
            <NDescriptionsItem label="创建时间">
              {{ server?.created_at ? new Date(server.created_at).toLocaleString() : '-' }}
            </NDescriptionsItem>
            <NDescriptionsItem label="更新者">
              {{ server?.updated_by?.name || '-' }}
            </NDescriptionsItem>
            <NDescriptionsItem label="更新时间">
              {{ server?.updated_at ? new Date(server.updated_at).toLocaleString() : '-' }}
            </NDescriptionsItem>
          </NDescriptions>
        </n-card>
      </div>
    </NTabPane>
  </NTabs>
</template>

<style scoped>
.tab-content {
  padding: 16px;
}

.empty-state {
  padding: 48px;
  text-align: center;
  color: #999;
}

.empty-table {
  padding: 24px;
  text-align: center;
  color: #999;
}

.text-gray-600 {
  color: #666;
}

.flex {
  display: flex;
}

.justify-between {
  justify-content: space-between;
}

.items-center {
  align-items: center;
}

.mt-4 {
  margin-top: 16px;
}

.mb-4 {
  margin-bottom: 16px;
}

code {
  font-family: 'Courier New', monospace;
  background-color: #f5f5f5;
  padding: 2px 6px;
  border-radius: 3px;
  font-size: 0.9em;
}
</style>