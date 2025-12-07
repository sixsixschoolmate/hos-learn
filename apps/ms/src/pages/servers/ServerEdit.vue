<template>
  <div class="server-edit-container">
    <!-- 选项卡导航 -->
    <div class="tab-navigation">
      <button 
        v-for="tab in tabs" 
        :key="tab.id"
        :class="['tab-btn', { active: activeTab === tab.id }]"
        @click="activeTab = tab.id"
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- 页面标题和描述 -->
    <div class="page-header">
      <h1 class="page-title">百万生信</h1>
      <p class="page-description">
        此服务仅接受以 Docker 方式运行的分析模块，其他方式请勿使用本服务器。
      </p>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-state">
      正在加载服务器信息...
    </div>

    <!-- 错误状态 -->
    <div v-if="error && !loading" class="error-state">
      <p>加载失败: {{ error }}</p>
      <button @click="retryLoading">重试</button>
    </div>

    <!-- 服务器编辑表单 -->
    <div v-if="serverData && !loading && !error" class="server-edit-form">
      <!-- 基本资料选项卡内容（按你的截图） -->
      <div v-if="activeTab === 'basic'" class="tab-content">
        <div class="form-section">
          <h3 class="section-title">基本资料</h3>
          
          <div class="info-row">
            <span class="info-label">调度器配置</span>
            <span class="info-value">mock-account/mock-partition</span>
          </div>
          
          <div class="info-row">
            <span class="info-label">分析服务器数据卷</span>
            <span class="info-value">暂无数据卷</span>
          </div>
          
          <div class="info-row">
            <span class="info-label">环境文件</span>
            <span class="info-value">未配置</span>
          </div>
          
          <div class="info-row">
            <span class="info-label">更多设置</span>
            <span class="info-value">
              <button class="view-details-btn" @click="activeTab = 'more'">
                查看详情
              </button>
            </span>
          </div>
        </div>
        
        <div class="form-section">
          <h3 class="section-title">分配给组织</h3>
          <div class="form-group">
            <input
              v-model="organization"
              type="text"
              class="form-input"
              placeholder="百人"
            />
          </div>
        </div>
        
        <div class="form-section">
          <h3 class="section-title">服务器维护</h3>
          <div class="checkbox-group">
            <label class="checkbox-label">
              <input
                v-model="enableCustomRegistry"
                type="checkbox"
                class="checkbox-input"
              />
              <span class="checkbox-text">为该分析服务器设置独立的镜像仓库</span>
            </label>
          </div>
          
          <div v-if="enableCustomRegistry" class="form-group">
            <input
              v-model="customRegistryUrl"
              type="text"
              class="form-input"
              placeholder="该服务器使用的镜像仓库地址"
            />
            <p class="input-hint">提示: 例如 https://registry.byoryn.com?tokens=your_token</p>
          </div>
        </div>
      </div>

      <!-- 调度器配置选项卡内容 -->
      <div v-if="activeTab === 'scheduler'" class="tab-content">
        <div class="form-section">
          <h3 class="section-title">调度器配置</h3>
          <div class="form-group">
            <label class="form-label">SLURM 账户</label>
            <input
              v-model="serverData.computing_resource.slurm_account"
              type="text"
              class="form-input"
              placeholder="mock-account"
            />
          </div>
          
          <div class="form-group">
            <label class="form-label">SLURM 分区</label>
            <input
              v-model="serverData.computing_resource.slurm_partition"
              type="text"
              class="form-input"
              placeholder="mock-partition"
            />
          </div>
        </div>
      </div>

      <!-- 分析服务器数据卷选项卡内容 -->
      <div v-if="activeTab === 'volumes'" class="tab-content">
        <div class="form-section">
          <h3 class="section-title">分析服务器数据卷</h3>
          <div class="placeholder-content">
            <p>暂无数据卷</p>
          </div>
        </div>
      </div>

      <!-- 环境文件选项卡内容 -->
      <div v-if="activeTab === 'env'" class="tab-content">
        <div class="form-section">
          <h3 class="section-title">环境文件</h3>
          <div class="placeholder-content">
            <p>未配置</p>
          </div>
        </div>
      </div>

      <!-- 更多设置选项卡内容（按你的截图） -->
      <div v-if="activeTab === 'more'" class="tab-content">
        <div class="form-section">
          <h3 class="section-title">名称 *</h3>
          <div class="form-group">
            <input
              v-model="serverData.name"
              type="text"
              class="form-input"
              placeholder="百人生信"
            />
          </div>
        </div>
        
        <div class="form-section">
          <h3 class="section-title">简要描述</h3>
          <div class="form-group">
            <textarea
              v-model="serverData.description"
              rows="3"
              class="form-textarea"
              placeholder="此服务器仅接受以 Docker 方式运行的分析模块，其他方式请勿使用本服务器。"
            ></textarea>
          </div>
        </div>
      </div>
    </div>

    <!-- 保存按钮 -->
    <div v-if="serverData && !loading && !error" class="save-button-container">
      <button 
        @click="saveServer" 
        :disabled="saving"
        class="save-btn"
      >
        <span v-if="saving">保存中...</span>
        <span v-else>保存</span>
      </button>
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
  schedule?: number;
  scheduler?: number;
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
  uuid?: string;
  build?: string;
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
const serverData = ref<Server | null>(null);
const loading = ref(false);
const saving = ref(false);
const error = ref('');
const activeTab = ref('basic'); // 默认显示"基本资料"
const organization = ref('百人'); // 分配给组织
const enableCustomRegistry = ref(false); // 是否启用独立镜像仓库
const customRegistryUrl = ref(''); // 自定义镜像仓库地址

