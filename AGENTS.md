# Agent 执行规则

<!-- PROJECT-DOCS:START -->
- 开始项目任务前先读取 `agent.md`。
- 代码、配置、基础设施、验证、部署或发布事实发生有意义变化后，必须使用 `llm-wiki` 同步项目权威文档与 `.llm-wiki`；无文档影响时允许核对后 no-op。
<!-- PROJECT-DOCS:END -->

本项目有一份必须优先阅读的权威状态文档：

`/Users/hinaw/Library/Mobile Documents/com~apple~CloudDocs/obsidian vault/knowledge vault/dev/creeper-website-project-state.md`

在 `/Users/hinaw/website` 中执行任何任务时，必须遵守以下流程：

1. 检查、编辑或运行项目文件之前，先阅读上述权威状态文档。
2. 严格遵循文档中的设计、功能、性能、部署、Git 和验证规则。
3. 编辑前运行 `git status -sb`。本地工作区可能包含与当前任务无关的脏文件；禁止破坏性清理，禁止大范围 stage。
4. 除非用户明确要求，不要删除现有首页组件。
5. 保留 hero/footer 的归藏点阵效果、自动播放和视觉强度。
6. 除非用户明确改变规则，归藏/点阵背景只保留在首页第一个和最后一个模块。
7. Header 和全屏菜单中的文档入口保持为 `/docs`。
8. 保持 docs 页面可滚动，并保留侧边栏行为。
9. 全站采用 Kreeper 第一设计系统：白色页面、中性层级、Apple 蓝交互及系统字体/按钮/悬浮/入场合同；具体数值与媒体例外以 `agent.md` 当前视觉合同为准，不恢复旧暖纸/Clay/IKB 主线。
10. 性能工作优先做不可见的主线程减负，不要以削弱视觉为默认方案。
11. 当前正式生产发布路径是 OCI 网站容器，经 Cloudflare Tunnel 对外提供服务；发布后验证容器、`/healthz`、关键页面和 `oci_website_data`。Cloudflare Worker、D1、R2 仅作为明确记录的恢复材料，除非权威状态文档另行确认切换。
12. 声称完成前，运行权威状态文档中对应的验证命令。
13. 如果项目行为、部署状态、设计规则或已知风险发生变化，必须在同一任务中更新权威状态文档。

<!-- OCI-RETENTION:START -->
## 发布、备份与清理

发布、备份或清理前必须读取`.llm-wiki/guides/operations-retention.md`和agent.md的当前合同。保留当前版及最多三个可用回滚；缺失历史不追补，随发布积累。正式数据/密钥/卷受保护，先dry-run和引用/恢复清单校验再精确清理；不遍历项目根删除、不执行volume prune或down -v。
<!-- OCI-RETENTION:END -->
