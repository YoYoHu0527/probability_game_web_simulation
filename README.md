# 概率游戏网页模拟

用 TypeScript 和 Vite 搭建的概率模拟工作台。首页支持按展示方式、玩法分类和名称筛选游戏，目录筛选、搜索词、收藏和各游戏的模拟参数保存在当前浏览器。点击卡片可打开该游戏的独立页面。

## 本地运行

使用支持 Vite 8 的 Node.js（20.19+ 或 22.12+），执行 `npm ci` 安装依赖，执行 `npm run dev` 启动开发服务。

执行 `npm run build` 完成类型检查并生成 `dist/`。执行 `npm run preview` 预览构建产物。发布时将 `dist/` 部署为静态站点。游戏页使用哈希路由，支持部署在子目录。

## 在哪里修改游戏规则

在 `src/games/` 下按游戏编号找目录。目录名、中文名称和网页加载入口登记在 [registry.ts](src/games/registry.ts)。

| 文件 | 用途 |
| --- | --- |
| `rules.ts` | 运行模拟时调用的开奖和派彩代码 |
| `config.ts` | 试算默认值、命中率、赔率或卷轴表 |
| `simulator.ts` | 该游戏的网页入口、投注选项和可调参数 |
| `description.ts` | 网页「服务端规则」面板的文字、档位与对照表 |

以捕鱼为例，改捕获判定或资金拦截看 [fishing/rules.ts](src/games/fishing/rules.ts)，改基础 RTP 或鱼种表看 [fishing/config.ts](src/games/fishing/config.ts)，调整网页提供的参数看 [fishing/simulator.ts](src/games/fishing/simulator.ts)。将 `fishDefaults.rtp` 从 `0.965` 改为 `0.95`，网页默认基础 RTP 即为 95%。`poolStartBets` 和 `poolBaseBets` 分别控制每档初始水池和基准水位，单位是该档的注数。

服务端原规则的说明保存在 `description.ts`。本地试算可以单独改 `config.ts`；调整试算值时保留原规则供对照。各即时游戏继承 `instant/defaults.ts` 的通用起始资金、人数、种子与批量次数，可在本游戏的 `defaults` 中覆盖。

浏览器已记住的个人参数优先。点击「恢复概率默认值」只重置该游戏的概率设置；点击「恢复全部默认参数」也恢复起始条件和投注选项。即时游戏已有模拟记录时，点击「重新开始」启用新的起始条件。

已接入模拟的游戏有独立的 `rules.ts`。只收录服务端说明的半屏游戏目前只有 `description.ts`。即时开奖游戏共用 `instant/engine.ts` 的多人轮流下注和钱包记账，以及 `instant/simulator.ts` 的参数保存和余额曲线界面。

## 接入游戏

在 `src/games/registry.ts` 添加唯一编号、名称、分类、展示方式、简介、封面样式和规则来源。房间内半屏游戏还需选择即时开奖、回合制推进或特殊玩法。首页统计和独立路由 `#/games/<id>` 自动生成。仅登记资料时，游戏显示为“待接入”。

模拟功能放入 `src/games/<id>/`，通过注册项的 `load` 延迟加载。模块导出 `mount(container, gameId)`。渲染参数控件后、首次计算前调用 `bindGameSettings(container, gameId)`，有稳定 `name` 的数值输入框和下拉选项会按游戏自动保存和恢复。离开页面时调用它返回的解绑函数，并清理模拟任务。模块完成并通过该游戏的规则验证后，再登记加载入口。

```ts
load: () => import('./dragon-tiger/simulator')
```

目录已收录服务端的 29 款概率游戏，与 `chatbar_game/README.md` 的游戏清单对应。首页曲面是概率分布示意图，实际接入数由游戏注册表生成。
