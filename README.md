# 校园心理自助站（演示版）

## 用来做什么

- 面向同学：非诊断性自我觉察测评 + 即时情绪调节工具 + 求助资源导航
- 面向评委展示：突出“测评—解读—行动建议—求助入口”的闭环与可落地性

## 直接打开（离线）

1. 用浏览器打开 `campus-mind-hub/index.html`
2. 建议用 Chrome/Edge/Safari 最新版

说明：如果浏览器限制本地 `fetch`，请使用“本地预览（推荐）”方式。

## 本地预览（推荐）

在 `campus-mind-hub` 上级目录启动任意静态服务器，例如：

- `python3 -m http.server 5173 --directory campus-mind-hub`

然后访问 `http://localhost:5173/`

## 替换学校信息与资源入口

编辑 `data/config.json`：

- `schoolName`：学校名称
- `contacts`：校内心理中心/辅导员/紧急电话等信息
- `emergencyNotice`：风险提示文案（可按学校要求调整）

## 数据与隐私

- 默认不登录
- 测评与 ABC 记录保存在浏览器 localStorage
- 在“自我测评”页可一键清除本机记录
