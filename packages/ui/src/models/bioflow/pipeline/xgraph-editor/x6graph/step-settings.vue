<script setup lang="ts">
import type { UploadFileInfo } from 'naive-ui'
// import { BrUploadOrInput, BrParamInput } from 'bs-core/components'
import { BrTooltip, BrUploadOrInputFile } from '@bios/ui-br'
// import { BrJsonEditor } from 'bs-core/components/common/json-editor'
// import ResourcesSetting from '@/components/common/ResourcesSetting.vue'

const StepRunningMode = {
  Shell: 1,
  Conda: 2,
  Docker: 3,
} as const

const RUNNING_MODES = [
  { label: '在默认Shell下运行', value: StepRunningMode.Shell },
  { label: '在Conda环境中运行', value: StepRunningMode.Conda },
  { label: '在Docker容器中运行', value: StepRunningMode.Docker },
]

const props = defineProps<{
  step: BPipelineStep
  images: SRecord<LVRecord<number>[]>
  isManualMode: boolean
  feeds?: string[]
  uploadList: SRecord<(string | UploadFileInfo)[]>
  showStepStatus?: boolean
  showResourcesSetting?: boolean
  hideDepSetting?: boolean
}>()
const emit = defineEmits(['update:step', 'redraw', 'update:uploadList'])

const store = inject('x6GraphStore') as X6GraphStore
const moduleOptions = computed(() => store.pipe.moduleOptions)
const moduleQueryDict = computed(() => store.pipe.moduleQueryDict)
const pipeline = computed(() => store.pipe.pipeline)

const feedOptions = computed(() => props.feeds?.map(feed => ({ value: feed, label: feed })) || [])

let oldname = props.step.name
const step = ref(props.step)
const uploadList = ref(props.uploadList)
const deps = ref((() => {
  const deps = {} as SRecord<string[]>
  step.value.dependencies.forEach(dep => {
    if (!deps[dep.inkey.name]) deps[dep.inkey.name] = []
    deps[dep.inkey.name].push(`${dep.prev}/${dep.outkey}`)
  })
  return deps
})())
const params = ref((() => {
  const params = [] as BModuleParam[]
  const selectedModule = moduleQueryDict.value[step.value.module.id]
  params.push(...selectedModule.params.filter(p => !p.is_input))
  step.value.params.forEach(p => {
    if (!isNil(p.value)) params.find(v => v.name === p.name)!.default = p.value
  })
  return params
})())

// const isMultipleThreadsModule = computed(() => moduleQueryDict.value[step.value.module.id].params.some(v => v.is_multi_threads))
const errorFeeds = computed(() => {
  const errorFeeds: string[] = []
  const feeds = props.feeds || []
  for (let i = 0; i < step.value.feeds.length; i++) {
    const feed = step.value.feeds[i]
    const key = feed.param.name
    if (!feed.required || step.value.dependencies.find(v => v.inkey.name === key)) continue
    // 无依赖的必须参数是否提供 feed 值，且 feed 值为 feedOptions 的子集
    const notInFeedOptions =
      !feed.source ||
      (Array.isArray(feed.source) && feed.source.some(s => !feeds.includes(s))) ||
      (typeof feed.source === 'string' && !feeds.includes(feed.source))
    if ((!props.isManualMode && notInFeedOptions) || (props.isManualMode && props.uploadList[`${step.value.name}_${feed.param.name}`].length === 0)) {
      errorFeeds.push(key)
    }
  }
  return errorFeeds
})
const cascaderOptions = computed(() =>
  pipeline.value.steps.filter(v => v.name !== step.value!.name)
    .map(v => ({
      label: v.name,
      value: v.name,
      children: moduleQueryDict.value[v.module.id].outputs.map(output => ({
        label: output.name,
        value: `${v.name}/${output.name}`,
      })),
    }))
)

const updateStep = (redraw = false, resetSteps = false, updateType = false) => {
  emit('update:step', step.value)
  if (redraw) emit('redraw', resetSteps, updateType)
}

