apps 和 packages 都是项目子包，通过 pnpm 的 workspace 实现 monorepo 的多项目管理模式。

```
.
├── apps                    # 最终的 UI 应用，按需引入 packages 下的子包
├── packages                # 按不同功能拆分出的项目子包
├── externs                 # 第三方依赖，目前就 oviz
├── package.json            # monorepo 根项目的依赖，也是所有项目子包的公共依赖
├── pnpm-lock.yaml          # 依赖版本锁文件，仅在项目依赖变更时更新，无需手动修改
├── pnpm-workspace.yaml     # monorepo 配置文件，无需修改
├── uno.config.ts           # unocss 原子样式配置文件，文件中提供的几个 shortcuts 类可用于 flex 水平或者垂直快速对齐
├── README.md
└── .vscode
```

## apps/ms

```
$ tree apps/ms -L 1 -I node_modules -a
apps/ms
├── .env.development            # dev 模式下的默认配置文件
├── .env.development.local      # dev 模式下的配置文件，配置项的优先级高于上面那个文件的配置项
├── .env.mock                   # 自定义名称为 mock 的开发模式，通过 `nr ms dev -m mock` 启动
├── index.html                  # 可以设置网站显示于浏览器标签页上的图标和标题
├── mock                        # 模拟数据和模拟请求列表
├── package.json                # 子项目的依赖管理，项目名称统一以 `@bios/` 开头
├── public                      # 静态资源
├── src                         # 源码
├── tsconfig.app.json           # 配置 ts 服务器
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts              # 配置 vite 开发服务器
└── .vitedata                   # vite 插件自动生成的文件，不需要管
```

### apps/ms/mock 模拟请求

```
$ tree apps/ms/mock -L 2 -I node_modules -a
apps/ms/mock
├── bioauth                     # BA相关的mock，这里只提供了登录所必须的两个mock请求
│   ├── index.ts                # 合并所有【模型】的mock请求
│   └── users
│       └── index.ts
├── bioflow                     # BF相关的mock数据和请求，基本上是完整的
│   ├── chart-components        # 按模型存储mock数据和请求
│   │   ├── data.json           # mock数据
│   │   └── index.ts            # 该模型的mock请求列表
│   ├── chart-input-adapters
│   ├── chart-preloads
│   ├── charts
│   ├── data-tags
│   ├── module-containers
│   ├── modules
│   ├── pipelines
│   ├── servers
│   ├── volumes
│   └── index.ts                # 合并所有【模型】的mock请求
├── helper.ts                   # 创建基本CURL mock请求的辅助工具
└── index.ts                    # 合并所有【应用】的mock请求
```

### apps/ms/public 静态资源

```
$ tree apps/ms/public -L 2 -I node_modules -a
apps/ms/public
├── externs                 # ms依赖的第三方包，不清楚就全部抄过去
│   ├── jspdf-pro
│   ├── oviz.js
│   ├── phylocanvas.gl
│   ├── unocss
│   └── vditor
├── logo.jpg
├── logo.png
└── vite.svg
```

### apps/ms/src 源码

```
apps/ms/src
├── api.ts              # 初始化所有向 ApiServer 发起请求的异步函数，所有异步请求的入口都在这里
├── App.vue             # 项目根组件，完成必要的初始化 (`bios-confd`, `bios-setup`, `useBiosSetup`)
├── assets
├── bios-confd.ts       # 主要是配置默认的面包屑导航栏信息，不用可以清空
├── bios-setup.ts       # 初始化，非常重要。
├── bios-typed.ts
├── components          # 子应用自己的组件，导入方式 `import { HelloWorld } from '@/components/HelloWorld.vue'`
├── layouts             # 页面布局，默认为“顶栏-侧边栏-主体”布局
├── main.ts             # 应用入口，可配置路由守卫，见 index.html
├── menus               # 左侧主菜单栏配置
├── pages               # 文件路由，存放每个页面地址对应的页面组件
├── store               # pinia 数据仓
├── style.css           # 全局样式（一般不用，也可以用来整体调整页面风格）
└── vite-env.d.ts       # 一般用来解决ts不能识别模块的问题（下下策）
```

### apps/ms/src/pages 文件路由

项目地址 https://github.com/posva/unplugin-vue-router

