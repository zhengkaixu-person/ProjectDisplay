# 项目档案 / 前端

已实现受邀入口、作品展厅、PC/手机设备预览、代码讲解、项目经历及管理后台。

- 演示邀请码：`OPEN2026`（2 小时）、`SHORT60`（60 秒）。
- 管理员：`admin` / `demo2026`。
- 沿用现有 Pinia 用户 store 与 sessionStorage；不使用 IndexedDB。
- 项目、笔记、邀请与配置均为静态初始数据。后台修改在当前运行期间生效，刷新后恢复；登录也为模拟流程。
- [设计与数据逻辑说明](DESIGN.md) 包含页面路径、演示边界和后续接口接入位置。

请使用 Node 22.18+ 或 24.12+ 运行下方命令。

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
pnpm install
```

### Compile and Hot-Reload for Development

```sh
pnpm dev
```

### Compile and Minify for Production

```sh
pnpm build
```

### Lint with [ESLint](https://eslint.org/)

```sh
pnpm lint
```

## 模板基础能力

已集成 Axios 请求、Pinia userStore、环境配置及校验/图片/文件工具。使用方法见 [请求与工具使用说明](src/request/README.md)。

开发使用 env.dev，构建和预览使用 env.prod；这两份配置仅填写公开的接口地址，不保存密钥。
