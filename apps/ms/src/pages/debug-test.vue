<!-- 静态模拟
<template>
  <div style="padding: 50px; background: #f00; color: white; text-align: center;">
    <h1 style="font-size: 32px; margin-bottom: 20px;">✅ 调试路由工作正常！</h1>
    <p style="font-size: 18px;">时间: {{ currentTime }}</p>
    <p style="font-size: 14px; margin-top: 30px;">如果看到此页面，说明路由配置正常</p>
  </div>
</template>
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const currentTime = ref('')

onMounted(() => {
  currentTime.value = new Date().toLocaleTimeString()
  console.log('🚀 调试路由组件已加载！')
  console.log('当前路由:', route.path)
  document.title = '✅ 路由调试 - 成功'
})
</script> -->
<template>
  <div class="server-edit-page">
    <h1>编辑服务器</h1>
    
    <!-- 加载状态 -->
    <div v-if="loading" class="loading-state">
      正在加载服务器信息...
    </div>
    
    <!-- 错误状态 -->
    <div v-if="error && !loading" class="error-state">
      <p>加载失败: {{ error }}</p>
      <button @click="retryLoading">重试</button>
    </div>
    
    <!-- 服务器信息表单 -->
    <div v-if="server && !loading && !error" class="server-form">
      <div class="form-section">
        <h2>基本信息</h2>
        
        <div class="form-group">
          <label for="server-name">服务器名称</label>
          <input
            id="server-name"
            v-model="server.name"
            type="text"
            placeholder="请输入服务器名称"
            class="form-input"
          />
        </div>
        
        <div class="form-group">
          <label for="server-description">描述</label>
          <textarea
            id="server-description"
            v-model="server.description"
            placeholder="请输入服务器描述"
            rows="4"
            class="form-textarea"
          ></textarea>
        </div>
        
        <div class="form-group">
          <label>状态</label>
          <div class="status-display">
            <span :class="['status-badge', server.status === 1 ? 'active' : 'inactive']">
              {{ server.status === 1 ? '正常' : '异常' }}
            </span>
          </div>
        </div>
        
        <div class="form-group">
          <label>UUID</label>
          <div class="uuid-display">{{ server.uuid }}</div>
        </div>
      </div>
      
      <!-- 计算资源配置 -->
      <div v-if="server.computing_resource" class="form-section">
        <h2>计算资源配置</h2>
        
        <div class="grid-form">
          <div class="form-group">
            <label for="snakemake-cores">Snakemake 核心数</label>
            <input
              id="snakemake-cores"
              v-model.number="server.computing_resource.snakemake_cores"
              type="number"
              min="1"
              class="form-input"
            />
          </div>
          
          <div class="form-group">
            <label for="snakemake-jobs">Snakemake 作业数</label>
            <input
              id="snakemake-jobs"
              v-model.number="server.computing_resource.snakemake_jobs"
              type="number"
              min="1"
              class="form-input"
            />
          </div>
          
          <div class="form-group">
            <label for="snakemake-memory">内存 (MB)</label>
            <input
              id="snakemake-memory"
              v-model.number="server.computing_resource.snakemake_mem_mb"
              type="number"
              min="1024"
              class="form-input"
            />
          </div>
          
          <div class="form-group">
            <label for="snakemake-disk">磁盘空间 (MB)</label>
            <input
              id="snakemake-disk"
              v-model.number="server.computing_resource.snakemake_disk_mb"
              type="number"
              min="10240"
              class="form-input"
            />
          </div>
          
          <div class="form-group">
            <label for="slurm-account">SLURM 账户</label>
            <input
              id="slurm-account"
              v-model="server.computing_resource.slurm_account"
              type="text"
              class="form-input"
            />
          </div>
          
          <div class="form-group">
            <label for="slurm-partition">SLURM 分区</label>
            <input
              id="slurm-partition"
              v-model="server.computing_resource.slurm_partition"
              type="text"
              class="form-input"
            />
          </div>
        </div>
      </div>
      
      <!-- 元数据信息 -->
      <div class="form-section metadata-section">
        <h2>元数据</h2>
        <div class="metadata-grid">
          <div class="metadata-item">
            <span class="metadata-label">创建时间:</span>
            <span class="metadata-value">{{ formatTimestamp(server.created_at) }}</span>
          </div>
          <div class="metadata-item">
            <span class="metadata-label">创建者:</span>
            <span class="metadata-value">{{ server.created_by?.name || '未知' }}</span>
          </div>
          <div class="metadata-item">
            <span class="metadata-label">更新时间:</span>
            <span class="metadata-value">{{ formatTimestamp(server.updated_at) }}</span>
          </div>
          <div class="metadata-item">
            <span class="metadata-label">更新者:</span>
            <span class="metadata-value">{{ server.updated_by?.name || '未知' }}</span>
          </div>
        </div>
      </div>
      
      <!-- 操作按钮 -->
      <div class="action-buttons">
        <button 
          @click="saveServer" 
          :disabled="saving"
          class="btn-primary"
        >
          <span v-if="saving">保存中...</span>
          <span v-else>保存更改</span>
        </button>
        
        <button @click="goBack" class="btn-secondary">取消</button>
        
        <button 
          @click="refreshData" 
          :disabled="loading"
          class="btn-outline"
        >
          刷新数据
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import axios from 'axios';

// 定义接口
interface User {
  id: number;
  name: string;
}

