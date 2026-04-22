# 即梦 AI 首页设计系统

## 1. 设计原则

1. 以创作工具为核心，不做营销式落地页。首屏优先呈现生成输入框、模式切换、快捷功能和灵感流。
2. 视觉气质为轻量、冷静、科技感。浅色背景占主导，使用高亮青色作为唯一主行动色。
3. 界面层级依赖透明块、细描边、轻阴影和大圆角，不使用重边框或高饱和大面积背景。
4. 内容卡片以图片本身承载视觉吸引力，UI 控件保持低噪声、低对比、可快速扫描。
5. 动效克制，主要用于 hover、折叠、下拉、卡片图片缩放和浮层出现。

## 2. 色板

### 2.1 品牌色

| Token | 浅色值 | 暗色值 | 用途 |
| --- | --- | --- | --- |
| `--brand-main-default` | `#00a1c2` | `#00cae0` | 选中态、链接、光标、品牌文字 |
| `--brand-main-hover` | `#0996b2` | `#0ad4ea` | 品牌色 hover |
| `--brand-main-pressed` | `#00a1c2` | `#00cae0` | 品牌色按下态 |
| `--brand-bright-default` | `#00b8cc` | `#00cae0` | 强强调按钮、会员/商业组件 |

### 2.2 背景色

| Token | 浅色值 | 暗色值 | 用途 |
| --- | --- | --- | --- |
| `--bg-body` | `#f8f9fa` | `#0f0f12` | 页面背景 |
| `--bg-surface` | `#ffffff` | `#15161a` | 卡片、功能入口 |
| `--bg-float` | `#ffffff` | `#22252a` | 弹窗、下拉浮层 |
| `--component-input-bg` | `#ffffffeb` | `#202127b8` | 主生成输入框 |
| `--bg-block-primary-default` | `#0000000d` | `#ccddff14` | 灰底块、骨架、轻按钮 |
| `--bg-block-primary-hover` | `#00000012` | `#ccddff1f` | 灰底 hover |
| `--bg-block-primary-pressed` | `#0000001a` | `#ccddff29` | 灰底 pressed |

### 2.3 文本色

| Token | 浅色值 | 暗色值 | 用途 |
| --- | --- | --- | --- |
| `--text-primary` | `#0f1419` | `#f5fbff` | 标题、主要文本 |
| `--text-secondary` | `#536471` | `#e0f5ff99` | 次级文本、导航文本 |
| `--text-tertiary` | `#72808a` | `#e0f5ff7a` | 辅助说明 |
| `--text-placeholder` | `#536471a3` | `#e0f5ff59` | 输入占位 |
| `--text-disabled` | `#5364715c` | `#e0f5ff33` | 禁用文本 |
| `--onmedia-text-primary` | `#f5fbff` | `#f5fbff` | 图片/视频上的文字 |

### 2.4 描边与遮罩

| Token | 浅色值 | 暗色值 | 用途 |
| --- | --- | --- | --- |
| `--stroke-primary` | `#00000012` | `#ccddff1a` | 强分隔线 |
| `--stroke-secondary` | `#0000000d` | `#ccddff0f` | 卡片、按钮描边 |
| `--stroke-tertiary` | `#00000008` | `#ccddff14` | 浮层细描边 |
| `--bg-mask-30` | `#0000004d` | `#0000004d` | 图片覆盖层、媒体标签 |

### 2.5 状态色

| Token | 值 | 用途 |
| --- | --- | --- |
| `--functional-warning` | `#ffa21e` | 警告、余额提示 |
| `--state-negative` | `#ff3355` | 收藏激活、错误状态 |
| `--commerce-main-default` | `#00cae0` | 会员/商业主色 |

## 3. 字体系统

### 3.1 字体族

```css
--font-family: "CapCut Sans", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", Arial, sans-serif;
--alphanumeric-font-family: Montserrat, var(--font-family);
--display-font-family: "Founder Yashi Black", var(--font-family);
```

### 3.2 字号与行高