// 选项卡定义
const tabs = [
  { id: 'basic', label: '基本资料' },
  { id: 'scheduler', label: '调度器配置' },
  { id: 'volumes', label: '分析服务器数据卷' },
  { id: 'env', label: '环境文件' },
  { id: 'more', label: '更多设置' }
];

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
    const response = await axios.get('/api/chart-input-adapters/');
    
    // 处理嵌套的 server 对象
    const apiData = response.data.server;
    
    if (apiData.code === 200) {
      serverData.value = apiData.data;
      
      // 修改服务器名称和描述，以符合要求
      if (serverData.value) {
        serverData.value.name = '百人生信';
        serverData.value.description = '此服务器仅接受以 Docker 方式运行的分析模块，其他方式请勿使用本服务器。';
      }
    } else {
      error.value = apiData.message || '获取服务器信息失败';
    }
  } catch (err: any) {
    console.error('获取服务器数据失败:', err);
    error.value = err.message || '网络请求失败';
  } finally {
    loading.value = false;
  }
};

// 保存服务器更改
const saveServer = async () => {
  if (!serverData.value) return;
  
  saving.value = true;
  
  try {
    const dataToSave = {
      ...serverData.value,
      organization: organization.value,
      enable_custom_registry: enableCustomRegistry.value,
      custom_registry_url: customRegistryUrl.value
    };
    
    const response = await axios.put(`/api/servers/${serverData.value.id}`, {
      server: {
        data: dataToSave
      }
    });
    
    if (response.data.code === 200) {
      alert('保存成功');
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

// 重试加载
const retryLoading = () => {
  error.value = '';
  fetchServerData();
};

// 返回上一页
const goBack = () => {
  router.back();
};

// 组件挂载时获取数据
onMounted(() => {
  fetchServerData();
});

// 监听路由参数变化
watch(
  () => (route.params as any).pk,
  (newPk) => {
    if (newPk && newPk !== getServerId()) {
      fetchServerData();
    }
  }
);
</script>

<style scoped>
.server-edit-container {
  padding: 24px;
  max-width: 800px;
  margin: 0 auto;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
}

/* 选项卡导航 */
.tab-navigation {
  display: flex;
  border-bottom: 1px solid #e8e8e8;
  margin-bottom: 24px;
  overflow-x: auto;
}

.tab-btn {
  padding: 12px 20px;
  background: none;
  border: none;
  border-bottom: 3px solid transparent;
  font-size: 14px;
  color: #595959;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.3s;
}

.tab-btn:hover {
  color: #1890ff;
}

.tab-btn.active {
  color: #1890ff;
  border-bottom-color: #1890ff;
  font-weight: 500;
}

/* 页面标题样式 */
.page-header {
  margin-bottom: 32px;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: #262626;
  margin: 0 0 8px 0;
}

.page-description {
  font-size: 14px;
  color: #595959;
  margin: 0;
  line-height: 1.6;
}

/* 加载状态 */
.loading-state {
  padding: 40px;
  text-align: center;
  font-size: 14px;
  color: #595959;
}

/* 错误状态 */
.error-state {
  padding: 24px;
  text-align: center;
  border: 1px solid #ffccc7;
  border-radius: 6px;
  background-color: #fff2f0;
}

.error-state p {
  color: #ff4d4f;
  margin-bottom: 16px;
  font-size: 14px;
}

.error-state button {
  background: #1890ff;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 8px 16px;
  font-size: 14px;
  cursor: pointer;
}

/* 表单样式 */
.server-edit-form {
  background: white;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  padding: 24px;
  margin-bottom: 24px;
}

.tab-content {
  min-height: 300px;
}

/* 表单区块样式 */
.form-section {
  margin-bottom: 32px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #262626;
  margin: 0 0 16px 0;
  padding-bottom: 8px;
  border-bottom: 1px solid #f0f0f0;
}

/* 信息行样式 */
.info-row {
  display: flex;
  margin-bottom: 16px;
  align-items: center;
}

.info-label {
  font-weight: 600;
  color: #262626;
  min-width: 140px;
  font-size: 14px;
}

.info-value {
  color: #262626;
  font-size: 14px;
}

/* 表单输入样式 */
.form-group {
  margin-bottom: 20px;
}

.form-label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #262626;
}

.form-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.3s;
}

.form-input:focus {
  outline: none;
  border-color: #1890ff;
}

.form-textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.3s;
  resize: vertical;
  min-height: 80px;
}

