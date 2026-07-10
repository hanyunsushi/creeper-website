# Website / Sub2API 统一认证与文案后台设计

日期：2026-07-10

## 目标

将 Sub2API 作为 Creeper & Co 网站唯一的用户身份来源，同时恢复本站 `/admin` 文案后台。

- Sub2API 账号可直接登录本站。
- 本站注册直接创建 Sub2API 账号，随后把本站填写的用户名写入 Sub2API 用户资料。
- `user` / `admin` 角色以 Sub2API 当前值为准，不在本站复制角色表。
- 只有 Sub2API 当前角色为 `admin` 的用户可以读取或修改本站文案。
- 管理员可修改所有公开页面的主要文案，包括全局导航和页脚。
- 注册字段使用“用户名”；彻底移除“姓名”“品牌 / 公司”，不创建替代字段。

## 非目标

- 不修改 Sub2API 的账号、密码、角色或令牌模型。
- 不直连或写入 Sub2API PostgreSQL。
- 不在本站建立第二套用户表、管理员表或权限配置。
- 文案后台不支持任意 HTML、CSS、脚本、图片或链接编辑。
- 不把后台扩展成通用页面搭建器或可视化设计工具。

## 系统边界

### Sub2API 负责

- 邮箱密码登录与注册。
- 邮件验证码、邀请码、Turnstile 和登录协议等注册/登录策略。
- bcrypt 密码存储。
- JWT access token、旋转 refresh token 与登出撤销。
- 用户名、账号状态和 `user` / `admin` 角色。

### Website 负责

- 浏览器同源认证入口和 BFF 路由。
- 将 Sub2 token 保存为 HttpOnly cookie，禁止浏览器 JavaScript 读取 token。
- 公共页面当前登录状态展示。
- `/admin` 文案编辑界面和本站文案覆盖数据。
- 每次管理员读写前向 Sub2API 核验当前用户及角色。

## 架构

浏览器只访问 Website 的 `/api/auth/*` 和 `/api/admin/*`。Website 服务端通过仅服务端可见的 `SUB2_API_BASE_URL` 调用 Sub2API `/api/v1`。

```text
Browser
  -> Website /api/auth/*
     -> Sub2API /api/v1/auth/* and /api/v1/user
     <- access token + rotating refresh token
  <- HttpOnly SameSite=Lax cookies + token-free user payload

Admin Browser
  -> Website /api/admin/content/*
     -> Sub2API /api/v1/auth/me
     <- live user role
     -> Website mounted JSON content store
```

不需要修改 Sub2API 源码；Website 使用其现有公开和用户接口。

## 认证与会话

### BFF 路由

- `GET /api/auth/settings` -> Sub2 `GET /settings/public`
- `POST /api/auth/send-code` -> Sub2 `POST /auth/send-verify-code`
- `POST /api/auth/login` -> Sub2 `POST /auth/login`
- `POST /api/auth/login/2fa` -> Sub2 `POST /auth/login/2fa`
- `POST /api/auth/register` -> Sub2 `POST /auth/register`，成功后调用 `PUT /user` 写入 `username`
- `GET /api/auth/me` -> Sub2 `GET /auth/me`
- `POST /api/auth/logout` -> Sub2 `POST /auth/logout`

Website 解包 Sub2 `{code, message, reason, metadata, data}` 响应，但不把 access/refresh token 返回给浏览器 JavaScript。

### Cookie

- access 和 refresh token 使用独立的 `HttpOnly`、`SameSite=Lax`、`Path=/` cookie。
- `AUTH_COOKIE_SECURE` 显式控制 `Secure`。当前本机 HTTP Docker 访问使用 `false`；TLS 入口必须设为 `true`。
- “记住我”决定 refresh cookie 是持久 cookie还是浏览器会话 cookie。
- 不记录、不输出、不写入文档任何 token。

### 刷新流程

访问 Sub2 `/auth/me` 收到 `401` 时，Website 使用 refresh token 调用 `/auth/refresh`，接收旋转后的 token 对，更新 cookie 并重试一次。

