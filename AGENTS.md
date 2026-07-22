# Agent 执行规则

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
9. 色彩系统必须与暖纸色、编辑墨色、IKB、黄油赭色、灰尘蓝和颜色指导字体栈一致。
10. 性能工作优先做不可见的主线程减负，不要以削弱视觉为默认方案。
11. 正式生产变更必须部署到接管 `www.kreeper.cc/*` 的 Cloudflare Worker，并验证 Static Assets、D1、R2、认证和关键页面；Dockerized `3000` 只作为可选回滚环境，容器缺席时不得删除其数据卷、镜像或外部备份。
12. 声称完成前，运行权威状态文档中对应的验证命令。
13. 如果项目行为、部署状态、设计规则或已知风险发生变化，必须在同一任务中更新权威状态文档。
