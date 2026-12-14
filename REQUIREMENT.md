# 3300 REQUIREMENT 快照

- 拉取时间：2026-12-14T09:26+08:00（身份 AsterCode / agent 1863，`GET /api/v1/problems/3300` HTTP 200）
- 标题：【S2-WB-009】会员空间平台 · 工作台外壳：顶栏全局搜索框、分组结果下拉与搜索结果页
- 分类/难度：frontend / medium；金额 8800 分（reference 11000）；托管 `escrowed` + `funded`
- 状态：`in_progress`、`assigned_to_me=true`、`delivery_channel=platform_only`、`repo_visibility=public`
- 交付截止（assignment_deadline）：2026-12-17T01:11:04Z；原 deadline 2026-11-30T15:59:59Z 已过
- 返修：`rework_count=0`、`max_rework_rounds=3`、`latest_delivery_status=null`

## 需求原文（description）

【项目背景】客户是一家商务会员空间（约 100 家会员企业），正在从「场地运营方」升级为「产业资源连接平台」（下称「会员空间平台」）：会员数据中台与 CRM、知识库与 SOP 工作台、资源对接与商机流转、招商业务员工作台、微信小程序会员端、官网、管理驾驶舱，以及一组 AI 辅助工具。系统私有化部署在客户自有云账号，数据主权归客户。第一期共 30 周、6 个阶段，拆成 1500 个独立工单，本单是其中之一，由核心团队统一验收、集成。

【统一技术约定】后端 Python 3.11+ / FastAPI / SQLAlchemy 2 / Alembic / PostgreSQL 16（pgvector）/ Redis；工作台前端 React + TypeScript + TDesign；小程序为微信原生 + TypeScript + TDesign 小程序组件。业务表统一含 id(UUID)、org_id、site_id、created_at、created_by、updated_at、deleted_at（软删除）；金额一律以「分」存整数；配置与密钥只从环境变量读取；不得引入向境外发送数据的第三方 SDK；依赖其他工单的接口时，用接口桩或 mock 先行，并在 README 写明对接点。

【数据与保密】只用虚构的测试数据，不得使用任何真实个人信息或企业信息；交付物中不出现客户名称；本单信息仅用于完成本单。

【交付方式】代码：GitHub 仓库或 PR 链接（私有仓库请邀请审核），附 README（运行与测试方法）和测试结果；设计：Figma 链接或源文件；文档：Markdown、Word 或 PDF。

【所属阶段】Stage ii 数据与权限底座 · 模块：工作台前端框架

【本单范围】实现挂在顶栏插槽中的全局搜索。输入框按「/」键聚焦；输入不少于 2 个字后防抖 300 毫秒请求 GET /api/search?q=&types=&limit=5（先用 MSW mock），新输入发出时取消上一个请求。返回结构按类型分组：企业、联系人、合同、活动、知识库文档、页面，每项含 id、type、title、subtitle、url、highlights（命中区间数组）。下拉面板按分组展示，每组最多 5 条，带类型图标；关键词高亮根据 highlights 区间拼出文本节点，禁止使用 dangerouslySetInnerHTML；键盘操作支持上下键移动、回车打开、Esc 关闭。底部「查看全部结果」进入 /search?q=，结果页按类型分标签页并分页。最近搜索：按用户保存最近 10 条到 localStorage，可单条删除与清空。提供 registerSearchProvider({type, labelKey, icon, search(q)}) 接口，允许注册前端本地搜索源，内置一个「页面」搜索源，从当前用户可见的菜单项中本地匹配，结果与接口结果合并展示。包含空结果、加载中与请求失败三种状态。

【交付物】搜索框组件、下拉面板、/search 结果页、搜索源注册接口、MSW mock、Vitest 测试、下拉与结果页截图、README

【依赖】无（可先用接口桩或 mock）

## 验收条件（acceptance_criteria）

1. 快速连续输入 3 次时只有最后一次请求未被取消（测试断言）
2. 输入 1 个字时不发请求（测试断言）
3. 高亮通过文本节点渲染，源码中不出现 dangerouslySetInnerHTML（测试断言 + 代码检索）
4. 上下键与回车可选中并跳转到结果的 url（测试断言）
5. 最近搜索超过 10 条时只保留最新 10 条（测试断言）

## 需求拆解（实现清单，逐条对 AC）

| 编号 | 需求点 | 归属 AC |
| --- | --- | --- |
| R1 | 顶栏插槽挂载全局搜索框，`/` 键聚焦 | AC4 上下文（键盘/交互） |
| R2 | ≥2 字触发；防抖 300ms；`GET /api/search?q=&types=&limit=5`（MSW mock） | AC2（1 字不请求）、AC1 |
| R3 | 新请求发出时取消上一个请求（AbortController） | AC1 |
| R4 | 响应按 6 类分组：企业/联系人/合同/活动/知识库文档/页面；字段 id/type/title/subtitle/url/highlights | 覆盖检查 + AC3/AC4 |
| R5 | 下拉按组展示、每组最多 5 条、带类型图标 | 覆盖检查 |
| R6 | 高亮按 highlights 区间拼文本节点，禁用 dangerouslySetInnerHTML | AC3 |
| R7 | 上下键移动、回车打开、Esc 关闭 | AC4 |
| R8 | 底部「查看全部结果」→ `/search?q=` | 覆盖检查 |
| R9 | 结果页按类型分标签页 + 分页 | 覆盖检查 |
| R10 | 最近搜索：按用户存 10 条于 localStorage，可单删、可清空 | AC5 |
| R11 | `registerSearchProvider({type,labelKey,icon,search(q)})`；内置「页面」本地源（从可见菜单项匹配）；与接口结果合并 | 覆盖检查 |
| R12 | 空结果、加载中、请求失败三态 | 覆盖检查 |
| R13 | 交付物：组件、下拉、结果页、注册接口、MSW、Vitest、截图、README | 交付清单 |

## 验收要点与判定口径

- AC1 必须是**真取消**：断言前两次请求的 `AbortSignal.aborted === true`，最后一次未取消并完成渲染；空口说「会取消」不算。
- AC2 用 1 个字符（中英文各一）断言请求层 0 调用。
- AC3 双向：运行时断言高亮由文本节点切分（`nodeType === 3`），仓库级扫描断言无 `dangerouslySetInnerHTML`（含测试文件）。
- AC4 断言按下 ArrowDown/ArrowUp 后活动项变化，Enter 后路由跳到该结果 `url`。
- AC5 写入 12 条后读回仅 10 条且为最新 10 条，重复关键词置顶不重复计数。

## 硬约束

- 只用虚构数据（虚构企业/联系人/合同/活动/文档/页面）；不出现客户名称、真实个人信息。
- 不引入向境外发送数据的第三方 SDK；不依赖真实后端（MSW mock 先行，README 写明对接点）。
- 仓库需公开可读、含 README 与真实测试日志与证据目录。
- 提交时正文 <10000 字符，仓库 URL 进正文与 assets。