const updateName = () => {
  // uploadList 直接存储 step & feed 的 id 可以避免在此处修改
  step.value.feeds.forEach(feed => {
    uploadList.value[`${step.value.name}_${feed.param.name}`] = uploadList.value[`${oldname}_${feed.param.name}`]
    delete uploadList.value[`${oldname}_${feed.param.name}`]
  })
  // 新版依赖项直接保存相关对象的引用，不需要下面这段修改
  pipeline.value.steps.forEach(s => {
    if (s.name === step.value.name) return
    s.dependencies.forEach(v => {
      if (v.prev.name === oldname) v.prev.name = step.value.name
    })
  })
  oldname = step.value.name
  updateStep(true, true)
  emit('update:uploadList', uploadList.value)
}
// 修改步骤关联的模块是个很麻烦的事情，这里直接禁止修改
const updateModule = () => {
  const module = moduleOptions.value.find(v => v.value === step.value!.module.id)!
  step.value.module.name = module.label
  step.value.params = moduleQueryDict.value[step.value.module.id].params.filter(v => !v.is_input).map(v => ({ name: v.name, value: v.default }))
  step.value.feeds = moduleQueryDict.value[step.value.module.id].params
    .filter(v => v.is_input)
    .map(v => ({ param: v, source: v.props?.isMultiFeeds ? [] as string[] : '', required: v.required }))
  step.value.feeds = []
  step.value.dependencies = []
  pipeline.value.steps.forEach(s => {
    if (s.name === step.value!.name) return
    s.dependencies = s.dependencies.filter(dep => dep.prev.name !== step.value!.name)
  })
  updateStep(true, true)
}
const updateDeps = (key: string) => {
  step.value!.dependencies = step.value!.dependencies.filter(dep => dep.inkey.name !== key)
  deps.value[key].forEach(dep => {
    console.error("not implemented yet")
    // const [prev, outkey] = dep.split('/')
    // step.value!.dependencies.push({ prev, outkey, inkey: key })
  })
  updateStep(true, true)
}
const updateParam = (key: string, value: any) => {
  const param = step.value!.params.find(p => p.name === key)
  if (!param) step.value.params.push({ name: key, value })
  else param.value = value
  updateStep()
}

const getCompProps = (d: BModuleParam) => {
  const data: SARecord = d.props ?? {}
  if (d.type === 'choices') {
    data.filterable = true
    data.tag = true
  }
  return data
}
</script>