| 场景 | 字号 | 行高 | 字重 |
| --- | --- | --- | --- |
| 首页主标题 | `24px` | `32px` 或 `36px` | `600` |
| 功能卡标题 | `14px` | `18px` | `500` |
| 卡片标题 | `14px` | `22px` | `500` |
| 正文/按钮 | `13px`-`14px` | `20px`-`22px` | `400`-`600` |
| 辅助说明 | `12px` | `12px`-`20px` | `400` |
| 数字/计数 | `14px` | `normal` | `500`，使用 `Montserrat` |

### 3.3 排版规则

1. 中文主体使用系统黑体，数字和英文使用 `Montserrat`。
2. 主标题可使用 `Founder Yashi Black` 增加品牌感，但只用于核心标题。
3. 小组件内文字不超过 `14px`，按钮文字优先 `12px`-`13px`。
4. 图片卡片文本必须单行省略，禁止撑开卡片高度。

## 4. 布局规范

### 4.1 页面框架

| 区域 | 规范 |
| --- | --- |
| 侧边导航 | 固定左侧，图标垂直排列，宽度约 `76px`，文字 `12px` |
| 主内容容器 | `max-width: 2028px`，左右内边距 `40px`/`44px` |
| 首页头部 | 居中列布局，`max-width: 1200px`，窄屏降至 `1000px` |
| 首屏顶部留白 | 生成区上方约 `100px` |
| 分区间距 | 生成器与下方内容间距 `40px` |
| Sticky tab | 顶部吸附，`padding: 18px 0`，背景同页面背景 |

### 4.2 栅格与间距

1. 采用 `4px` 基础步进，常用间距为 `8px`、`12px`、`16px`、`24px`、`40px`。
2. 快捷功能横排网格使用 `grid-template-columns: 1.53fr repeat(4, 1fr)`，列间距 `8px`。
3. 灵感流使用瀑布流，卡片间距保持紧凑，图片铺满卡片宽度。
4. 输入区最大宽度默认 `800px`，折叠态 `622px`，大屏可扩至 `924px`。

### 4.3 响应式

1. 屏宽小于 `1279px` 时隐藏快捷功能 banner。
2. 屏宽小于 `626px` 时隐藏非必要卡片元素。
3. 输入框保持最小宽度 `622px`，移动端需要改为全宽并保留 `16px` 页面安全边距。

## 5. 圆角与阴影

### 5.1 圆角

| 场景 | 圆角 |
| --- | --- |
| 主生成输入框 | `24px` |
| 快捷功能卡 | `24px` |
| 图片内容卡 | `16px` |
| 弹窗/大浮层 | `16px` |
| Toast/Message | `12px` |
| 普通按钮 | `8px` |
| 小标签/搜索框 | `8px`-`17px` |
| 圆形图标按钮 | `50%` 或胶囊圆角 |

### 5.2 阴影

```css
--shadow-input-hover: 0 4px 32px rgba(0,0,0,.04), 0 6px 24px rgba(0,0,0,.03);
--shadow-generator-float-block: 0 4px 12px #0000000f, 0 2px 6px #00000005;
--shadow-dropdown-menu: 0 8px 56px 0 var(--shadow-general);
```

阴影只用于 hover 输入框、浮层、Toast 和少量悬浮按钮。普通内容卡默认不投重阴影。

## 6. 组件样式

### 6.1 主生成输入框

```css
.generator {
  width: 100%;
  max-width: 800px;
  min-width: 622px;
  background: var(--component-input-bg);
  border: 1px solid var(--component-input-stroke);
  outline: .5px solid var(--stroke-tertiary);
  border-radius: 24px;
  backdrop-filter: blur(80px);
}
```

1. 内边距为 `14px 16px 16px`。
2. 文本区透明背景、无边框、无 focus 阴影，光标使用 `--brand-main-default`。
3. 占位文字使用 `--text-placeholder`，字号 `16px`。
4. hover 时添加 `--shadow-input-hover`。
5. 提交按钮为右侧圆形图标按钮，禁用态降低透明度或使用 disabled token。

### 6.2 工具栏按钮

```css
.toolbar-button {
  height: 36px;
  padding: 0 14px;
  border: 1px solid var(--stroke-secondary);
  border-radius: 8px;
  background: transparent;
  color: var(--text-primary);
  font-size: 12px;
}
```

