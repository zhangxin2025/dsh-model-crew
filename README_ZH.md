# Model Crew（`dsh-model-crew`）多模型协作插件

面向 **DeepSeek Harness（DSH）** 的多模型编排插件。由一个*规划模型*把目标拆成任务图，
并按各模型的能力把每个任务分派给最合适的*执行模型*；执行器**并行运行、各自走自己的模型路由**，
完成后回报。每个执行器都继承会话的 **skills**，因此整个团队能与主代理使用同一套技能目录。

> 状态：v0.8.0，MIT 许可。适配 DSH `>= 0.2.2-rc.3`，Node `>= 22`。
> v0.2 新增：**插件内添加模型**（API 地址 + API Key + 模型列表）、**指定总指挥模型**自动规划分工、
> **审查阶段**（总指挥或指定审查模型审查结果，按需返修）。
> v0.3 新增：**执行器中途向总指挥求助**（`crew_consult`，限 1–3 轮，默认 2）、Linux/Windows 安装指南与开源脚手架。
> v0.4 新增：**运行历史 + 失败任务重试**、**计划模板**、**路由失败兜底**（执行器路由异常时降级到继承路由而非静默失败）。
> v0.5 新增：**像素风 UI 重构**——运行指挥舱内每个模型有专属像素小机器人，任务进度用动态像素格展示，四个页签整体美化。
> v0.6 新增：**拟人化像素小队**——每个模型都是拥有专属发型、服色、配饰与名字的像素小人；待命/干活/完成/失败/跳过都有不同表情和气泡台词，任务卡、审查、整合、模板与档案都换上拟人形象。
> v0.7 新增：**侧边栏插件的「协作运行」主页模型调用剧场**与更丰富的运行状态——阶段轨 + 每次模型调用一张卡片（总指挥规划、执行器任务、求助问答、审查轮次、最终整合），配像素小人、表情气泡、逐调用像素进度条与实时耗时。
> v0.7.1 修正范围：该界面**只保留在侧边栏插件面板内**，不再注册 `conversation.input.dock`，不会注入普通 DSH 对话页或输入框上方。
> v0.8.0 把运行主页升级为**自上而下的分层协作框架**：第一层总指挥规划 → 第二层执行器小队并行 → 第三层审查把关 → 第四层整合交付；层与层之间有编号轨道、交接箭头，求助记录收进执行器卡片下方，层级关系一眼看清。

![分层协作框架界面](docs/ui-layered-flow.png)

## 功能

- **可编辑的能力登记表。** 每个模型档案记录 `strengths`（擅长）、`avoid`（不应做）、
  `reference`（参考说明）、推荐 `skills`、可选绑定的 `provider`/`model`/`reasoningEffort`，
  以及可选的硬性 `denyTools`。可在 GUI 或用 `crew_profiles` 工具编辑。
- **规划驱动分工。** 向主代理注入规划协议：列出档案与可用模型 → 用 `crew_plan` 建图，
  把每个任务映射到档案/路由并尊重 `avoid` → 展示分工 → `crew_run` → 等待完成通知 →
  用 `crew_status` 收集 → 整合。规划者就是主代理本身（不会被 spawn）。
- **不同路由并行执行。** 编排器通过 DSH 内置子代理运行时
  （`ctx.subagents.startActivation`）以每任务的 `agentOptions` 生成执行器。
  无依赖任务并发至 `maxConcurrency`；有依赖任务等待前置完成。
- **保证可读 skills。** 执行器加入父级当前 preset 修订，继承主代理的工具与技能目录。
  插件绝不限制 `skill` 工具，也不覆盖执行器 preset。
- **原生 GUI 面板。** 侧边栏出现「Model Crew」：*运行*视图（目标、任务图、实时状态、审查/整合结果）
  与*档案*编辑器（绑定模型、编辑 strengths/avoid/reference/skills/denyTools）。
  自 v0.6 起面板采用「拟人像素小队」风格：每个模型按路由哈希对应一位专属像素小人
   （8 套发型/配饰/肤色与 5 色制服，配粉彩头像底色），任务卡用表情与气泡台词展示状态，
   「我的小队」显示能力档案对应的角色（小码、阿审、小研、文文、阿构等），
   并保留像素格进度条、顶部 30 格总体进度甲板与五色模板小人。
