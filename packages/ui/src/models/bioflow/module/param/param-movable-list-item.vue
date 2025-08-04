<script setup lang="ts">
import { isEmpty, truncate } from 'lodash'
import { isValidJsVariableName } from '@bios/utils/exjs'
import { BrMovableListItem, BrParamInput, BrTooltip, BrSubmitCard, BrLvObjectListInput } from '@bios/ui-br'

const TRUNCATE_SIZE = 25
const LABEL_WIDTH = 120
const TYPE_OPTIONS = [
  { label: '简单字符串', value: 'str' },
  { label: '数值（小数）', value: 'float' },
  { label: '数值（整数）', value: 'int' },
  { label: '布尔值（注意：形如 "-x true" 的参数值为 "true"，属于简单字符串）', value: 'bool' },
  { label: '值列表（位置参数、仅值重复的可选参数，例如 "a b c" 或者 "-f a b c"）', value: 'mvlist' },
  { label: '标值列表（仅用于参标重复的可选参数，例如 "-f a -f b -f c"）', value: 'mflist' },
  { label: '* 集合（点击右边的按钮设置取值集合）', value: 'choices' },
  { label: '* 命名值列表（支持对参数值字符串命名的列表）', value: 'arglist' },
]

const props = defineProps<{
  index: number;
  value: BModuleParam;
  /** 验证数据前需要展开表格 */
  expandSelf: (name: string) => void
  /** 验证数据后如果没问题需要收起表格 */
  collapseSelf: (name: string) => void
}>()
const emit = defineEmits<{
  (e: "update", _1: number, _2: BModuleParam): void;
  (e: "update:value", _2: BModuleParam): void;
  (e: 'move', _from: number, _to: number): void;
  (e: 'remove', index: number): void;
}>()

const param = ref(cloneDeep(props.value))
const isChoices = computed(() => param.value.type === 'choices')
const isNumber = computed(() => param.value.type === 'int' || param.value.type === 'float')
const numberModal = ref(false)
const choiceModal = ref(false)

watch(param, () => {
  emit("update", props.index, param.value)
  emit('update:value', param.value)
}, { deep: true })

const updateParamType = (type: string) => {
  if (type === 'int' || type === 'float') param.value.default = param.value.props.min ?? undefined
  else if (type === 'bool') param.value.default = false
  else if (type === 'mflist' || type === 'mvlist') param.value.default = []
  else param.value.default = undefined
}

//## 数据验证 ##//
const formRef = ref<any>()
const formRules = computed(() => ({
  name: {
    required: true,
    validator: (_: any, value: string) => {
      if (!value) {
        BIOS.$message.error('参数名称不能为空')
        return false
      }
      if (!isValidJsVariableName(value)) {
        BIOS.$message.error('参数名称必须是合法的变量名')
        return false
      }
    },
  },
  default: {
    required: false,
    validator: (_rule: any, value: any) => {
      if (isNil(value)) return
      // 验证数值类型参数的默认值
      if (isNumber.value) {
        if (!isNil(param.value.props?.min)) {
          if (value < param.value.props.min) {
            BIOS.$message.error(`参数默认值不满足约束 min=${param.value.props.min}`)
            return false
          }
        }
        if (!isNil(param.value.props?.max)) {
          if (value > param.value.props.max) {
            BIOS.$message.error(`参数默认值不满足约束 max=${param.value.props.max}`)
            return false
          }
        }
      }
    },
  }
}))
const formKeyCounter = ref(1)
const formKey = computed(() => `param-${param.value.uuid}-${formKeyCounter.value}`)
const validate = async () => {
  // 只有展开表单才能进行数据验证！
  props.expandSelf(param.value.uuid)
  // 新展开的表单没有 formRef，修改 NForm 的 key 以强制重新渲染表单
  if (!formRef.value) formKeyCounter.value++
  // DOM 渲染完成后再获取 formRef 进行验证
  return new Promise<void>((resolve, reject) => {
    nextTick(() => {
      if (formRef.value) {
        formRef.value.validate().then(() => {
          // 参数表单验证通过时再收起来
          props.collapseSelf(param.value.uuid)
          resolve()
        }).catch(() => {
          reject()
        })
      } else {
        BIOS.$message.error('表单引用未找到，请检查代码')
        reject()
      }
    })
  })
}

