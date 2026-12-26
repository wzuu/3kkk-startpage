# 三块 · 个人起始页

React 19 + Vite 的桌面浏览器起始页。推荐 Node.js 22.12+，运行 `npm ci` 和 `npm run dev`。使用 `npm run build` 做类型检查并构建，`npm run preview` 本地验证。将 dist 目录放到静态 HTTP 服务即可使用，需通过固定来源访问以保留浏览器数据。

- 单击 Dock 图标打开，右键编辑、移动分组或删除，拖动排序。顶部文字链接也可右键编辑。
- 按 / 搜索，方向键选择，回车打开，Esc 关闭。只有选择网络搜索时才向搜索引擎提交关键词。
- Dock 最右侧的设置按钮可管理分组、导航、开关和 JSON 备份。单击分组名称重命名。
- 右上角切换日夜模式，搜索在底部 Dock，壁纸在设置中更换。链接、偏好保存在 localStorage，最近上传的壁纸保存在 IndexedDB，备份不含壁纸。清理站点数据前请导出。
- 左上角常驻月历和天气。悬停月历切换月份，点击月份回到今天，点击“选择城市”手动选择或主动定位。城市搜索与预报依赖 Open-Meteo，预报缓存 30 分钟。JSON 备份包含所选位置，请勿随意分享。
- 在设置的 Dock 页调整通透程度、模糊、间距与图标大小。按 Esc 取消拖动。
- 在设置的“小组件”页选择方形或矩形、排列方向和间距。可在外观设置中隐藏顶部导航。
- 站内工具默认关闭，在设置的工具页开启后可从「应用」、Dock 或摘要卡片在新标签页打开三块订阅。右键 Dock 图标可新增订阅、打开今日账单或查看提醒。点击日历标记可打开对应日期。
- 起始页可设置为浏览器启动页，未打包为浏览器扩展。

## v0.5 独立应用与小组件

| 入口 | Cloudflare 资源 | 职责 |
| --- | --- | --- |
| [三块](https://3kkk.cn/) | Pages `3kkk-startpage` | 桌面、日历、Dock 和订阅摘要 |
| [三块订阅](https://subs.3kkk.cn/) | Worker `subs-3kkk` 及静态资产 | 独立界面、PWA、账户、D1 和提醒 |
| [小组件服务](https://widgets.3kkk.cn/v1/health) | Worker `3kkk-api` | 只读接口，通过服务绑定 `SUBS` 访问订阅站 |

桌面不加载订阅应用代码。旧地址 `/subs/` 跳转到独立站。不同来源的浏览器存储互相隔离，旧主站账本不会自动迁移。桌面备份不包含账单。游客可独立使用两个站点，跨站联动需要登录订阅站。

### 请求与隐私

1. 起始页在有订阅功能启用时，向账户中心发送带凭据的 `POST https://id.3kkk.cn/api/widget-ticket`。只允许来源 `https://3kkk.cn`。会话 Cookie 保持 HttpOnly、Secure 和单站点作用域。
2. 票据仅在内存中使用，45 秒后过期。每次读取用一张新票据，通过 Authorization 请求头访问 `GET /v1/widgets/summary` 或 `GET /v1/auth/session`。订阅站原子消费票据并再次检查原始会话。网关没有数据库或密码密钥。
3. 摘要只返回已启用模块所需的数据。默认不传价格，名称搜索需手动开启。合计按订阅引擎内置美元汇率估算。提醒使用会话中已同步的提醒策略，缺失时采用默认值。日历标记分别表示待付、已付、逾期和到期。
4. 切回桌面、联网和每五分钟刷新一次，页面隐藏时暂停。退出登录或请求失败后清除当前摘要。账单和票据不写入桌面持久缓存，断网仍可使用已缓存的导航。

### 构建、验证与发布

在同一父目录下检出本项目和 `3kkk-subs`，使用 Node 24。在两个目录分别执行 `npm ci`、`npm test`、`npm run build`。安装 Python Playwright 和 Chromium 后，在起始页目录运行 `python tests/desktop_browser.py`。该测试在本机模拟三个 HTTPS 来源，使用独立的内存数据库，不向生产站写入数据。

按以下顺序发布，保持订阅站原有 D1、密钥、邮件和定时任务绑定。

1. 在起始页目录执行 `npx wrangler deploy -c ../3kkk-subs/wrangler.jsonc`。订阅服务复用现有 challenges 表，无需重建数据库。
2. 运行 `npm run check:api` 和 `npm run deploy:api`。网关源码在 `workers/api/`，独立于 Pages 构建。不要覆盖另有用途的 api 子域。
3. 运行 `npm run deploy:pages`，再执行 `python tests/check-deployment.py` 核对正式域名、静态资源、旧地址跳转与游客授权。
4. 回滚时先回退 Pages，再回退网关与订阅服务。版本间请勿重置 PEPPER 或 VAPID 密钥。

## 素材和依赖

- 液态玻璃组件来自 [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass)，仅引入本项目使用的源码及其依赖，许可见 public/liquid-glass-LICENSE.txt。
- 预设站点标志来自 Iconify 的 SVG Logos 与 Simple Icons，商标归相应权利人所有。通用操作图标来自 Lucide。
- 默认山湖壁纸为程序绘制，随应用本地加载。基础视觉变量沿用三块订阅 v4。

## Dock 图标与窗口尺寸

新增、编辑及打开已有快捷方式时，先使用自定义图片或预设图标，再通过域名和名称匹配本地品牌库，未命中时显示首字母。图标库来自三块订阅的 catalog.json 和四段字体文件，许可见 public/SimpleIcons.md。识别无需访问目标网站。窄窗口可横向滚动 Dock，低高度窗口会并排或滚动显示组件。

运行 `npm run build` 与 `npm run preview` 后使用 `python tests/dock_browser.py` 验证。

### 统一账户与桌面备份

左上角图标和名称在新标签页打开 https://id.3kkk.cn/account ，访客登录后自动返回账户中心。游客修改仅保存在本机。登录后桌面配置按账户缓存，链接、分组、偏好和天气位置自动同步，不含本地壁纸和账本。数据页提供独立的手动备份和恢复，也可主动导入游客配置。多端写入冲突需选择版本。部署前先按 3kkk-subs 的 cloudflare/README.md 升级 D1 和账户 Worker，再发布 Pages。

## 首屏加载

生产构建按窗口尺寸和像素密度选择标准或高清 WebP 壁纸。Dock 先渲染可用的原生控件，液态玻璃随后加载。登录、网络和图形增强不会阻塞本地快捷方式。运行 npm run build 和 python tests/startup.py 检查普通屏、高清屏和离线回退。

## Copy 小组件和共享界面

先在「设置 → 工具」启用站内工具，再在「小组件」启用 Copy 常用语。默认关闭时不加载 Copy。小组件由 copy.3kkk.cn/widget 提供，浏览器只允许该页面嵌入起始页并写入剪贴板。正文不经起始页存储。构建后运行 python tests/copy_widget.py 联调已发布的 Copy，设置 LIVE=1 可验证正式起始页。

共享 React 组件和颜色、焦点、弹窗样式以 packages/ui/core 为源。将三个仓库置于同一父目录后运行 node packages/ui/sync.mjs 更新另两个仓库的 src/shared-ui，使用 --check 检查一致性。各站点可独立构建，无需运行时 CDN。

### 三块资产

启用站内工具后，通过顶部「应用」打开 asset.3kkk.cn，可分别固定到 Dock 或在小组件中打开资产与保修概览。两项默认关闭，概览只展示数量，不展示金额或票据。
