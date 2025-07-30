export const raise = (message: string) => {
  throw new Error(message)
}

export const raiseWhen = (cond: boolean, message: string) => {
  if (cond) throw new Error(message)
}

export const raiseUnless = (cond: any, message: string) => {
  if (!cond) throw new Error(message)
}
