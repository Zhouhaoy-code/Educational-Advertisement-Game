# 极限选边 · Crowd Calculus

两秒内选一道门，用心算、三角函数、导数和极限来保住你的 3D 队伍。通过 12 道门，至少选对 9 次且仍有队员存活即可通关。左右门顺序每局随机，结束后可逐题复盘。

点击红门或蓝门，也可按 A / D 或左右方向键。

## 本地运行

需要 Node.js 22.12+ 和 npm。

```sh
npm ci
npm run dev
```

`npm run build` 将站点输出到 `dist/`。3D 场景需要 WebGL 2，算题与选边不依赖 WebGL。

## GitHub Pages

运行 `npm run build:pages` 后提交并推送 `docs/` 的更新。在仓库的 **Settings → Pages** 中选择 **Deploy from a branch**，分支选 **main**，目录选 **/docs**。