<template>
  <n-card :content-style="{ paddingRight: 0 }">
    <n-scrollbar class="h-600px">
      <div class="pr-4">
        <n-form label-placement="left">
          <n-tabs default-value="base">
            <n-tab-pane name="base" tab="基本设置">
              <div class="fx-b">
                <n-form-item class="w-350px" label="步骤名称">
                  <n-input v-model:value="step.name" placeholder="请输入步骤名称" @update:value="updateName" />
                </n-form-item>
                <n-form-item class="w-350px" label="关联分析模块">
                  <n-select v-model:value="step.module.id" :options="moduleOptions" filterable disabled
                    @update:value="updateModule" placeholder="请选择绑定模块" />
                </n-form-item>
              </div>
              <n-form-item label="功能描述" :show-feedback="false">
                <n-input v-model:value="step.description" placeholder="简要描述此步骤的功能（可选）"
                  @update:value="() => updateStep()" />
              </n-form-item>
              <n-form-item label="&nbsp;">
                <n-switch v-model:value="step.is_merge" @update:value="() => updateStep(true, false, true)" />
                <span class="ml-4">该步骤用于综合多个样本的单独结果，即输入是多个样本的结果，输出是与样本数量无关的结果</span>
              </n-form-item>
              <!--环境设置-->
              <div>
                <!-- <n-form-item class="mb-2" label="运行方式" :show-feedback="step.running_mode === StepRunningMode.Shell">
                  <BrRadioGroup v-model:value="step.running_mode" :options="RUNNING_MODES"
                    @update:value="() => updateStep()" />
                </n-form-item>
                <n-form-item v-if="step.running_mode === StepRunningMode.Docker" label="选择镜像">
                  <div class="w-full fx-b gap-2">
                    <n-select v-model:value="step.running_docker_biocontainer" :options="images[step.name] ?? []"
                      filterable placeholder="请选择镜像" @update:value="() => updateStep()" />
                    <n-input v-model:value="step.running_docker_custom_image" placeholder="或输入镜像名称"
                      @update:value="() => updateStep()" />
                  </div>
                </n-form-item> -->
              </div>
              <!--依赖设置-->
              <template v-if="!hideDepSetting && step.feeds.length !== 0">
                <div v-if="showStepStatus && errorFeeds.length > 0" class="mb-2">
                  <n-text type="error">
                    该步骤的参数
                    <span class="font-bold">{{ errorFeeds.join(', ') }}</span>
                    缺少输入文件，
                    <span v-if="isManualMode">你需要点击下面各个参数后面的 + 为该参数指定输入文件</span>
                    <span v-else>
                      你需要在
                      <span class="font-bold">用户文件列表</span>
                      中为它们指定输入文件
                    </span>
                  </n-text>
                </div>
                <table class="w-full">
                  <tr>
                    <th class="w-200px">输入参数名称</th>
                    <th class="w-150px">从用户输入文件读取</th>
                    <th>从其他步骤的输出中读取（优先）</th>
                    <BrTooltip content="如果依赖的步骤只提供输出目录，而本步骤依赖于该输出目录下的某个文件时，可使用此选项获取该文件的路径。"
                      :nprops="{ placement: 'left-start' }">
                      <th class="w-100px">修改依赖路径</th>
                    </BrTooltip>
                  </tr>
                  <template v-for="feed in step.feeds" :key="feed.param.name">
                    <tr>
                      <td>
                        {{ feed.param.name }}
                        <span class="text-red">{{ feed.required ? '*' : '' }}</span>
                      </td>
                      <td>
                        <n-select class="flex-1" v-model:value="feed.source" :multiple="Array.isArray(feed.source)"
                          :options="feedOptions" filterable tag clearable
                          :placeholder="`请选择文件组（Feed）${feed.required ? '' : '（可选）'}`"
                          @update:value="() => updateStep(true, true)" />
                      </td>
                      <td>
                        <n-cascader class="flex-1" v-model:value="deps[feed.param.name]" :options="cascaderOptions"
                          :cascade="false" check-strategy="child" multiple clearable
                          @update:value="() => updateDeps(feed.param.name)" placeholder="请选择（可选）" />
                      </td>
                      <td>
                        <!-- <BrJsonEditor v-model:value="step.addinfo.depreplacers[feed.param.name]"
                          @update:value="() => updateStep()" /> -->
                      </td>
                    </tr>
                    <tr v-if="isManualMode">
                      <td></td>
                      <td colspan="3">
                        <BrUploadOrInput v-model:model-value="uploadList[`${step.name}_${feed.param.name}`]" allow-input
                          multiple @update:model-value="() => emit('update:uploadList', uploadList)" />
                      </td>
                    </tr>
                  </template>
                </table>
              </template>
            </n-tab-pane>
            <n-tab-pane v-if="params.length > 0" name="params" tab="参数设置">
              <template v-for="d in params" :key="d.name">
                <n-form-item :label="d.name" :label-width="150">
                  <BrParamInput v-model:value="d.default" :data-type="d.type" :comp-props="getCompProps(d)"
                    @update:value="(v: any) => updateParam(d.name, v)" />
                </n-form-item>
              </template>
            </n-tab-pane>
            <n-tab-pane v-if="showResourcesSetting" name="scheduler" tab="调度器设置">
              <!-- <ResourcesSetting v-model:resources="step.resources"
                :scene="isMultipleThreadsModule ? 'pipeline_multi_threads_step' : 'pipeline_step'"
                @update:resources="() => updateStep()" /> -->
            </n-tab-pane>
          </n-tabs>
        </n-form>
      </div>
    </n-scrollbar>
  </n-card>
</template>