- **「协作运行」主页的分层模型调用剧场（v0.8，自 v0.7.1 起仅侧边栏）。**
  打开侧边栏 **Model Crew → 协作运行** 页：在小队名册上方按真实工作顺序纵向排列四层——
  **① 指挥官 · 总指挥规划 → ② 执行层 · 多位执行器并行 → ③ 审查层 · 审查把关 → ④ 整合交付**，
  编号轨道与交接箭头连接各层；第二层内的执行器卡片并排成小队，执行器中途求助用
  `↳ 向总指挥求助` 嵌在对应卡片下方。同时显示实时百分比、总体像素进度格，以及“每次模型调用一张卡”：
  总指挥规划、执行器任务（模型路由 / 像素小人 / 台词气泡 / 24 格像素进度 / 实时耗时 /
  求助次数 / 路由兜底）、求助问答、每轮审查结论与评语、总指挥整合。「展开详情」可看
  任务说明、交付要求、skills、依赖、结果与错误。运行中每 4 秒、空闲每 15 秒刷新，
  页面提供「停止 / 重试失败任务」。代码中不再注册 `conversation.input.dock`，
  不会出现在普通 DSH 对话页的输入框上方。
- **插件内添加模型（v0.2）。** *模型管理*页直接新增提供方路由：填写 API 地址（baseURL）、
  选择协议（api）、录入 API Key（存入宿主凭据库，绝不回显）、发现或手填模型列表并保存。
  写入的是与「设置 → 模型」相同的宿主配置，新增路由立即出现在档案/任务的路由选择器中。
- **指定总指挥（v0.2）。** *指挥与审查*页可绑定一个总指挥模型路由。开启自动规划后，
  总指挥被生成为一个规划执行器，读取能力档案与可用路由，用 `crew_plan` 写出任务图并分工，
  随后编排器并行派发。未指定总指挥时，由当前会话（主代理）自行规划。
- **审查阶段（v0.2）。** 可指定审查者为「总指挥」或另一模型路由。全部执行任务结束后，
  审查者按目标与各任务产出给出 `pass / needs_revision / reject` 结论：
  `needs_revision` 在限定轮数内自动返修并重审；`reject` 升级为需人工处理；`pass` 通过。
  可选让总指挥在通过后做最终整合。审查结论与整合结果显示在运行视图。
- **执行器中途求助（v0.3）。** 执行器遇到难题时可调用 `crew_consult` 把问题反馈给总指挥模型，
  获得指引后继续；每个任务求助次数受 `maxConsults`（默认 2，最多 3）限制。求助轮次与总指挥指引
  记录在任务上并显示在运行视图；指挥不可用时按失败返还次数，不阻塞任务。
- **运行历史与重试（v0.4）。** 每次完成或停止的运行都会记录状态、目标、摘要与审查结论
  （上限 `runHistoryLimit`，默认 10）。`crew_run retryFailed`（或运行视图按钮）只重跑上一次运行中
  失败/跳过的任务——新 `runId` 经 `retriedFrom` 关联——已完成任务原样保留。
- **计划模板（v0.4）。** `crew_plan op=templates` 列出五个现成任务图（代码审查、研究报告、
  文档写作、缺陷修复、决策备忘录），已接好默认能力档案；`op=apply`（或运行视图快捷入口）一键套用。
- **路由失败兜底（v0.4）。** 执行器的指定路由解析或生成失败时（`fallbackOnError`，默认开启），
  任务恰好一次回退到继承的规划者路由并标记 `routeFallback`，而不是静默失败。

## 工作流程图

![Model Crew 工作流程图](docs/workflow.png)

Mermaid 源码与逐阶段说明见 [docs/workflow.md](docs/workflow.md)。

## 与通用 agent team 的区别

DSH 已内置子代理与 agent-team 任务板。Model Crew **不**重复实现 spawn、信箱或调度原语，
而是补上让*异构模型*真正可用的那一层：对每个模型擅长什么（以及不能做什么）的持久、可编辑描述，
一套据此分工的规划协议，以及「每个执行器都能读 skills」的保证。它复用宿主子代理服务，而非复制。

