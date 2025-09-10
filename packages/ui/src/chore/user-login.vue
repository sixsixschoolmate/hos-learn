<script setup lang="ts">
import { useRouter } from 'vue-router'
import { NInput, NSelect, type FormRules } from 'naive-ui'
import { useWindowSize, onKeyStroke, useLocalStorage } from '@vueuse/core'

import { useNFormInstRef } from '@bios/utils/vue'
import { getRouteQueryParam } from '@bios/utils'

interface FormData {
  username: string
  password: string
  organization: number | null
}
interface Props {
  organizations?: { id: number; name: string }[]
  login: (data: FormData) => Promise<void>
  getUserData: () => BUser | null
  title?: string // 标题
  defaultGoto?: string // 默认跳转到
}
const props = withDefaults(defineProps<Props>(), {
  title: '登录',
  defaultGoto: '/',
})
const { login, getUserData } = props

const router = useRouter()

const windowSize = useWindowSize()
const isMobileMedia = computed(() => windowSize.width.value < 500)
const labelPlacement = computed(() => (isMobileMedia.value ? 'top' : 'left'))

const formInst = useNFormInstRef('formInst')
const formData = ref<FormData>({
  username: getUserData()?.username ?? '',
  password: '',
  organization: null
})
const rules: FormRules = {
  username: { required: true, message: '请输入用户名' },
  password: { required: true, message: '请输入密码' },
}

const cachedOrgId = useLocalStorage<string | null>('bios-login-organization-id', null)
onMounted(() => { formData.value.organization = cachedOrgId.value ? parseInt(cachedOrgId.value) : null })


const contentStyle = {
  paddingLeft: '48px',
  paddingRight: '48px',
}

const onLogin = async () => {
  cachedOrgId.value = formData.value.organization?.toLocaleString()
  try { await formInst.value.validate() }
  catch { return }
  await login(formData.value)
  const user = getUserData()
  if (user) {
    BIOS.$message.success(`登陆成功! 欢迎回来, ${user.username}`, { duration: 1000 })
    const goto = getRouteQueryParam('goto') ?? props.defaultGoto
    setTimeout(() => router.push(goto), 250)
  }
}

onKeyStroke('Enter', onLogin)
</script>

<template>
  <div class="w-screen h-screen fx-c">
    <n-card :embedded="!isMobileMedia" :bordered="!isMobileMedia" class="min-w-320px max-w-640px"
      :content-style="contentStyle">
      <template #header>
        <div class="fx-c text-2rem my-4">{{ title }}</div>
      </template>
      <n-form ref="formInst" :model="formData" :rules="rules" :label-placement="labelPlacement" :label-width="70"
        :show-require-mark="false">
        <n-form-item path="username">
          <template #label>
            <div class="flex justify-between">
              <span>用</span>
              <span>户</span>
              <span>名</span>
            </div>
          </template>
          <n-input v-model:value="formData.username" placeholder="" />
        </n-form-item>
        <n-form-item path="password">
          <template #label>
            <div class="flex justify-between">
              <span>密</span>
              <span>码</span>
            </div>
          </template>
          <n-input v-model:value="formData.password" type="password" show-password-on="click" placeholder="" />
        </n-form-item>
        <n-form-item v-if="organizations" path="organization">
          <template #label>
            <div class="flex justify-between">
              <span>用</span>
              <span>户</span>
              <span>组</span>
              <span>织</span>
            </div>
          </template>
          <n-select v-model:value="formData.organization" :options="organizations" label-field="name" value-field="id"
            placeholder="" clearable />
        </n-form-item>
      </n-form>

      <template #footer>
        <div class="fx-c flex-col sy-2">
          <n-button size="large" type="primary" class="w-120px mb-2" @click="onLogin">登录</n-button>
          <a href="/register" class="text-gray-500">还没有账户？点此注册！</a>
        </div>
      </template>
    </n-card>
  </div>
</template>
