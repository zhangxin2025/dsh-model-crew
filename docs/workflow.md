# Model Crew 插件工作流程图

> `dsh-model-crew` v0.2 · 总指挥规划 → 多模型并行执行 → 审查 → 整合
>
> 渲染图片见 [`workflow.png`](./workflow.png)；下方 Mermaid 源码可在支持 Mermaid 的查看器中直接渲染。

```mermaid
flowchart TD
    Lead["① 当前会话 Lead / 规划者<br/>提出总体目标"]

    subgraph Prep["② 准备（插件内完成）"]
        Models["模型管理 crew_models<br/>URL + API Key + 模型列表"]
        Profiles["能力档案 crew_profiles<br/>擅长 / 禁止 / 参考 + 绑定路由"]
        Config["指挥配置 crew_config<br/>总指挥 + 审查者 + 审查开关/轮数"]
    end

    Run["③ 启动协作 crew_run"]
    AutoPlan{"autoPlan 且<br/>设了总指挥？"}
    CmdPlan["总指挥模型规划<br/>spawn 总指挥 → crew_plan"]
    LeadPlan["Lead 制定计划<br/>本会话 crew_plan"]
    Plan["④ 计划就绪 crew_plan（DAG）<br/>任务 + 指派路由 + 依赖 dependsOn"]
    Dispatch["⑤ 调度器 dispatch<br/>按依赖图 + 并发上限并行派发"]

    subgraph Exec["⑥ 执行器并行（各自模型路由，继承会话 skills）"]
        ExA["执行器 A · 模型路由 A"]
        ExB["执行器 B · 模型路由 B"]
        ExC["执行器 C · 模型路由 C"]
    end

    Collect["⑦ 收集结果 run.json<br/>done / failed / skipped"]
    HasReviewer{"设置了审查者？"}
    Review["⑧ 审查阶段（审查者模型）<br/>总指挥自审 或 指定模型"]
    Verdict{"审查结论 VERDICT"}
    Repair["needs_revision<br/>≤maxRounds 重跑 + 复审"]
    Reject["reject → escalated<br/>终止，交人工处理"]
    Integrate["⑨ 总指挥整合 integrate（可选）<br/>汇总结果 + 审查意见"]
    Done["⑩ 完成 completed<br/>Lead 呈现最终结果"]

    Lead --> Prep --> Run --> AutoPlan
    AutoPlan -->|是| CmdPlan --> Plan
    AutoPlan -->|否| LeadPlan --> Plan
    Plan --> Dispatch --> Exec --> Collect --> HasReviewer
    HasReviewer -->|否| Done
    HasReviewer -->|是| Review --> Verdict
    Verdict -->|pass| Integrate --> Done
    Verdict -->|needs_revision| Repair --> Dispatch
    Verdict -->|reject| Reject
```

## 阶段说明

| 阶段 | 工具 / 机制 | 关键点 |
| --- | --- | --- |
| ① 会话 | Lead agent | 默认由本会话模型规划；也可指定总指挥模型 |
| ② 准备 | `crew_models` / `crew_profiles` / `crew_config` | 插件内添加模型（写入主机设置/凭据）；编辑能力档案；指定总指挥与审查者 |
| ③ 启动 | `crew_run` | `autoPlan=true` 由总指挥自动规划，否则用已有计划 |
| ④ 计划 | `crew_plan` | 任务 DAG；路由优先级：任务 > 档案 > 继承规划者；依赖无环 |
| ⑤ 调度 | orchestrator `dispatch` | 依赖全部 done 才派发；受 `maxConcurrency` 并发上限约束 |
| ⑥ 执行 | `subagents.startActivation` | 各执行器跑在各自模型路由，继承会话 preset（含 skills） |
| ⑦ 收集 | `run.json` | 原子持久化；失败阻断下游 |
| ⑧ 审查 | reviewer 路由 | 输出 `VERDICT: pass / needs_revision / reject` |
| ⑨ 整合 | commander `integrate` | 可选；汇总执行器结果与审查意见 |
| ⑩ 完成 | `completed` | 有错误则 `completed-with-errors`；reject 则 `escalated` |

## 审查分支

- **pass**：通过 → （可选）总指挥整合 → 完成。
- **needs_revision**：把审查意见作为修订指引，重置任务重跑并复审，轮数上限 `maxRounds`（1–3）。
- **reject**：标记 `escalated` 终止，交人工处理（不会无限循环）。
- **未设审查者**：执行完成后直接完成（兼容旧用法，审查默认关闭）。