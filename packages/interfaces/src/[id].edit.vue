<template>
  <div style="padding: 20px;">
    <div style="margin-bottom: 20px;">
      <a-button type="link" @click="goBack">
        <left-outlined /> 返回
      </a-button>
      <h1 style="margin: 10px 0; font-size: 20px;">
        分析服务器 / {{ serverData.name || '编辑' }}
      </h1>
      <p style="color: #666; margin-bottom: 10px;">
        {{ serverData.description || '此服务器仅接受以 Docker 方式运行的分析模块，其他方式请勿使用本服务器。' }}
      </p>
    </div>

    <!-- 基本信息 -->
    <a-card title="基本信息" style="margin-bottom: 20px;">
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
        <div>
          <p><strong>服务器ID:</strong> {{ serverData.id }}</p>
          <p><strong>服务器名称:</strong> {{ serverData.name }}</p>
          <p><strong>状态:</strong> 
            <a-tag color="green">正常</a-tag>
          </p>
        </div>
        <div>
          <p><strong>调度器:</strong> {{ getSchedulerName(serverData.computing_resource.scheduler) }}</p>
          <p><strong>CPU核心数:</strong> {{ serverData.computing_resource.snakemake_cores }}</p>
          <p><strong>并行任务数:</strong> {{ serverData.computing_resource.snakemake_jobs }}</p>
        </div>
      </div>
    </a-card>

    <!-- 操作按钮 -->
    <div style="display: flex; gap: 10px; margin-top: 20px;">
      <a-button type="primary" @click="saveServer">保存</a-button>
      <a-button @click="goBack">取消</a-button>
    </div>

    <!-- 调试信息 -->
    <div v-if="showDebug" style="margin-top: 30px; padding: 15px; background: #f5f5f5; border-radius: 4px;">
      <h3>调试信息</h3>
      <p>路由参数 pk: {{ $route.params.pk }}</p>
      <p>当前服务器ID: {{ serverData.id }}</p>
      <p>所有服务器数据: 
        <button @click="toggleDebugData">显示/隐藏数据</button>
      </p>
      <pre v-if="showDebugData" style="background: white; padding: 10px; overflow: auto; max-height: 200px;">
{{ JSON.stringify(serverData, null, 2) }}
      </pre>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { LeftOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'

const router = useRouter()
const route = useRoute()
const showDebug = ref(true)
const showDebugData = ref(false)

// 硬编码的数据 - 直接在这里定义，避免导入问题
const allServers = ref([
  {
    "id": 1,
    "name": "北京军科院离线服务器",
    "description": "",
    "registry_url": "",
    "service_name": "北京军科院离线服务器",
    "status": 1,
    "computing_resource": {
      "scheduler": 1,
      "snakemake_cores": 4,
      "snakemake_jobs": 4,
      "snakemake_threads": 4,
      "snakemake_runtime": "",
      "snakemake_mem_mb": -1,
      "snakemake_disk_mb": -1
    },
    "tags": []
  },
  {
    "id": 2,
    "name": "苏州办公室",
    "description": "",
    "registry_url": "registry.byoryn.com",
    "service_name": "苏州办公室",
    "status": 1,
    "computing_resource": {
      "scheduler": 1,
      "snakemake_cores": 4,
      "snakemake_jobs": 4,
      "snakemake_threads": 4,
      "snakemake_runtime": "",
      "snakemake_mem_mb": -1,
      "snakemake_disk_mb": -1
    },
    "tags": []
  },
  {
    "id": 3,
    "name": "石老师GMP平台",
    "description": "",
    "registry_url": "",
    "service_name": "石老师GMP平台",
    "status": 1,
    "computing_resource": {
      "scheduler": 1,
      "snakemake_cores": 4,
      "snakemake_jobs": 4,
      "snakemake_threads": 4,
      "snakemake_runtime": "",
      "snakemake_mem_mb": -1,
      "snakemake_disk_mb": -1
    },
    "tags": []
  },
  {
    "id": 4,
    "name": "百人生信",
    "description": "此服务器仅接受以 Docker 方式运行的分析模块，其他方式请勿使用本服务器。",
    "registry_url": "",
    "service_name": "百人生信",
    "status": 1,
    "computing_resource": {
      "scheduler": 2,
      "snakemake_cores": 4,
      "snakemake_jobs": 4,
      "snakemake_threads": 4,
      "snakemake_runtime": "24h",
      "snakemake_mem_mb": 4000,
      "snakemake_disk_mb": -1,
      "slurm_account": "root",
      "slurm_partition": "normal"
    },
    "tags": []
  },
  {
    "id": 5,
    "name": "百人WEB",
    "description": "",
    "registry_url": "",
    "service_name": "百人WEB",
    "status": 1,
    "computing_resource": {
      "scheduler": 1,
      "snakemake_cores": 4,
      "snakemake_jobs": 4,
      "snakemake_threads": 4,
      "snakemake_runtime": "",
      "snakemake_mem_mb": -1,
      "snakemake_disk_mb": -1
    },
    "tags": []
  }
])

// 当前服务器数据
const serverData = ref({
  "id": 0,
  "name": "",
  "description": "",
  "registry_url": "",
  "service_name": "",
  "status": 1,
  "computing_resource": {
    "scheduler": 1,
    "snakemake_cores": 4,
    "snakemake_jobs": 4,
    "snakemake_threads": 4,
    "snakemake_runtime": "",
    "snakemake_mem_mb": -1,
    "snakemake_disk_mb": -1,
    "slurm_account": "root",
    "slurm_partition": "normal"
  },
  "tags": []
})

// 调度器名称映射
const getSchedulerName = (scheduler: number) => {
  return scheduler === 2 ? 'Slurm' : 'Snakemake'
}

// 根据路由参数查找服务器
const findServer = () => {
  const pk = route.params.pk as string
  console.log('查找服务器，pk:', pk)
  
  // 尝试解析为数字ID
  const id = parseInt(pk)
  console.log('解析后的ID:', id)
  
  if (!isNaN(id)) {
    const found = allServers.value.find(server => server.id === id)
    console.log('找到的服务器:', found)
    
    if (found) {
      // 确保 computing_resource 有完整的字段
      serverData.value = {
        ...found,
        computing_resource: {
          scheduler: found.computing_resource.scheduler || 1,
          snakemake_cores: found.computing_resource.snakemake_cores || 4,
          snakemake_jobs: found.computing_resource.snakemake_jobs || 4,
          snakemake_threads: found.computing_resource.snakemake_threads || 4,
          snakemake_runtime: found.computing_resource.snakemake_runtime || '',
          snakemake_mem_mb: found.computing_resource.snakemake_mem_mb || -1,
          snakemake_disk_mb: found.computing_resource.snakemake_disk_mb || -1,
          slurm_account: found.computing_resource.slurm_account || 'root',
          slurm_partition: found.computing_resource.slurm_partition || 'normal'
        }
      }
    } else {
      console.log('未找到服务器，使用默认数据')
    }
  } else {
    console.log('pk不是数字，使用默认数据')
  }
}

// 保存服务器（模拟）
const saveServer = () => {
  message.success('保存成功（模拟操作）')
  console.log('保存的数据:', serverData.value)
}

// 返回上一页
const goBack = () => {
  router.push('/servers')
}

// 切换调试数据
const toggleDebugData = () => {
  showDebugData.value = !showDebugData.value
}

// 页面加载时查找服务器
onMounted(() => {
  console.log('页面加载完成')
  console.log('路由参数:', route.params)
  console.log('所有服务器数据:', allServers.value)
  
  findServer()
  
  // 在控制台输出调试信息
  console.log('当前服务器数据:', serverData.value)
  console.log('请访问以下地址测试不同服务器：')
  console.log('- http://localhost:38371/servers/1/edit')
  console.log('- http://localhost:38371/servers/2/edit')
  console.log('- http://localhost:38371/servers/3/edit')
  console.log('- http://localhost:38371/servers/4/edit (百人生信)')
  console.log('- http://localhost:38371/servers/5/edit')
})
</script>

<style scoped>
/* 极简样式 */
</style>