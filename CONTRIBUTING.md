# 贡献指南

谢谢你愿意改进 Lightloop UI！

## 本地开发

```bash
npm install
npm run dev        # 演示站 http://localhost:5173
npm test           # 单元测试
npm run e2e        # 端到端测试（首次需 npx playwright install chromium）
npm run typecheck
```

## 提交前请确认

- `npm run typecheck`、`npm test`、`npm run e2e` 全部通过。
- 改了 `src/lib/` 就运行 `npm run build:lib`，并把更新后的 `dist/` 一起提交（CI 会检查 `dist/` 是否最新）。
- 新组件需要：键盘操作、合适的 ARIA 角色、受控 / 非受控两种用法，并在 `tests/` 里补测试。
- 动画请通过 `useStageClock` / `useStageFrame` / `useTween` 驱动，不要自己开 `requestAnimationFrame` 或 `setInterval`，这样暂停、逐帧截图才能生效。
- 视觉改动请附上前后截图；还原类改动最好附上 `tools/compare.mjs` 的误差数字。

## 提交信息

一句话说清做了什么，必要时在正文说明原因，例如：

```
FocalDial: show keyboard / drag changes immediately
```

## 版权

请不要提交第三方的源码、设计稿、视频或其他受版权保护的素材。参考视频只放在本地 `reference/` 目录（已被 git 忽略）。
