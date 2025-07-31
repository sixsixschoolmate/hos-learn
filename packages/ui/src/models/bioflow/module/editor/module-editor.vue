<script setup lang="ts">
import { ref, watch } from 'vue'
import { BrSugguestiveInput } from '../../../../br-components'
import { DataTagSelector } from '../../../data-tag'
import { ModuleParamEditor } from '../param-editor'

const props = defineProps<{
  record: BModule | undefined
  chartOptions: BChart[]
  tagOptions: BDataTag[]
}>()
const record = ref(props.record ?? {} as BModule)
watch(() => record.value.params, vs => console.log(123, vs), { deep: true })

const rules = {
  name: {
    required: true,
    validator(_rule: any, value: string) {
      if (!value) return new Error('模块名称不能为空')
      if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(value)) return new Error('请输入合法的名称')
      return true
    },
  },
  executor: {
    required: true,
    validator: () => {
      if (!record.value.executor) return new Error('请输入或选择主程序')
      return true
    },
  },
  // chartlist: {
  //   validator(_rule: any, value: BModuleChartBinding[]) {
  //     try {
  //       value.forEach(v => {
  //         if (v.chart) {
  //           const chart = props.chartOptions.find(chart => chart.id === v.chart)!
  //           const length = union(v.bindings.map(v => v.chart_filekey)).length
  //           if (length !== chart.filekeys.length) throw new Error(`请为图${chart.name}设置绘图输入源`)
  //         }
  //       })
  //     } catch (e: any) {
  //       return e
  //     }
  //     return true
  //   },
  // },
}
</script>

<template>
  <n-form ref="formRef" :model="record" :rules="rules" label-placement="left" :label-width="130">
    <!-- base -->
    <n-form-item label="模块名称" path="name">
      <BrSugguestiveInput note="模块名称仅由字母、数字、下划线_组成, 且不能以数字开头, 建议格式: MyModuleName">
        <n-input v-model:value="record.name" placeholder="输入模块名称" />
      </BrSugguestiveInput>
    </n-form-item>
    <n-form-item label="简要描述" path="description">
      <n-input type="textarea" v-model:value="record.description" :autosize="{ minRows: 1, maxRows: 1 }"
        placeholder="简单描述一下模块的功能" />
    </n-form-item>
    <n-form-item label="详细文档" path="document">
      <n-input type="textarea" v-model:value="record.document" :autosize="{ minRows: 5, maxRows: 5 }"
        placeholder="在这里详细介绍本模块的功能" />
    </n-form-item>
    <n-form-item label="标签" path="tags">
      <DataTagSelector v-model:value="record.tags" :items="tagOptions" />
    </n-form-item>
    <!-- program -->
    <n-form-item label="主程序" path="executor">
      <n-input v-model:value="record.executor" placeholder="选择或输入主程序" />
    </n-form-item>
    <n-form-item label="参数列表" path="params">
      <ModuleParamEditor v-model:value="record.params" />
    </n-form-item>

  </n-form>
</template>
