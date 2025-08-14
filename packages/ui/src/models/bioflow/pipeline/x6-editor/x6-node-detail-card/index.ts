import { default as DetailStepCard } from './detail.step.vue'
import { default as DetailStartCard } from './detail.start.vue'

export const getDetailCard = (is_start?: boolean) => {
  if (is_start) return DetailStartCard
  else return DetailStepCard
}
