import './types/globals.d.ts'
export { default as css } from './css'
export * from './exrefs'
export * from './date'

export const getRouteId = () => {
  // @ts-ignore
  const route = useRoute()
  return parseInt((route.params as any).id as string)
}

export const raise = (message: string) => {
  throw new Error(message)
}

export const raiseWhen = (cond: boolean, message: string) => {
  if (cond) throw new Error(message)
}

export const raiseUnless = (cond: any, message: string) => {
  if (!cond) throw new Error(message)
}
