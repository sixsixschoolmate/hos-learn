export const isValidJsVariableName = (name: string) => {
  // 正则表达式检查变量名是否符合 JavaScript 变量命名规则
  const re = /^[a-zA-Z_$][0-9a-zA-Z_$]*$/
  return re.test(name)
}

export const USUAL_RULES = {
  isaVariableString: (
    label?: string,
    options?: {
      extra?: (_1: string) => boolean
      notify?: boolean
    }
  ) => {
    const handle = (s: string) => {
      if (options?.notify) {
        BIOS.$message.error(s)
        return false
      } else {
        return new Error(s)
      }
    }
    return {
      required: true,
      validator(_rule: unknown, value: string) {
        if (!value) return handle(`${label}不能为空`)
        if (!isValidJsVariableName(value)) return handle(`${label}无效`)
        return options?.extra ? options.extra(value) : true
      },
    }
  },
  isaVariableStringV2: (
    label?: string,
    options?: {
      extra?: (_1: string) => boolean
      notify?: boolean
    }
  ) => {
    const handle = (s: string) => {
      if (options?.notify) {
        BIOS.$message.error(s)
      }
      return new Error(s)
    }
    return {
      required: true,
      validator(_rule: unknown, value: string) {
        if (!value) return handle(`${label}不能为空`)
        if (!isValidJsVariableName(value)) return handle(`${label}无效`)
        return options?.extra ? options.extra(value) : true
      },
    }
  },
  notify: (message: string) => {
    BIOS.$message.error(message)
    return new Error(message)
  },
}