| 状态 | 样式 |
| --- | --- |
| default | 透明背景，细描边 |
| hover/focus | `background: var(--bg-block-secondary-hover)` |
| pressed/active | `background: var(--bg-block-secondary-pressed)` |
| disabled | 保留描边，文字使用 `--text-disabled` |

### 6.3 主按钮

```css
.primary-button {
  background: var(--component-primary-button-bg-default);
  color: var(--component-primary-button-text-default);
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  height: 36px;
}
```

| 状态 | 背景 |
| --- | --- |
| hover | `--component-primary-button-bg-hover` |
| pressed | `--component-primary-button-bg-pressed` |
| disabled | `--component-primary-button-bg-disabled` |

### 6.4 功能入口卡

```css
.feature-card {
  height: 76px;
  border-radius: 24px;
  border: 1px solid var(--stroke-secondary);
  background: var(--bg-surface);
  padding: 3px 16px 3px 3px;
}
```

1. 左侧封面宽 `108px`，高度 `100%`。
2. 标题 `14px/18px`、`font-weight: 500`，副标题 `12px/12px`。
3. hover 时显示浅色径向光晕，透明度约 `.12`。
4. hover 时右侧箭头从 `opacity: 0` 变为 `1`。

### 6.5 Tab 与搜索

1. Tab 标题字号 `14px`，选中态使用 `--text-primary` 或品牌色。
2. Tab header sticky，背景必须与 `--bg-body` 一致。
3. 搜索输入高度 `36px`，圆角约 `17px`，背景为浅灰块。
4. 搜索 focus 不显示外部阴影，保持无边框。

### 6.6 灵感流卡片

1. 图片卡片使用瀑布流，卡片圆角 `16px`，内容 `object-fit: cover`。
2. 图片 hover 可 `scale(1.02)`，过渡 `0.2s cubic-bezier(.4,.95,.6,1.1)`。
3. 图片上信息使用底部黑色渐变遮罩：`linear-gradient(0deg, rgba(0,0,0,.4), transparent)`。
4. 媒体标签使用 `rgba(0,0,0,.3)` 背景，圆角 `8px`。
5. 操作按钮 hover 使用 `rgba(0,0,0,.2)`，active 使用 `rgba(0,0,0,.25)`。

### 6.7 侧边导航

1. 图标在上，文字在下，垂直间距紧凑。
2. 普通态文本为 `--text-secondary`，选中态接近 `--text-primary`。
3. 选中/hover 背景使用 `--bg-block-primary-default`，圆角 `8px`。
4. Beta 标签使用品牌青色，字号 `10px`-`12px`。

### 6.8 浮层与 Toast

1. 浮层背景使用 `--bg-float`，圆角 `16px`。
2. Dropdown 阴影使用 `--shadow-dropdown-menu`。
3. Toast 圆角 `12px`，阴影使用 `--shadow-generator-float-block`。
4. Tooltip 背景暗色可使用 `#2c3137`，文字使用 `--text-primary`，内边距 `8px 16px`。

## 7. 交互与动效

| 场景 | 动效 |
| --- | --- |
| hover 背景 | `transition: background-color .16s ease` |
| 主标题/模式切换 | `transition: color .4s cubic-bezier(.4,0,.2,1)` |
| 输入框折叠 | `transition: max-width/height/opacity/transform .3s cubic-bezier(.4,0,.2,1)` |
| 下拉箭头 | `transform: rotate(180deg)`，时长 `.2s` |
| 图片 hover | `transform: scale(1.02)`，时长 `.2s` |
| overlay 显隐 | `opacity .2s linear` |

## 8. 设计禁区

1. 禁止使用大面积紫蓝渐变、玻璃拟态强反光或霓虹外发光。
2. 禁止使用厚重阴影、粗边框、强投影卡片。
3. 禁止把首页做成营销 hero，必须保留工具输入区作为首屏主角。
4. 禁止使用多套主色；品牌强调只使用青色系。
5. 禁止在图片流上叠加大块纯色信息面板，使用渐变遮罩即可。
6. 禁止随意放大圆角，常规卡片不得超过 `24px`。
7. 禁止按钮文字超过一行，功能入口和灵感卡标题必须省略。
8. 禁止在浅色主题中使用纯黑大面积背景；深色只用于媒体遮罩和浮层语义。