同一旧 refresh token 的并发刷新在 Website 进程内合并，避免旋转令牌竞争。刷新失败时清除两枚 cookie并返回 `401`。

### 注册流程

1. Website 读取 Sub2 public settings，按当前策略显示邮件验证码、邀请码、登录协议或 Turnstile。
2. 用户提交 `username`、`email`、`password` 以及 Sub2 当前要求的验证字段。
3. Website 调用 Sub2 `/auth/register`。
4. Website 使用新 access token调用 Sub2 `PUT /user`，请求体仅为 `{username}`。
5. Website 保存 token cookie，并返回不含 token 的最新用户资料。

若账号已创建但用户名更新临时失败，不重复注册账号。Website 保留已建立的会话，返回明确的“账号已创建，用户名同步待重试”状态，并提供只重试用户名更新的动作。

## 角色与权限

- 本站不持久化角色。
- `/admin` 入口先检查会话，再调用 Website `/api/auth/me` 获取 Sub2 当前用户。
- 管理员 API 每次请求都实时调用 Sub2 `/auth/me`，并要求 `role === "admin"`。
- 未登录返回 `401`；已登录但非管理员返回 `403`。
- 即使前端守卫失效，文案读写 API 仍必须独立执行角色检查。
- Sub2 管理员降级为普通用户后，下一次本站管理员请求立即失去权限。

## 公共页面登录状态

全局顶栏保持本站当前 Open Design 结构。页面主体继续由统一顶栏生成器接管；账户区域由客户端同源 `/api/auth/me` 增强：

- 未登录：`登陆 / 开始合作`。
- 普通用户：显示 Sub2 `username` 和退出操作。
- 管理员：显示 `username`、本站后台入口、Sub2 后台入口和退出操作。

页面首屏不会接触 token；加载失败时退回未登录导航，不阻塞公开内容。

## 文案模型

### 可编辑范围

- `global`：全局导航、服务下拉、页脚。
- `home`：首页主要标题、说明、服务/方法/案例区主要文案。
- `login`：登录页主要文案和说明。
- `register`：注册页主要文案和说明。
- `contact`：联系页主要文案。
- `pricing`：价格页主要文案。
- `pricing-v1`：旧价格页主要文案。
- `docs`：文档页主要文案。

字段由代码中的显式 registry 定义，每项包含 scope、`data-od-id`、后台标签、默认值来源、最大长度和单行/多行类型。结构节点、脚本节点、样式节点、链接目标和媒体属性不进入 registry。

### 默认值与覆盖值

- 当前导出 HTML 和 canonical topbar/footer 是默认文案来源。
- JSON 只保存覆盖值，不复制全部默认文案。
- 删除某个覆盖值即恢复源码默认值。
- 空字符串是合法覆盖值；“恢复默认”必须使用显式 reset。
- 输出时使用 Cheerio 按 registry 定位元素并写入 text，确保内容被转义，不能注入 HTML。

### 存储

默认路径为 `/app/data/content-overrides.json`，可由 `WEBSITE_CONTENT_PATH` 覆盖。Docker 使用持久 volume 挂载 `/app/data`。

文件结构：

```json
{
  "version": 1,
  "updatedAt": "2026-07-10T00:00:00.000Z",
  "updatedBy": { "id": 1, "username": "admin" },
  "pages": {
    "home": { "hero-title": "新的标题" }
  }
}
```

写入使用同目录临时文件加原子 rename。覆盖现有文件前生成 `content-overrides.previous.json`，保留一个上一版本备份。无文件或文件损坏时公共页面继续使用源码默认值；损坏文件不被静默覆盖，管理员 API 返回可诊断错误。

## 管理员界面

界面沿用本站当前 Claude / Anthropic Open Design 语言，不引入另一套后台主题。

