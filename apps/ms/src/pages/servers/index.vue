<script setup lang="ts">
import { serverApi } from '@/api'
import { ServerListTable } from '@bios/ui/models'
import { ref, onMounted } from 'vue'

BIOS.navi.list('SERVER')

// 直接使用 ref，不使用 useRequest
const records = ref<any[]>([])
const loading = ref(true)

// const fetchData = async () => {
//   try {
//     loading.value = true
//     console.log('🔄 开始获取数据...')
    
//     // 直接调用 API
//     const response = await fetch('/api/servers')
//     const data = await response.json()      
//     console.log('📥 获取到的数据:', data)//xiugai成了data
    
//     // 直接赋值
//     records.value = Array.isArray(data?.data) ? data.data : []// 试图提取 data.data
//     console.log('✅ 赋值完成，记录数:', records.value.length)
    
//   } catch (error) {
//     console.error('❌ 获取失败:', error)
//     records.value = []
//   } finally {
//     loading.value = false
//   }
// }
const fetchData = async () => {
  try {
    loading.value = true;
    console.log('开始获取数据...');
    
    // 1. 发起请求
    const response = await fetch('/api/servers');
    // 2. 解析响应，命名为 result 以避免混淆
    const result = await response.json();
    
    // ========== 【新增】详细的诊断日志开始 ==========
    console.log('📦 完整的API响应结果 (result):', result);
    console.log('🔍 result.data 的类型是:', typeof result.data);
    console.log('🔍 result.data 的值是:', result.data);
    
    // 关键：检查 data 字段内部是否还有一层嵌套
        // 3. 【核心修复】将API返回的对象格式转换为数组
    let finalData = [];
    if (result && typeof result === 'object') {
      // 使用 Object.values() 提取对象所有属性值，形成数组
      finalData = Object.values(result);
      console.log('🔄 已将对象结构转换为数组，条数:', finalData.length);
    }
    // ========== 诊断日志结束 ==========
    
    
    // 可能性A：result.data 直接就是数组 (标准结构)
    if (Array.isArray(result?.data)) {
      finalData = result.data;
      console.log('✅ 采用标准结构：result.data 是数组');
    } 
    // 可能性B：result.data 是一个对象，其第一个属性值是数组（类似您提供的 data.json 结构）
    else if (result.data && typeof result.data === 'object') {
      const firstKey = Object.keys(result.data)[0];
      if (firstKey && Array.isArray(result.data[firstKey])) {
        finalData = result.data[firstKey];
        console.log(`✅ 采用备用结构：从 result.data['${firstKey}'] 提取`);
      }
    } 
    // 可能性C：整个 result 就是数组（极少见）
    else if (Array.isArray(result)) {
      finalData = result;
      console.log('✅ 采用非常见结构：result 本身是数组');
    }
    
    // 4. 执行赋值
    records.value = finalData;
    // 将数据挂到window上，方便在浏览器控制台直接检查
    (window as any).debugRecords = records;
    
    console.log('✅ 最终赋值 records:', records.value);
    console.log('✅ 赋值完成，记录数:', records.value.length);
    
  } catch (error) {
    console.error('❌ 获取失败:', error);
    records.value = [];
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchData()
})
</script>

<template>
  <ServerListTable :api="serverApi" :records="records" />
</template>