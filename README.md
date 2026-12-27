# 人类上钩了！

[点这里开始垂钓](https://tangyihang-jiayou.github.io/phone-bait/) · 一条金鱼，一部手机，30 秒能钓几个人？

[![游戏封面](cover.jpg)](https://tangyihang-jiayou.github.io/phone-bait/)

按住下钩，左右拖动，松手收线。避开断网河豚，钓够 10 人触发 5 秒热搜。键盘用空格和方向键，P 暂停，M 静音。战报二维码可邀请朋友挑战本局分数，最高分和图鉴保存在当前浏览器。

运行 `npm ci` 后用 `npm run dev` 启动。用 `npm run build` 生成可离线打开的 `dist/index.html`，`npm test` 验证规则，`npm run check` 使用本机 Chrome 验证交互。在开发服务器运行时，用 `node tools/reel.mjs` 录制一局演示，需安装 FFmpeg。

游戏使用 Canvas 2D 和 Web Audio。字体为 [Noto Sans SC](assets/OFL.txt) 子集，二维码由 [qrcode-generator](assets/qr-license.txt) 生成。