架构上参考了
[`@nanmicoder/dsh-agent-teams`](https://github.com/NanmiCoder/dsh-agent-teams)（MIT）。
Model Crew 是独立实现，并非 fork。

## 安装

完整的 **Windows / Linux** 安装步骤见 [INSTALL.md](INSTALL.md)（图形界面 / CLI / 从源码三种方式）。

通过插件管理器安装工作区 bundle（不要手改 profile）：

```
plugin_manager install_bundle  D:\path\to\model-crew
```

或在 DSH GUI「插件 → 添加插件」中添加该 bundle 目录；也可输入 `github:zhangxin2025/dsh-model-crew`
  或 npm 包名 `dsh-model-crew@0.8.0`。安装后，八个 `crew_*` 工具、规划提示段、
  Web 路由与侧边栏面板一并激活。替换已安装包需重启以加载新 JS；新增 bundle 可经 HMR 激活。

## 使用

### GUI

1. 打开侧边栏 **Model Crew** 面板。
2. 在**模型管理**里添加提供方路由（API 地址 + 协议 + API Key + 模型列表），或在「设置 → 模型」配置。
3. 在**档案**里为每个角色绑定真实 `provider` + `model`（留空则继承规划者路由）；
   编辑 strengths / avoid / reference / skills / denyTools 来描述各模型。
4. 在**指挥与审查**里指定总指挥与审查者路由、开启审查与返修轮数（可选）。
5. 让主代理为某个目标做规划，或点「自动规划并运行」让总指挥建图分工；审阅分工后运行。
6. 观察**运行**视图：任务 `pending → running → done/failed/skipped`，各自显示路由、依赖与结果；
   审查阶段显示结论与返修轮次，通过后显示整合结果。可随时停止。

### 工具

| 工具 | 用途 |
| --- | --- |
| `crew_profiles` | `list`/`get`/`set`/`remove` 档案；`models` 列出可用路由 |
| `crew_plan` | `set` 目标 + 任务图；`get`/`clear` 暂存计划；`templates` 列出模板；`apply` 一键套用 |
| `crew_run` | 启动暂存计划（生成执行器）；`autoPlan:true`+`goal` 让总指挥先自动规划；`retryFailed:true` 重跑上次失败/跳过的任务 |
| `crew_status` | 读取实时运行、各任务状态、审查结论与整合结果 |
| `crew_stop` | 中止在途执行器，未完成任务标记 skipped |
| `crew_config` | `get`/`set` 总指挥、审查者路由与审查设置（enabled/maxRounds/integrate） |
| `crew_models` | `list`/`discover`/`add`/`remove` 宿主模型路由（插件内添加模型） |
| `crew_consult` | 执行器中途向总指挥求助（`question`+可选`context`），受 `maxConsults` 限制 |

任务结构：`{ id, title, instructions, deliverable, profile?, provider?, model?,
reasoningEffort?, dependsOn?, skills? }`。路由解析顺序为
**任务路由 → 档案路由 → 继承规划者**。依赖必须存在、无环，且仅当全部依赖 `done` 时任务才启动。

## 配置

| 键 | 默认 | 含义 |
| --- | --- | --- |
| `stateDir` | `.model-crew` | 每工作区状态目录（profiles/plan/run） |
| `executorProvider` | `spawn` | 执行器使用的子代理 provider |
| `maxConcurrency` | `3` | 同时运行的执行器上限 |
| `maxConsults` | `2` | 每个执行器任务可向总指挥求助的次数上限（1–3） |
| `fallbackOnError` | `true` | 执行器路由失败时回退到规划者路由一次 |
| `runHistoryLimit` | `10` | 保留的运行历史条数上限（≤ 100） |
| `promptSectionOrder` | `118` | 注入的规划提示段顺序 |

状态文件位于 `<workspace>/<stateDir>/`：`profiles.json`、`plan.json`、`run.json`、`crew.json`、`history.json`。
首次使用播种五个起始角色（coder、reviewer、researcher、writer、architect）；
状态损坏时 fail-closed，而非静默重置。

`crew.json` 保存指挥与审查配置：
`{ commander: {provider,model,reasoningEffort?}|null, reviewer: 'commander'|{provider,model}|null,
review: { enabled:boolean, maxRounds:1..3, integrate:boolean } }`。审查默认关闭，保持向后兼容。

## 总指挥与审查（v0.2）

- **总指挥（commander）**：绑定一个模型路由后，`crew_run` 传 `autoPlan:true`（GUI「自动规划并运行」）
  会先把总指挥生成为规划执行器；它读取能力档案与可用路由，调用 `crew_plan` 写出任务图（不自行运行），
  编排器随后并行派发执行器。未绑定总指挥时由当前会话主代理规划（与 v0.1 一致）。
- **审查者（reviewer）**：可设为 `commander`（总指挥兼任）或另一模型路由。开启 `review.enabled` 后，
  所有执行任务终态时进入 `reviewing`，审查者收到目标与各任务产出，按最后一行
  `VERDICT: pass|needs_revision|reject` 给结论。
  - `pass`：通过；若 `integrate` 开启且设有总指挥，再让总指挥做最终整合。
  - `needs_revision`：把审查意见作为返修指引，重置任务并在 `maxRounds`（1–3）内重跑、重审。
  - `reject`：标记 `escalated`（需人工处理），不再自动返修。
- 运行状态新增 `planning / reviewing / escalated / failed`；审查结论、轮次与整合结果显示在运行视图。

## 执行器中途求助（v0.3）

执行器在任务进行中若遇到难题，可调用 `crew_consult({ question, context? })` 向**总指挥模型**求助：

- 编排器以总指挥路由（未设则继承规划者）生成一个一次性「指挥咨询」子代理，传入目标、当前任务、
  问题与上下文，返回简短可执行的指引；执行器据此继续工作。
- 每个任务的求助次数受 `maxConsults`（默认 2，最多 3）限制；超限后工具返回 `allowed:false`，
  执行器应自行决断或把不确定性写入产出，而非反复求助。
- 每次求助记录到任务的 `consults` 计数与 `consultLog`（轮次/问题/指引），显示在运行视图。
- 仅在运行中（`running`）且调用方是被识别的执行器时可用；指挥调用基础设施失败时返还该次计数。
- 咨询子代理是规划者（主代理）的子级，深度为 1，不占用执行器的递归深度。

## 插件内添加模型（v0.2）

`crew_models`（或 GUI *模型管理*页）把提供方路由写入宿主 LLM 配置，与「设置 → 模型」同源：

1. `discover`：给定 `baseURL` + `api`（+ 一次性 `apiKey`）探测可用模型 id。
2. `add`：`provider`（路由名）、`api`（`openai-completions`/`openai-responses`/`anthropic-messages`/
   `google-generative-ai`）、`baseURL`、`apiKey`（存入宿主凭据库，引用名形如 `MC_<PROVIDER>_KEY`，
   绝不回显或写入日志）、`models`（id 列表）。手写路由必须同时提供 api + baseURL + 非空 models。
3. `remove`：删除该路由并清理其凭据引用。

新增路由随即出现在 `crew_profiles models` 与档案/任务路由选择器中。若宿主未提供
settings/credentials 服务，模型管理会明确返回不可用，而非静默失败。

## 模型路由与授权

执行器经子代理服务以显式 `agentOptions` 生成，因此只要这些路由已在你的 DSH 模型设置中配置，
团队即可**每任务用不同模型**。在档案或任务上绑定路由；未绑定任务继承规划者当前路由。
路由先经 `llm.resolveCallConfig` 预检，非法 model id 会让任务快速失败，而不是生成坏执行器。

## 安全

- `denyTools` 在执行器上硬性限制（与宿主可限制工具名取交集）；`avoid` 是规划指引，非硬门。
- Web 路由受宿主 connection 围栏保护，请求体有大小上限。
- profiles/plan/run 损坏即 fail-closed；运行仅持久化耐久数据。
- 插件无安装钩子，自身不发起运行时网络调用。

## 开发与测试

```
node --import ./tests/register-stubs.mjs --test tests/*.test.mjs
```

共 **66** 个单元测试（crew/web/package/models/review/consult/retry/templates/client-theater），mock 宿主子代理/llm/工具/设置/凭据边界，
使用真实临时文件系统与真实临时 HTTP；绝不生成真实代理或调用真实模型。
架构见 [docs/DETAIL.md](docs/DETAIL.md)，已验证项见 [docs/verification.md](docs/verification.md)。

## 开源

本插件以 MIT 许可开源，已具备开源脚手架：

- [INSTALL.md](INSTALL.md) — Windows / Linux 安装指南
- [CONTRIBUTING.md](CONTRIBUTING.md) — 贡献指南
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) — 社区行为准则
- [SECURITY.md](SECURITY.md) — 漏洞上报方式与插件存储说明
- [PUBLISHING.md](PUBLISHING.md) — 发布到 GitHub / DSH / npm 的步骤
- [CHANGELOG.md](CHANGELOG.md) — 版本变更
- `.github/workflows/ci.yml` — Ubuntu + Windows、Node 22 自动测试

## 许可

MIT © 2026 dsh-model-crew contributors。见 [LICENSE](LICENSE)。