- 保留本站统一顶栏；后台身份与工具栏位于页面主体。
- 页面背景 `#faf9f5`，侧栏/section `#f0eee6`，hover/raised `#e8e6dc`，少量 Oat `#e3dacc`。
- 主文字和主动作使用 Slate `#141413`；Clay 不作为普通保存色；键盘焦点使用 `#2c84db`。
- Serif 仅用于页面标题，Sans 用于操作，Mono 用于日期、状态和数字。
- 桌面为约 260px sticky 左侧页面导航和无框主编辑区；侧栏不创建独立滚动容器。
- 当前导航只使用 Slate 文字、暖纸面和细边界，不使用彩色 pill、圆点或左侧色条。
- 每页独立保存。页头提供预览、保存和当前状态；不提供全局一次性保存。
- 字段使用分隔行：标签、编辑器、源码默认值、恢复默认。字段不嵌套卡片。
- Primary 保存按钮使用 Slate；次级按钮遵循本站 reverse/ring hover。
- 移动端把左侧栏收为页面选择菜单，编辑区保持单列。

## 公共页面渲染

`parseOpenDesignPage` 从正则 HTML 抽取升级为结构化 HTML 处理：

1. 读取导出 HTML。
2. 替换 canonical topbar/footer。
3. 加载当前 content overrides。
4. 仅对 registry 中属于当前页面和 global scope 的 `data-od-id` 写入纯文本。
5. 完成路径重写和脚本/样式抽取。

公开路由使用动态运行时渲染，保存文案后下一次请求即可看到结果，不要求重新构建镜像。

## 错误处理与安全

- Sub2 不可用：登录/注册显示明确的暂时不可用信息；公共页面和默认文案继续可用。
- 错误响应保留必要的 Sub2 message/reason，过滤 token、内部 URL 和堆栈。
- 所有上游请求设置超时；不得无限等待。
- 登录/注册沿用 Sub2 的服务端限流结果。
- 修改类接口只接受同源 JSON，请求体做 schema、长度和未知字段校验。
- 文案值只能进入文本节点；不接受 HTML、CSS、脚本、URL 或 selector。
- 管理员 API 不信任客户端 role，每次实时读取 Sub2 用户。
- Cookie 安全模式通过部署配置显式决定，避免当前 HTTP 环境因强制 Secure 无法登录。

## 测试与验证

### 自动化

- Sub2 响应解包与错误映射。
- 登录/注册 token 不出现在浏览器 JSON 中。
- refresh token 旋转和并发合并。
- 注册后用户名更新及部分失败恢复。
- `user` 被拒绝访问管理员 API，`admin` 可访问。
- 未知文案 key、超长值和错误 scope 被拒绝。
- Cheerio 文本替换会转义 HTML。
- JSON 原子写、上一版本备份、损坏文件保护。

### 项目验证

- `git diff --check`
- 认证/CMS focused tests
- `pnpm exec tsc --noEmit`
- `pnpm verify:color-system`
- `pnpm build`

### 真实运行验证

- 保持 `3100` 关闭。
- 使用真实 Sub2 账号从本站登录，确认 `/api/auth/me` 用户名和角色一致。
- 新建测试账号后确认能在 Sub2 登录，并确认 Sub2 用户资料中的 username 一致。
- 普通用户访问 `/admin` 被拒绝。
- Sub2 管理员可保存文案，刷新公共页面立即生效，reset 恢复源码默认值。
- 桌面和移动端检查登录、注册、后台编辑和导航状态，无溢出或遮挡。
- 构建并部署 Dockerized `website` 到宿主机 `3000`，验证容器 healthy 和关键路由/API。

## 部署与回滚

- Docker Compose 为 Website 增加 Sub2 server URL、cookie security 和 content path 配置。
- Website 使用持久 volume 保存文案 JSON；重建容器不丢内容。
- 正式发布执行项目权威文档规定的 classic builder 流程，保持宿主机 `3000`。
- 回滚代码时保留内容 volume；如新代码无法读取内容文件，可恢复 `content-overrides.previous.json`。
- 同一任务更新 `creeper-website-project-state.md`，记录认证边界、数据路径、部署配置和验证事实。
