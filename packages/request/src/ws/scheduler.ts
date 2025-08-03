export default class TaskScheduler {
  limit: number
  queue: (() => Promise<any>)[]
  runningCount: number
  paused: boolean

  constructor(limit: number) {
    this.limit = limit // 最大并发任务数
    this.queue = [] // 存储任务队列
    this.runningCount = 0 // 当前正在运行的任务数
    this.paused = false // 调度器是否暂停
  }

  // 添加任务到调度器，并返回一个Promise，Promise的结果是任务执行的结果
  addTask<T>(task: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      const runTask = async () => {
        try {
          this.runningCount++
          const result = await task()
          resolve(result)
        } catch (error) {
          reject(error)
        } finally {
          this.runningCount--
          this.runNext()
        }
      }

      this.queue.push(runTask)
      this.runNext()
    })
  }

  runNext() {
    if (this.paused) return
    while (this.queue.length > 0 && this.runningCount < this.limit) {
      const nextTask = this.queue.shift()!
      nextTask()
    }
  }

  pause() {
    this.paused = true
  }

  resume() {
    if (!this.paused) return
    this.paused = false
    this.runNext()
  }
}
