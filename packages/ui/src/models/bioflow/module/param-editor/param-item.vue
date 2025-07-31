<script setup lang="ts">
import type { FormItemRule } from 'naive-ui';
import { BrMovableListItem, BrParamInput, BrTooltip, BrSubmitCard, BrLvObjectListInput } from '../../../../br-components'

const props = defineProps<{ index: number; value: BModuleParam }>()
const emit = defineEmits<{
  (e: "update:value", _1: BModuleParam): void;
  (e: 'move', _from: number, _to: number): void;
  (e: 'remove', index: number): void;
}>()

const param = ref(props.value)
const isChoices = computed(() => param.value.type === 'choices')
const isNumber = computed(() => param.value.type === 'int' || param.value.type === 'float')
const numberModal = ref(false)
const choiceModal = ref(false)

const update = () => emit('update:value', { ...param.value })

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

const updateParamType = (type: string) => {
  if (type === 'int' || type === 'float') param.value.default = param.value.props.min ?? undefined
  else if (type === 'bool') param.value.default = false
  else if (type === 'mflist' || type === 'mvlist') param.value.default = []
  else param.value.default = undefined
  update()
}

const defaultValueRule: FormItemRule = {
  required: false,
  validator: (_rule: any, value: any) => {
    if (isNumber.value) {
      if (value >= param.value.props.min && value <= param.value.props.max) return true
      else return new Error('DefaultValue must be between ' + param.value.props.min + ' and ' + param.value.props.max)
    }
  },
}
</script>

<template>
  <BrMovableListItem :index="index" :move-card="(from, to) => emit('move', from, to)">
    <template #left-toolbox>
      <n-button size="small" text type="warning" @click="() => emit('remove', index)">
        <i-material-symbols-delete-outline-rounded />
      </n-button>
    </template>

    <div class="flex w-full space-x-2">
      <n-collapse-item class="flex-grow w-full" style="flex-grow: 1">
        <template #header>
          <div ref="collapseHeader" class="w-full bg-[#eeeeee] pl-2 py-2px">
            {{ !param.name ? '请设置参数名称' : param.name }}
            {{ param.required ? ', 必须参数' : '' }}
            {{ param.is_input ? ', 输入参数' : '' }}
            {{ param.is_output ? ', 输出参数' : '' }}
            {{ param.flag ? `, ${param.flag}` : '' }}
            {{ param.long_flag ? `, ${param.long_flag}` : '' }}
            {{ param.default ? `, 默认值: ${param.default}` : '' }}
          </div>
        </template>
        <n-form :show-feedback="false" label-placement="left" class="fl-y sy-1">
          <n-form-item label="参数名称" :label-width="LABEL_WIDTH">
            <n-input v-model:value="param.name" @update:value="update"
              placeholder="参数名称, 例如 method, input_vcf_file, num_threads" />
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
                      <n-input-number class="min-w-300px" v-model:value="param.props.min" @update:value="update"
                        placeholder="请输入" />
                    </n-form-item>
                    <n-form-item label="设置最大值">
                      <n-input-number class="min-w-300px" v-model:value="param.props.max" @update:value="update"
                        placeholder="请输入" />
                    </n-form-item>
                    <n-form-item label="设置用于数值输入时快捷按钮增减的步长">
                      <n-input-number class="min-w-300px" v-model:value="param.props.step" @update:value="update"
                        placeholder="请输入" />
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
                      <BrLvObjectListInput v-model:tags="param.props.options" @update:value="update" />
                    </n-form-item>
                  </n-form>
                </BrSubmitCard>
              </n-modal>
            </template>
          </n-form-item>

          <n-form-item v-if="param.type === 'mvlist'" label="&nbsp;" :label-width="LABEL_WIDTH">
            <div class="w-full fx-l sx-2">
              <span class="w-64px text-gray-4">连接符</span>
              <n-input v-model:value="param.props.jointer" size="small" placeholder="默认为空格" @update:value="update" />
            </div>
          </n-form-item>

          <n-form-item v-if="param.type === 'arglist'" label="&nbsp;" :label-width="LABEL_WIDTH">
            <div>
              <div class="sx-4">
                <n-switch v-model:value="param.props.disableName" size="small" @update:value="update" />
                <span class="text-gray-4">禁用命名列</span>
              </div>
              <div class="sx-4">
                <n-switch v-model:value="param.props.disableHeader" size="small" @update:value="update" />
                <span class="text-gray-4">隐藏列标题</span>
              </div>
            </div>
          </n-form-item>

          <n-form-item :label-width="LABEL_WIDTH">
            <template #label>
              <BrTooltip content="运行该模块时必须要为该参数指定参数值">必须参数</BrTooltip>
            </template>
            <n-switch v-model:value="param.required" @update:value="update" />
          </n-form-item>
          <template v-if="!param.is_input && !param.is_output && param.type === 'int'">
            <n-form-item :label-width="LABEL_WIDTH">
              <template #label>多线程参数</template>
              <n-switch v-model:value="param.is_multi_threads" @update:value="update" />
            </n-form-item>
          </template>

          <div class="fx-l">
            <n-form-item :label-width="LABEL_WIDTH">
              <template #label>
                <BrTooltip content="该参数接受一个或者多个文件路径作为模块的输入数据">输入参数</BrTooltip>
              </template>
              <n-switch v-model:value="param.is_input" @update:value="update" />
            </n-form-item>
            <template v-if="param.is_input">
              <span class="mx-4">|</span>
              <n-form-item>
                <template #label>Multi-Feeds</template>
                <n-switch v-model:value="param.props.isMultiFeeds" @update:value="update" />
              </n-form-item>
            </template>
          </div>

          <div class="fx-l">
            <n-form-item :label-width="LABEL_WIDTH">
              <template #label>
                <BrTooltip content="该模块可通过本参数控制输入位置">输出参数</BrTooltip>
              </template>
              <n-switch v-model:value="param.is_output" @update:value="update" />
            </n-form-item>
            <template v-if="param.is_output">
              <span class="mx-4">|</span>
              <n-form-item>
                <template #label>
                  <BrTooltip content="该输出参数指向一个目录">输出为目录</BrTooltip>
                </template>
                <n-switch v-model:value="param.is_notfile" @update:value="update" />
              </n-form-item>
            </template>
          </div>

          <n-form-item label="参数短标" :label-width="LABEL_WIDTH">
            <n-input v-model:value="param.flag" @update:value="update" placeholder="参数短标（可选）, 例如 -i。位置参数不需要提供短标。" />
          </n-form-item>
          <n-form-item label="参数长标" :label-width="LABEL_WIDTH">
            <BrTooltip content="参数长标（可选）, 例如 --input-file, --num-threads。位置参数不需要提供长标。">
              <n-input v-model:value="param.long_flag" @update:value="update"
                placeholder="参数长标（可选）, 例如 --input-file, --num-threads。位置参数不需要提供长标。" />
            </BrTooltip>
          </n-form-item>
          <n-form-item label="默认值" :label-width="LABEL_WIDTH" :rule="defaultValueRule">
            <BrParamInput v-model:value="param.default" :data-type="param.type" :comp-props="param.props"
              placeholder="参数默认值（可选, 当参数为输出参数时必填）" @update:value="update" />
          </n-form-item>
          <n-form-item label="描述信息" :label-width="LABEL_WIDTH">
            <n-input type="textarea" v-model:value="param.description" @update:value="update"
              placeholder="参数的描述信息（可选）" />
          </n-form-item>
        </n-form>
      </n-collapse-item>
    </div>

  </BrMovableListItem>
</template>
