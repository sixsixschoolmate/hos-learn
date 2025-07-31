export const charSet = {
  uppercase: 'ABCDEFGHJKMNPQRSTWXYZ',
  lowercase: 'abcdefhijkmnprstwxyz',
  number: '0123456789',
} as const

type CharSetType = typeof charSet
export type CharSetKey = keyof CharSetType

export interface RandomStringOption {
  chars: CharSetKey[]
}

/** 生成指定长度的随机数，默认包含大写写字母和数字，默认长度为 16 位 */
export function getRandomString(len?: number, options?: RandomStringOption) {
  const chars = options?.chars ?? ['uppercase', 'lowercase', 'number']
  const letters = chars.map(k => charSet[k]).join('')
  let str = ''
  for (let i = 0; i < (len ?? 16); i += 1) {
    str += letters.charAt(Math.floor(Math.random() * letters.length))
  }
  return str
}