.form-textarea:focus {
  outline: none;
  border-color: #1890ff;
}

/* 按钮样式 */
.view-details-btn {
  background: transparent;
  color: #1890ff;
  border: 1px solid #1890ff;
  border-radius: 4px;
  padding: 6px 12px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.3s;
}

.view-details-btn:hover {
  background: #e6f7ff;
}

/* 复选框样式 */
.checkbox-group {
  margin-bottom: 20px;
}

.checkbox-label {
  display: flex;
  align-items: center;
  cursor: pointer;
}

.checkbox-input {
  margin-right: 8px;
  width: 16px;
  height: 16px;
  cursor: pointer;
}

.checkbox-text {
  font-size: 14px;
  color: #262626;
}

/* 输入提示 */
.input-hint {
  font-size: 12px;
  color: #8c8c8c;
  margin-top: 6px;
  margin-bottom: 0;
}

/* 占位内容 */
.placeholder-content {
  padding: 40px 0;
  text-align: center;
  color: #8c8c8c;
}

/* 保存按钮容器 */
.save-button-container {
  display: flex;
  justify-content: center;
  margin-top: 32px;
}

.save-btn {
  background: #f0e6ff; /* 淡紫色背景 */
  color: #7c3aed;
  border: none;
  border-radius: 4px;
  padding: 12px 48px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 2px 4px rgba(124, 58, 237, 0.1);
}

.save-btn:hover:not(:disabled) {
  background: #e2d6ff;
  box-shadow: 0 4px 8px rgba(124, 58, 237, 0.2);
}

.save-btn:disabled {
  background: #d9d9d9;
  color: #8c8c8c;
  cursor: not-allowed;
  box-shadow: none;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .server-edit-container {
    padding: 16px;
  }
  
  .server-edit-form {
    padding: 16px;
  }
  
  .tab-btn {
    padding: 10px 12px;
    font-size: 13px;
  }
  
  .info-row {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .info-label {
    margin-bottom: 4px;
    min-width: auto;
  }
  
  .save-btn {
    width: 100%;
    padding: 12px 24px;
  }
}
</style>