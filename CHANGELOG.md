# 更新日志 · Changelog

本文件按版本倒序记录每次发布的内容。中文版在前，英文版紧随其后；本次发布没有内容的分区整块省略。

版本号遵循 [SemVer](https://semver.org/lang/zh-CN/)，并与 `package.json` 的 `version` 一致；日期使用 `YYYY-MM-DD`。

## Unreleased Change

#### 安全改进

- 开发者密码改为加盐 scrypt 哈希存储，`game-config.json` 不再保存明文；旧配置里的明文密码会在启动时自动哈希并写回，登录与数据导出/导入接口改用 scrypt 派生后定长比较校验。

### English

#### Security

- The developer password is now stored as a salted scrypt hash instead of plaintext in `game-config.json`. Legacy plaintext passwords are hashed and written back on startup, and login / data export / import endpoints verify passwords via scrypt derivation and a constant-time comparison.

## [1.7.3] - 2026-12-27

#### 问题修复

- 修复 Docker 构建因未复制 `pnpm-workspace.yaml`、与锁文件 overrides 不匹配而失败的问题。

#### 其他变更

- Docker 镜像现在会同时发布到 GHCR 与 Docker Hub。
- 升级 hono 与 socket.io 相关依赖（engine.io、socket.io-parser、ws），修复依赖安全漏洞。

### English

#### Fixed

- Fixed Docker builds failing because `pnpm-workspace.yaml` was not copied, which broke lockfile overrides matching.

#### Other changes

- Docker images are now published to both GHCR and Docker Hub.
- Upgraded hono and socket.io-related dependencies (engine.io, socket.io-parser, ws) to address security vulnerabilities.

## [1.7.2] - 2026-09-23

#### 体验优化

- 缩放操作加入平滑缓动：滚轮与双指捏合缩放连续跟手，缩放时锚点下的棋盘内容保持不动。

#### 其他变更

- 补充页面 SEO 元信息，包括 canonical、Open Graph、Twitter Card、JSON-LD 与关键词。
- 更新 `/llms.txt` 与协议文档中的 AI 绘图接口说明。

### English

#### Improved

- Zooming now eases smoothly: wheel and pinch zoom feel continuous, and the board content under the anchor stays in place while zooming.

#### Other changes

- Added SEO metadata for the page, including canonical, Open Graph, Twitter Card, JSON-LD and keywords.
- Updated the AI drawing API documentation in `/llms.txt` and the protocol docs.

## [1.7.1] - 2026-09-22

#### 新增功能

- 新增键盘快捷键：Esc 逐层收起选区、面板与弹窗，C 居中打开调色盘，I 切换吸管，1–8 切换预设色；在色号框或密码框中输入时不会触发。
- 开发者模式支持导入选区 JSON：起点可选文件自带、当前位置或点击棋盘指定；点选起点时显示半透明预览与绿色虚线框，越界只提示不写入，Esc 可取消。
- 新增 `POST /api/dev/draw` 逐格写入接口，与选区 JSON 共用 `{ x, y, width, height, cells }` 形状；新增 `/llms.txt` 面向 AI 的绘图说明。

#### 体验优化

- 导出选区拆分为「导出为图片」和「导出为 JSON」两个菜单项，每次只下载一个文件。
- 导入选区后保持开发者模式，登录失效时静默重登并重试一次。

#### 问题修复

- 修复导入多色选区时画面被画两遍且错位的问题，本机套用与广播现在使用同一 runs 基准。
- 修复调色板输入三位色号时被自动改写、导致无法继续输入的问题；回车现在会把色号补全为 6 位。
- 修复触屏上点击圆环色块不换色、点击圆心无法打开调色盘的问题。
- 修复导入新配置或棋盘尺寸后，开发者接口仍按旧尺寸校验的问题。

### English

#### Added

- Added keyboard shortcuts: Esc steps back through selection, panel and dialog; C opens the color picker centered; I toggles the eyedropper; 1–8 switch preset colors. Typing in the hex or password field does not trigger them.
- Developer mode can now import selection JSON: the origin can come from the file, the current position, or a click on the board; while choosing the origin a translucent preview and green dashed outline are shown, out-of-bounds areas only report an error, and Esc cancels.
- Added `POST /api/dev/draw` for cell-by-cell writes using the same `{ x, y, width, height, cells }` shape as exported selection JSON, and added `/llms.txt` with drawing instructions for AI.

#### Improved

- Export selection is split into "Export as Image" and "Export as JSON" menu items; each downloads only one file.
- Importing a selection no longer exits developer mode; an expired token is silently re-authenticated and retried once.

#### Fixed

- Fixed multi-color selection imports being painted twice and misaligned; local application and broadcasts now share the same runs baseline.
- Fixed 3-digit hex input being rewritten so further typing was blocked; Enter now completes the value to 6 digits.
- Fixed touch taps on ring swatches not changing the brush and tapping the ring center not opening the color picker.
- Fixed developer APIs validating against stale dimensions after importing a new config or board size.

## [1.7.0] - 2026-09-22

#### 体验优化

- 设置弹窗左下角显示当前版本号，并可跳转到对应版本的发布页面。

#### 问题修复

- 修复 Docker 部署问题：生效配置迁移到 `data/config/game-config.json`，容器只需挂载 `data` 目录。

#### 其他变更

- 仓库内的 `game-config.json` 改为只作首次启动种子的 `game-config.example.json`；README 同步更新 Node.js 与 Docker 部署说明。
- GitHub Release 工作流调整发布标题生成方式。

### English

#### Improved

- The settings dialog now shows the current version in its bottom-left corner, linked to the matching release page.

#### Fixed

- Fixed Docker deployments: the active config moved to `data/config/game-config.json`, so containers only need to mount the `data` directory.

#### Other changes

- Renamed the tracked `game-config.json` to `game-config.example.json`, now only used as the first-run seed; updated the Node.js and Docker deployment docs in the README.
- Adjusted how the GitHub Release workflow generates release titles.

## [1.6.3] - 2026-09-22

#### 问题修复

- 修复在 Docker 中导入存档时，因配置或存档为单文件挂载、无法重命名替换而报错的问题；写入改为原子替换失败时退回原地覆写。

### English

#### Fixed

- Fixed save-import failures in Docker caused by single-file mount points not allowing atomic renames; writes now fall back to in-place writes when atomic replacement is unavailable.

## [1.6.2] - 2026-09-22

#### 新增功能

- 支持 Docker 部署：提供 `Dockerfile`、`docker-compose.yml` 与 GHCR 镜像发布工作流。
- 端口支持通过 `PORT` 环境变量覆盖，缺少配置文件时首次启动会自动生成默认配置。

#### 问题修复

- 修复 Docker 构建失败的问题。

#### 其他变更

- 新增架构、协议、状态格式、前端与开发文档以及 `AGENTS.md`，README 同步更新。
- 新增 GitHub Release 自动创建工作流。

### English

#### Added

- Added Docker deployment support, including a `Dockerfile`, `docker-compose.yml` and a GHCR image publishing workflow.
- The port can now be overridden with the `PORT` environment variable, and a default config file is generated on first start when missing.

#### Fixed

- Fixed Docker build failures.

#### Other changes

- Added architecture, protocol, state-format, frontend and development docs plus `AGENTS.md`, and updated the README.
- Added a GitHub workflow that automatically creates releases.

## [1.6.1] - 2026-09-16

#### 体验优化

- 前端 JS 与 CSS 由服务端启动时使用 esbuild 压缩后下发，减少首屏传输体积。
- 优化首屏加载动画、点阵样式与界面细节。

### English

#### Improved

- Frontend JS and CSS are now minified with esbuild at server startup before being served, reducing initial transfer size.
- Refined the initial loading animation, dot pattern and UI details.

## [1.6.0] - 2026-09-14

#### 新增功能

- 设置弹窗新增数据备份：可将配置与棋盘存档打包为 `.bbx` 文件导出，导入 `.bbx` 可覆盖服务器数据；导出文件不含开发者密码，导入需二次确认、立即生效、支持不同棋盘尺寸重排，失败会自动回滚。
- 新增 `POST /api/dev/export` 与 `POST /api/dev/import` 接口，用于导出与导入数据包。
- 新增首屏加载动画：显示 Logo、旋转点阵与加载状态，无法连接服务器时提示重试。

#### 其他变更

- 新增深色与浅色 Logo 资源；README 补充界面操作、开发者工具与数据备份说明。

### English

#### Added

- Data backup in the settings dialog: export the config and board save as a single `.bbx` file and import it to overwrite server data. Exported configs carry no developer password; imports ask for confirmation, take effect immediately, regrid to a different board size, and roll back on failure.
- Added `POST /api/dev/export` and `POST /api/dev/import` endpoints for exporting and importing data packages.
- Added an initial loading animation with the logo, rotating dots and loading status, plus a retry message when the server is unreachable.

#### Other changes

- Added dark and light logo assets; documented the interface, developer tools and data backup in the README.

## [1.5.5] - 2026-09-13

#### 新增功能

- 桌面版 Edge 首次访问时显示鼠标手势提示卡片，可打开手势设置页或复制设置地址，关闭后不再提示。

#### 体验优化

- 状态同步支持二进制传输、分块下发与基于 epoch/rev 的增量同步，并加入 IndexedDB 本地缓存，大棋盘首屏与断线重连更快。
- 多格改色合并为 `update-squares` 广播，减少网络流量。
- 优化棋盘渲染：离屏缓存、大棋盘 LOD 与更少的无效重绘。

#### 其他变更

- 存档格式升级到 v3（魔数、尺寸、epoch/rev 与 deflate 压缩），仍兼容 v2 与更旧的存档。
- 服务端拆分为配置、持久化、状态与同步等模块，并更新开发文档。

### English

#### Added

- Desktop Edge now shows a mouse-gesture hint card on first visit with buttons to open the gesture settings page or copy its address; dismissing it hides it for good.

#### Improved

- State sync now supports binary payloads, chunked delivery and epoch/rev-based incremental sync, plus an IndexedDB local cache, speeding up first loads and reconnects on large boards.
- Batched multi-cell edits into a single `update-squares` broadcast, reducing network traffic.
- Improved board rendering with an offscreen cache, large-board LOD and fewer unnecessary repaints.

#### Other changes

- Upgraded the save format to v3 (magic, dimensions, epoch/rev and deflate compression) while remaining compatible with v2 and older saves.
- Split the server into config, persistence, state and sync modules, and updated the development docs.

## [1.5.4] - 2026-09-12

#### 新增功能

- 界面新增繁體中文、日本語与한국어，首次访问会按浏览器语言自动选择。

#### 体验优化

- 界面字体更换为本地打包的 FusionPixel 像素字体。

### English

#### Added

- Added Traditional Chinese, Japanese and Korean interface translations; the first visit automatically picks the language from the browser.

#### Improved

- Switched the UI font to the bundled FusionPixel pixel font.

## [1.5.3] - 2026-09-12

#### 新增功能

- 新增设置弹窗：支持切换界面语言（中文 / English，首次访问按浏览器语言选择）并将开发者密码保存在本机浏览器。
- 新增开发者工具：密码登录后用 token 保持会话，支持矩形框选、闭合区域填充、批量改色与重置，以及导出选区为 PNG 与 JSON。
- 新增 `POST /api/dev/paint` 批量改色接口，支持矩形与散落格子两种写入。
- 新增 Toast 轻提示，用于反馈登录失败、锁定与操作结果。

#### 体验优化

- 桌面端左键不再拖动平移，改为只负责涂色；平移由右键长按拖动承担。
- 触屏设备隐藏需要左右键的开发者工具入口，设置入口移入菜单面板。

#### 其他变更

- 新增 `devPassword`、`devSessionHours` 配置项，支持 `DEV_PASSWORD` 环境变量。
- 新增 `README.zh-CN.md`、`AGENT.md` 等文档，仓库改为提供 `game-config.json.example`。
- 状态编码支持 RLE 批量差量，减少开发者批量操作的传输体积。

### English

#### Added

- Added a settings dialog for switching the interface language (Chinese / English, the first visit follows the browser language) and saving the developer password in the browser.
- Added developer tools: password login with a token-backed session, rectangular marquee selection, closed-region fill, batch recolor and reset, and exporting the selection as PNG and JSON.
- Added `POST /api/dev/paint` for batch recoloring by rectangle or by a list of cells.
- Added toast notifications for login failures, lockouts and operation results.

#### Improved

- On desktop the left button no longer pans the view and only paints; panning is handled by holding and dragging the right button.
- On touch devices the developer tools entry (which needs left and right mouse buttons) is hidden, and Settings moves into the menu panel.

#### Other changes

- Added the `devPassword` and `devSessionHours` config fields and `DEV_PASSWORD` environment variable support.
- Added `README.zh-CN.md`, `AGENT.md` and other docs; the repository now ships `game-config.json.example`.
- State encoding now supports RLE batch diffs, reducing transfer size for batch developer operations.

## [1.4.0] - 2026-09-11

#### 新增功能

- 调色盘新增「最近使用的颜色」，保留最近 10 种画笔颜色。
- 新增吸管工具，点击棋盘格子即可吸取其颜色作为画笔，Esc 取消。
- 棋盘尺寸变更后自动按左上角对齐重排存档，并记录 `data/board-size.json` 以便精确还原。

#### 体验优化

- 优化调色盘与画笔圆环的样式、尺寸和工具提示。
- 右键短按打开调色盘、长按或移动平移棋盘；左键轻点涂色、拖动平移。

#### 其他变更

- 前端脚本拆分为多个原生 ES 模块（`main`、`config`、`shared`、`board`、`camera`、`render`、`interactions`、`ring`、`picker`、`connection`），不再依赖单个 `script.js`。

### English

#### Added

- Added "Recent colors" to the color picker, remembering the last 10 brush colors.
- Added an eyedropper: click a board cell to pick its color as the brush; Esc cancels.
- Board size changes now regrid the saved state from the top-left corner and record `data/board-size.json` for accurate restoration.

#### Improved

- Refined the color picker and brush ring styling, sizing and tooltips.
- A short right-click opens the color ring while holding or dragging it pans the board; a left click paints and left dragging pans the view.

#### Other changes

- Split the frontend script into native ES modules (`main`, `config`, `shared`, `board`, `camera`, `render`, `interactions`, `ring`, `picker`, `connection`), replacing the single `script.js`.

## [1.3.0] - 2026-09-11

#### 新增功能

- 支持自定义 24 位 RGB 颜色：调色盘提供饱和度/亮度选择区、色相滑块与十六进制输入，选择结果会被记住。

#### 体验优化

- 棋盘状态改用 RLE 压缩传输，稀疏棋盘体积大幅减小，不适用时自动回退为密集编码。
- 启用 WebSocket 消息压缩，并通过握手能力协商保持旧客户端兼容。

#### 其他变更

- 新增 `src/state.ts` 统一状态编解码，兼容并自动迁移 4bit / 1bit 旧存档。
- 默认棋盘尺寸调整为 200 列 × 100 行。

### English

#### Added

- Support for arbitrary 24-bit RGB colors: the picker provides a saturation/brightness area, a hue slider and hex input, and remembers the choice.

#### Improved

- Board state is now transmitted with RLE compression (automatically falling back to dense encoding when smaller), drastically shrinking sparse-board payloads.
- Enabled WebSocket message compression and capability negotiation so older clients keep receiving the legacy format.

#### Other changes

- Centralized state encoding/decoding in `src/state.ts`; old 4-bit and 1-bit saves are detected and migrated automatically.
- Changed the default board size to 200 columns by 100 rows.

## [1.2.0] - 2026-09-10

#### 新增功能

- 支持多色涂色：左键涂色，右键打开画笔圆环选择预设颜色。
- 棋盘改用 Canvas 绘制，支持滚轮与双指缩放、拖动平移。
- 新增棋盘状态自动保存：每 60 秒及进程退出时写入磁盘，旧版 1bit 存档会自动迁移到 4bit 颜色格式。

#### 体验优化

- 优化格子切换与鼠标悬停动画效果。

#### 其他变更

- 服务端由 Koa 切换为 Hono。
- 界面字体改为本地打包资源，移除 Google 字体依赖。

### English

#### Added

- Multi-color painting: left click paints and right click opens the brush ring to choose a preset color.
- The board is now rendered on a Canvas with wheel and pinch zoom plus drag panning.
- Board state is now saved to disk automatically every 60 seconds and on shutdown; legacy 1-bit saves migrate automatically to the 4-bit color format.

#### Improved

- Smoother cell switch and hover animations.

#### Other changes

- Replaced Koa with Hono on the server.
- Bundled the UI font locally and removed the Google Fonts dependency.

## [1.0.1] - 2025-12-09

#### 新增功能

- 新增在线人数显示。
- 新增移动端适配：横屏旋转提示、加载状态与触屏操作。
- 新增棋盘拖动平移与毛玻璃风格界面。
- 新增「保存为图片」功能与帮助提示弹窗。

#### 体验优化

- 默认棋盘调整为 100 列 × 50 行、单元格 25px，扩大创作区域；优化滚动条、网格间距与页面布局。
- 更换界面字体，新增自定义光标与点击动画。
- 为静态资源添加版本查询参数，避免浏览器缓存旧文件。

#### 其他变更

- 将 CSS 与 JS 拆分到独立文件；补充 README、首页截图与 LICENSE。
- 移除版本库中的 `dist` 构建产物。

### English

#### Added

- Added the online user count.
- Added mobile support: landscape rotation hint, loading state and touch interaction.
- Added drag-to-pan board interaction and a glass-panel interface.
- Added "Save as Image" and a help popup.

#### Improved

- Changed the default board to 100 columns by 50 rows with 25px cells for a larger canvas, and refined scrollbars, grid spacing and layout.
- Updated the UI font and added a custom cursor and click animation.
- Added version query parameters to static assets to avoid stale browser caches.

#### Other changes

- Split CSS and JS into separate files; added the README, homepage screenshot and LICENSE.
- Removed the committed `dist` build output.

## [1.0.0] - 2025-11-20

#### 新增功能

- 初始化 BlockBoard 项目：基于 Koa 与 Socket.IO 的多人实时棋盘，支持逐格黑白翻转并实时同步。
- 新用户加入时下发布局与当前完整棋盘状态。
- 棋盘行列数、格子大小与监听端口通过 `game-config.json` 配置。

### English

#### Added

- Initial BlockBoard release: a multiplayer real-time board built with Koa and Socket.IO that toggles cells between black and white and syncs in real time.
- New users receive the layout and the full current board state on join.
- Board rows and columns, cell size and listen port are configured via `game-config.json`.