```
apps/ms/src/pages
├── chart-components    # 按资源模型建文件夹
│   ├── create.vue      # 对应页面 /chart-components/create
│   ├── import.vue      # 对应页面 /chart-components/import
│   ├── index.vue       # 对应页面 /chart-components
│   └── [pk].edit.vue   # 对应页面 /chart-components/{pk}/edit
├── index.vue           # 对应页面 /
├── login.vue           # 对应页面 /login
└── summary.vue         # 对应页面 /summary
```

### apps/ms/src/store 数据仓

`store.user.useCurrentUserStore` 非常重要，它会被挂到 `BIOS.pinia.useCurrentUserStore`，很多地方需要用到，`BIOS` 是全局挂载点，更多挂在参考 bios-setup 模块。

## packages

```
packages
├── charts          # 所有跟可视化相关的东西
├── interfaces      # 所有跨包接口
├── request         # 通用请求的初始化方法（也可以在应用内部直接初始化，这里只实现了 BF 的初始化方法）
├── ui              # 适用于 MS 各个资源模型的管理组件，UI应用可按需引用
├── ui-br           # 一些更通用的组件，可按需引用
└── utils           # 一些通用的工具函数
```

### packages/charts 可视化

```
$ tree packages/charts/src -L 2 -I node_modules -a
packages/charts/src
├── chart-browsers                  # 可视化图形的渲染组件
│   ├── chart                       # 统一渲染 Oviz 图形和非 Oviz 图形
│   ├── chart-oviz                  # 渲染 Oviz 图形
│   ├── chart-web                   # 渲染非 Oviz 图形
│   ├── globals.ts
│   ├── index.ts
│   ├── .local
│   └── utils
├── index.ts
└── vue-charts                      # 非 Oviz 图形需要直接在前端实现绘图脚本
    ├── index.ts
    ├── pathogen-target-tree        # 按目录存放不同的非 Oviz 图形的绘图脚本
    └── register.ts                 # 导出一个注册函数将所有非 Oviz 图形注册到系统中
```

### packages/interfaces 模型接口

主要放 BF 数据模型的接口。

```
packages/interfaces/src
├── apiset.ts                       # ApiServer 请求集类型，声明资源请求集的时候能用到
├── globals.ts                      # 一些简单的工具类型，无需导入全局可用
├── index.ts
└── models                          # BF 数据模型接口，无需导入全局可用
    ├── chart-component.ts
    ├── ...
    └── volume.ts
```

### packages/request 异步请求

放通用的、跨包调用的请求，一般都是 BF 相关的，应用自己的请求放在内部就好了。

这里放的只是工厂函数，具体的请求函数需要应用内部调用工厂函数获得。

### packages/ui 数据模型组件

- apps/ms 使用的布局组件
- apps/ms 使用的对数据模型进行增删查改的组件

### packages/ui-br 通用组件

下面是比较常用或者重要的：

```
packages/ui-br/src
├── buttons
├── chore
│   ├── collapse-transition.vue         # 替代 NCollapseTransition 组件，后者折叠时会卸载内容组件
├── code-editor                         # 多语言代码编辑器
├── file-selectors                      # 文件选择和路径输入
│   ├── file-select                     # 集成了文件选择和路径输入的文件选择器，主要用于模块输入
│   ├── file-select-modalable           # 同上，但是弹窗输入
│   ├── file-tree-select                # 从文件树上选择
├── frame-card
├── iconset1.ts                         # MS 使用的图标集合
├── index.ts
├── input
│   ├── param-input                     # 专为模块参数设计的输入组件
├── menu
├── movable-list                        # 可拖动列表（已废弃，不要用这个）
├── text                                # 文本显示
├── text-editor                         # 文本编辑
├── time                                # 显示时间戳或者时间段
└── tooltip                             # 给文本添加提示信息（很常用）
```

### packages/utils 通用工具

```
packages/utils/src
├── css.ts
├── date.ts
├── dom.ts
├── event.ts        # 这是一个自定义的事件收发器
├── exjs.ts         # js 及其数据结构的扩展工具
├── form.ts
├── index.ts
├── random.ts
└── vue.ts          # vue 相关的自定义响应式工具
```

## 技术栈

- vue3 setup script
- typescript
- 组件库 NaiveUI
- CSS 原子类 UnoCSS
- vue-request
- vuecore
- ...
