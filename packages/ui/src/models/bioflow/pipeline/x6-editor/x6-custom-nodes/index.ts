import { register } from '@antv/x6-vue-shape'
import { default as ModuleNode } from './module.vue'
import { default as StartNode } from './start.vue'
export { reCalcPortRegionSize } from './module'

// 注册节点类型
export const registerCustomNodes = () => {
  register({
    shape: 'module-node',
    width: 250,
    height: 50,
    component: ModuleNode,
    // port默认不可见
    ports: {
      groups: {
        input: {
          position: 'left',
          label: {
            position: 'right',
          },
          attrs: {
            circle: {
              r: 5,
              magnet: true,
              strokeWidth: 1,
              fill: 'transparent',
              stroke: 'transparent',
            },
          },
        },
        output: {
          position: 'right',
          attrs: {
            circle: {
              r: 5,
              magnet: true,
              strokeWidth: 1,
              fill: 'transparent',
              stroke: 'transparent',
            },
          },
        },
        leftCenter: {
          position: { name: 'absolute', args: { x: 0, y: 0.5 } },
          attrs: {
            circle: {
              r: 5,
              magnet: false,
              strokeWidth: 1,
              fill: '#fff',
              stroke: '#85A5FF',
            },
          },
        },
        rightCenter: {
          position: { name: 'absolute', args: { x: '100%', y: 0.5 } },
          attrs: {
            circle: {
              r: 5,
              magnet: false,
              strokeWidth: 1,
              fill: '#fff',
              stroke: '#85A5FF',
            },
          },
        },
      },
    },
  })
  register({
    shape: 'start-node',
    width: 250,
    height: 50,
    component: StartNode,
    // port默认不可见
    ports: {
      groups: {
        input: {
          position: 'left',
          label: {
            position: 'right',
          },
          attrs: {
            circle: {
              r: 0,
              magnet: false,
              strokeWidth: 0,
              fill: 'transparent',
              stroke: 'transparent',
            },
          },
        },
        output: {
          position: 'right',
          attrs: {
            circle: {
              r: 5,
              magnet: true,
              strokeWidth: 1,
              fill: '#fff',
              stroke: '#85A5FF',
            },
          },
        },
      },
    },
  })
}