interface ComputingResource {
  id: number;
  schedule: number;
  snakemake_cores: number;
  snakemake_jobs: number;
  snakemake_threads: number;
  snakemake_runtime: string;
  snakemake_mem_mb: number;
  snakemake_disk_mb: number;
  slurm_account: string;
  slurm_partition: string;
}

interface Server {
  id: number;
  name: string;
  status: number;
  uuid: string;
  description: string;
  created_at: number;
  updated_at: number;
  created_by: User;
  updated_by: User;
  computing_resource: ComputingResource;
}

// 使用 Vue Router
const route = useRoute();
const router = useRouter();

// 响应式数据
const server = ref<Server | null>(null);
const loading = ref(false);
const saving = ref(false);
const error = ref('');

// 安全获取服务器ID
const getServerId = (): string => {
  const params = route.params as any;
  return params?.pk || params?.id || '';
};

// 获取服务器数据
const fetchServerData = async () => {
  const serverId = getServerId();
  
  if (!serverId) {
    error.value = '未找到服务器ID';
    return;
  }

  loading.value = true;
  error.value = '';
  
  try {
    // 这里替换为你的实际API端点
    const response = await axios.get('/api/chart-input-adapters/');
    // 现在返回的数据结构是 { server: { code: 200, message: 'success', data: {...} } }
    const apiData = response.data.server;
    
    if (response.data.code === 200) {
      server.value = response.data.data;
    } else {
      error.value = response.data.message || '获取服务器信息失败';
    }
  } catch (err: any) {
    console.error('获取服务器数据失败:', err);
    error.value = err.response?.data?.message || err.message || '网络请求失败';
  } finally {
    loading.value = false;
  }
};

// 保存服务器更改
const saveServer = async () => {
  if (!server.value) return;
  
  saving.value = true;
  
  try {
    // 这里替换为你的实际API端点
    const response = await axios.put(`/api/servers/${server.value.id}`, server.value);
    
    if (response.data.code === 200) {
      alert('保存成功');
      // 保存成功后，可以重新获取最新数据
      await fetchServerData();
    } else {
      alert(`保存失败: ${response.data.message}`);
    }
  } catch (err: any) {
    console.error('保存失败:', err);
    alert('保存失败，请检查网络或稍后重试');
  } finally {
    saving.value = false;
  }
};

// 刷新数据
const refreshData = () => {
  fetchServerData();
};

// 重试加载
const retryLoading = () => {
  error.value = '';
  fetchServerData();
};

// 返回上一页
const goBack = () => {
  router.back();
};

// 格式化时间戳
const formatTimestamp = (timestamp: number): string => {
  if (!timestamp) return '未知';
  const date = new Date(timestamp);
  return date.toLocaleString('zh-CN');
};

// 组件挂载时获取数据
onMounted(() => {
  console.log('当前路由参数:', route.params);
  fetchServerData();
});

// 监听路由参数变化
watch(
  () => (route.params as any).pk,  // 添加类型断言
  (newPk) => {
    if (newPk && newPk !== getServerId()) {
      fetchServerData();
    }
  }
);
</script>

<style scoped>
.server-edit-page {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

h1 {
  margin-bottom: 30px;
  color: #333;
}

.loading-state {
  padding: 40px;
  text-align: center;
  font-size: 16px;
  color: #666;
}

.error-state {
  padding: 40px;
  text-align: center;
  border: 1px solid #f44336;
  border-radius: 4px;
  background-color: #ffebee;
}

.error-state p {
  color: #d32f2f;
  margin-bottom: 20px;
}

.form-section {
  background: white;
  border-radius: 8px;
  padding: 24px;
  margin-bottom: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.form-section h2 {
  margin-bottom: 20px;
  color: #333;
  font-size: 18px;
  border-bottom: 1px solid #eee;
  padding-bottom: 10px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #333;
}

.form-input,
.form-textarea {
  width: 100%;
  max-width: 500px;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.3s;
}

.form-input:focus,
.form-textarea:focus {
  outline: none;
  border-color: #4a90e2;
  box-shadow: 0 0 0 2px rgba(74, 144, 226, 0.1);
}

.status-display {
  padding: 8px 0;
}

.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

.status-badge.active {
  background-color: #e8f5e8;
  color: #2e7d32;
}

.status-badge.inactive {
  background-color: #ffebee;
  color: #d32f2f;
}

.uuid-display {
  padding: 10px;
  background-color: #f5f5f5;
  border-radius: 4px;
  font-family: monospace;
  font-size: 14px;
  word-break: break-all;
}

.grid-form {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 20px;
}

.metadata-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 12px;
}

.metadata-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
}

.metadata-label {
  color: #666;
  font-size: 14px;
}

.metadata-value {
  color: #333;
  font-weight: 500;
}

.action-buttons {
  display: flex;
  gap: 12px;
  padding: 30px 0;
  border-top: 1px solid #eee;
  margin-top: 20px;
}

button {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary {
  background-color: #4a90e2;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background-color: #357ae8;
}

.btn-secondary {
  background-color: #f5f5f5;
  color: #333;
  border: 1px solid #ddd;
}

.btn-secondary:hover {
  background-color: #e8e8e8;
}

.btn-outline {
  background-color: transparent;
  color: #4a90e2;
  border: 1px solid #4a90e2;
}

.btn-outline:hover:not(:disabled) {
  background-color: #f0f7ff;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .server-edit-page {
    padding: 15px;
  }
  
  .grid-form,
  .metadata-grid {
    grid-template-columns: 1fr;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .action-buttons button {
    width: 100%;
  }
}
</style>