defineExpose({ validate })
</script>

<template>
  <BrMovableListItem :index="index" :order-input="true" :move-card="(from, to) => emit('move', from, to)">
    <template #left-toolbox>
      <n-button size="small" text type="warning" @click="() => emit('remove', index)">
        <i-material-symbols-delete-outline-rounded />
      </n-button>
    </template>

    <div class="flex w-full space-x-2">
      <n-collapse-item :name="param.uuid" display-directive="show" class="flex-grow w-full" style="flex-grow: 1">
        <template #header>
          <div ref="collapseHeader" class="w-full bg-gray-1 pl-1 py-1 rounded-4px sx-1 items-center">
            <n-tag v-if="param.name" type="success" :bordered="false" class="w-200px">
              {{ truncate(param.name, { length: TRUNCATE_SIZE }) }}
            </n-tag>
            <n-tag v-else type="error" :bordered="false" class="w-200px">没有参数名称</n-tag>
            <n-tag v-if="param.is_input" type="success" :bordered="false">输入</n-tag>
            <template v-else-if="param.is_output">
              <n-tag :type="isEmpty(param.default) ? 'error' : 'warning'" :bordered="false">输出</n-tag>
            </template>
            <template v-else-if="param.required">
              <n-tag :type="isEmpty(param.default) ? 'error' : 'info'" :bordered="false">必须</n-tag>
            </template>
            <n-tag v-else type="default" :bordered="false">可选</n-tag>
            <n-tag type="default" :bordered="false" class="w-60px">{{ param.type }}</n-tag>
            <n-tag :bordered="false">
              &nbsp;
              {{[param.flag, param.long_flag].filter(s => !isEmpty(s)).join('/')}}
              {{ param.default }}
            </n-tag>
          </div>
        </template>
        <n-form ref="formRef" :key="formKey" :rules="formRules" :model="param" :show-feedback="false"
          label-placement="left" class="fl-y sy-1">

          <n-form-item label="参数名称" :label-width="LABEL_WIDTH" path="name">
            <n-input v-model:value="param.name" placeholder="参数名称, 例如 method, input_vcf_file, num_threads" />
          </n-form-item>

          <n-form-item label="参数类型" :label-width="LABEL_WIDTH">
            <n-select v-model:value="param.type" :options="TYPE_OPTIONS" placeholder="参数类型（可选）。默认为 String 类型"
              @update:value="updateParamType" />
            <template v-if="isNumber">
              <BrTooltip content="为数值参数设置额外数据，例如数值范围等">
                <n-button type="info" class="rounded-r-full" @click="() => (numberModal = !numberModal)">更多约束</n-button>
              </BrTooltip>
              <n-modal v-model:show="numberModal">
                <BrSubmitCard width="800px" @submit="() => (numberModal = false)" @close="() => (numberModal = false)">
                  <n-form label-placement="top" class="flex flex-col justify-center items-center">
                    <n-form-item label="设置最小值">
                      <n-input-number class="min-w-300px" v-model:value="param.props.min" placeholder="请输入" />
                    </n-form-item>
                    <n-form-item label="设置最大值">
                      <n-input-number class="min-w-300px" v-model:value="param.props.max" placeholder="请输入" />
                    </n-form-item>
                    <n-form-item label="设置用于数值输入时快捷按钮增减的步长">
                      <n-input-number class="min-w-300px" v-model:value="param.props.step" placeholder="请输入" />
                    </n-form-item>
                  </n-form>
                </BrSubmitCard>
              </n-modal>
            </template>
            <template v-if="isChoices">
              <BrTooltip content="为枚举参数设置额外数据，例如枚举列表">
                <n-button type="info" class="rounded-r-full" @click="() => (choiceModal = !choiceModal)">更多约束</n-button>
              </BrTooltip>
              <n-modal v-model:show="choiceModal">
                <BrSubmitCard width="50%" @submit="() => (choiceModal = false)" @close="() => (choiceModal = false)">
                  <n-form label-placement="top">
                    <!-- 修改枚举参数的选项数据 -->
                    <n-form-item label="设置枚举列表">
                      <BrLvObjectListInput v-model:tags="param.props.options" />
                    </n-form-item>
                  </n-form>
                </BrSubmitCard>
              </n-modal>
            </template>
          </n-form-item>

          <n-form-item v-if="param.type === 'mvlist'" label="&nbsp;" :label-width="LABEL_WIDTH">
            <div class="w-full fx-l sx-2">
              <span class="w-64px text-gray-4">连接符</span>
              <n-input v-model:value="param.props.jointer" size="small" placeholder="默认为空格" />
            </div>
          </n-form-item>

          <n-form-item v-if="param.type === 'arglist'" label="&nbsp;" :label-width="LABEL_WIDTH">
            <div>
              <div class="sx-4">
                <n-switch v-model:value="param.props.disableName" size="small" />
                <span class="text-gray-4">禁用命名列</span>
              </div>
              <div class="sx-4">
                <n-switch v-model:value="param.props.disableHeader" size="small" />
                <span class="text-gray-4">隐藏列标题</span>
              </div>
            </div>
          </n-form-item>

          <n-form-item :label-width="LABEL_WIDTH">
            <template #label>
              <BrTooltip content="运行该模块时必须要为该参数指定参数值">必须参数</BrTooltip>
            </template>
            <n-switch v-model:value="param.required" />
          </n-form-item>

          <template v-if="!param.is_input && !param.is_output && param.type === 'int'">
            <n-form-item :label-width="LABEL_WIDTH">
              <template #label>多线程参数</template>
              <n-switch v-model:value="param.is_multi_threads" />
            </n-form-item>
          </template>

          <div class="fx-l">
            <n-form-item :label-width="LABEL_WIDTH">
              <template #label>
                <BrTooltip content="该参数接受一个或者多个文件路径作为模块的输入数据">输入参数</BrTooltip>
              </template>
              <n-switch v-model:value="param.is_input" />
            </n-form-item>
            <template v-if="param.is_input">
              <span class="mx-4">|</span>
              <n-form-item>
                <template #label>Multi-Feeds</template>
                <n-switch v-model:value="param.props.isMultiFeeds" />
              </n-form-item>
            </template>
          </div>

          <div class="fx-l">
            <n-form-item :label-width="LABEL_WIDTH">
              <template #label>
                <BrTooltip content="该模块可通过本参数控制输入位置">输出参数</BrTooltip>
              </template>
              <n-switch v-model:value="param.is_output" />
            </n-form-item>
            <template v-if="param.is_output">
              <span class="mx-4">|</span>
              <n-form-item>
                <template #label>
                  <BrTooltip content="该输出参数指向一个目录">输出为目录</BrTooltip>
                </template>
                <n-switch v-model:value="param.is_notfile" />
              </n-form-item>
            </template>
          </div>

          <n-form-item label="参数短标" :label-width="LABEL_WIDTH">
            <n-input v-model:value="param.flag" placeholder="参数短标（可选）, 例如 -i。位置参数不需要提供短标。" />
          </n-form-item>
          <n-form-item label="参数长标" :label-width="LABEL_WIDTH">
            <BrTooltip content="参数长标（可选）, 例如 --input-file, --num-threads。位置参数不需要提供长标。">
              <n-input v-model:value="param.long_flag"
                placeholder="参数长标（可选）, 例如 --input-file, --num-threads。位置参数不需要提供长标。" />
            </BrTooltip>
          </n-form-item>
          <n-form-item label="默认值" path="default" :label-width="LABEL_WIDTH">
            <BrParamInput v-model:value="param.default" :data-type="param.type" :comp-props="param.props"
              placeholder="参数默认值（可选, 当参数为输出参数时必填）" />
          </n-form-item>
          <n-form-item label="描述信息" :label-width="LABEL_WIDTH">
            <n-input type="textarea" v-model:value="param.description" placeholder="参数的描述信息（可选）" />
          </n-form-item>
        </n-form>
      </n-collapse-item>
    </div>

  </BrMovableListItem>
</template>
