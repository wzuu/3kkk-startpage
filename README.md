# 3KKK · 个人起始页

React 19 + Vite 的桌面浏览器起始页。推荐 Node.js 22.12+，运行 `npm ci` 和 `npm run dev`。使用 `npm run build` 做类型检查并构建，`npm run preview` 本地验证。将 dist 目录放到静态 HTTP 服务即可使用，需通过固定来源访问以保留浏览器数据。

- 单击 Dock 图标打开，右键编辑、移动分组或删除，拖动排序。顶部文字链接也可右键编辑。
- 按 / 搜索，方向键选择，回车打开，Esc 关闭。只有选择网络搜索时才向搜索引擎提交关键词。
- Dock 最右侧的设置按钮可管理分组、导航、开关和 JSON 备份。单击分组名称重命名。
- 右上角更换壁纸、搜索和切换日夜模式。链接、偏好保存在 localStorage，最近上传的壁纸保存在 IndexedDB，备份不含壁纸。清理站点数据前请导出。
- 左上角展开月历，点击“选择城市”手动选择或主动定位。城市搜索与预报依赖 Open-Meteo，预报缓存 30 分钟。JSON 备份包含所选位置，请勿随意分享。
- 在设置的 Dock 页调整通透程度、模糊、间距与图标大小。按 Esc 取消拖动。
- 这是静态网页。浏览器的启动页可指向部署地址，尚未打包为接管新标签页的扩展。

## 素材和依赖

- 液态玻璃组件来自 [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass)，仅引入本项目使用的源码及其依赖，许可见 public/liquid-glass-LICENSE.txt。
- 预设站点标志来自 Iconify 的 SVG Logos 与 Simple Icons，商标归相应权利人所有。通用操作图标来自 Lucide。
- 默认山湖壁纸为程序绘制，随应用本地加载。基础视觉变量沿用三块订阅 v4。
