import { isNil } from 'lodash'
import { onUnmounted, ref } from 'vue'

export const useDateNow = (interval?: number) => {
  const now = ref(Date.now())
  const timer = setInterval(() => (now.value = Date.now()), interval ?? 1000)
  onUnmounted(() => clearInterval(timer))
  return now
}

/** 将毫秒时间格式化成 '2 天 3 时 4 分 6 秒' 这样的字符串 */
export const formatSpanMilliseconds = (milliseconds: number) => {
  let seconds = Math.floor(milliseconds / 1000)
  let minutes = Math.floor(seconds / 60)
  let hours = Math.floor(minutes / 60)
  let days = Math.floor(hours / 24)
  seconds %= 60
  minutes %= 60
  hours %= 24
  let result = ''
  let showSecs = true
  if (days > 0) {
    result += days + ' 天 '
    showSecs = false
  }
  if (hours > 0) {
    result += hours + ' 时 '
    showSecs = false
  }
  if (minutes > 0) {
    result += minutes + ' 分 '
  }
  if (seconds > 0 && showSecs) {
    result += seconds + '秒'
  }
  return result.trim()
}

export const formatMilliseconds = (milliseconds: number) => {
  return new Date(milliseconds)
    .toLocaleString('zh-CN', {
      timeZone: 'Asia/Shanghai',
      year: '2-digit',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
    .replace(/\//g, '-')
}

export const formatMillisecondsEx = (num: number | null | undefined) => {
  return isNil(num) ? undefined : formatMilliseconds(num)
}

/**
 * 将当前时间戳转换为 yyyyMMdd_HHmmss 格式的字符串
 * 示例：20250822_142930
 */
export const getNowTimestampString = (): string => {
  const now = new Date()
  const pad = (n: number) => n.toString().padStart(2, '0')
  const year = now.getFullYear()
  const month = pad(now.getMonth() + 1)
  const day = pad(now.getDate())
  const hours = pad(now.getHours())
  const minutes = pad(now.getMinutes())
  const seconds = pad(now.getSeconds())
  return `${year}${month}${day}_${hours}${minutes}${seconds}`
}
