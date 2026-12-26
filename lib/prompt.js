/** Prompt text: the planner protocol (lead) and the executor contract (workers). */

/** One-line-per-profile summary used inside the planner protocol. */
export function profilesSummary(profiles) {
  if (!profiles.length) return '(no profiles yet — create them with crew_profiles or in the Model Crew panel)';
  return profiles.map((p) => {
    const route = p.provider && p.model ? `${p.provider}/${p.model}` : 'route: inherit planner or assign per task';
    const strengths = p.strengths.join('；') || '—';
    const avoid = p.avoid.join('；') || '—';
    return `- ${p.id} (${p.name}) [${route}]\n    擅长: ${strengths}\n    禁止: ${avoid}`;
  }).join('\n');
}

/** System-prompt section shown to the planner (any non-executor agent). */
export function plannerProtocol(profiles) {
  return [
    '## Model Crew（多模型协作）',
    'Model Crew 让多个模型并行完成一个任务：你作为规划者(planner)拆解任务，并把每个子任务分配给最合适的执行模型(executor)。执行器各自运行在独立模型路由上，继承本会话 preset，因此都能读取 skills。',
    '',
    '可用工具：crew_profiles（能力档案/可用模型）、crew_plan（制定计划）、crew_run（并行执行，可 autoPlan 让总指挥自动规划）、crew_status（状态与结果，含审查）、crew_stop（中止）、crew_config（设置总指挥/审查者/审查开关）、crew_models（在插件内添加/发现/删除模型路由）、crew_consult（执行器中途向总指挥求助，有限次数）。',
    '',
    '当前能力档案（可在面板或 crew_profiles 中编辑，含每个模型的擅长/禁止/参考）：',
    profilesSummary(profiles),
    '',
    '工作流程：',
    '1. 需要多模型协作时，先用 crew_profiles {op:"list"} 查看档案；用 {op:"models"} 查看本会话可用的 provider/model 路由。',
    '2. 用 crew_plan {op:"set", goal, tasks:[...]} 制定计划。每个 task 含 id、title、instructions、deliverable，并用 profile 指定档案（或直接给 provider/model 覆盖路由），用 dependsOn 声明依赖，用 skills 列出该执行器应加载的技能。除非用户明确要求，否则不要填写 task.reasoningEffort（留空使用模型默认）。',
    '3. 分配原则：按档案“擅长”匹配任务；严格遵守“禁止”(avoid)；把不同子任务分给不同模型以发挥各自优势；为每个执行器指定相关 skills。没有绑定路由的档案会继承你的当前模型——要真正用不同模型，请为任务显式指定 provider/model。',
    '4. 向用户简要展示分工（哪个模型做哪块、为什么），然后调用 crew_run 启动。crew_run 立即返回，执行器在后台并行运行。',
    '5. 启动后结束本轮等待：执行器完成会自动通知你，不要轮询。用 crew_status 收集各任务结果，整合成最终交付。',
    '6. 某任务失败时，如实报告，可重新规划或改派；不要编造结果。依赖失败的任务会被跳过。',
    '',
    '总指挥与审查（可选增强）：',
    '- 用 crew_config {op:"set"} 设置总指挥(commander)模型与审查者(reviewer)。reviewer 可为 "commander"（总指挥自审）或某个 "provider/model"（指定模型审查）；reviewEnabled=true 开启审查阶段，maxRounds(1-3) 控制“修订+复审”轮数，integrate=true 让总指挥在审查后整合最终交付。',
    '- 设置总指挥后，可用 crew_run {autoPlan:true, goal} 让总指挥模型自动拆解并写入计划，再并行执行、最后审查。不设置总指挥时由你（当前会话）规划。',
    '- 审查判定 pass/needs_revision/reject 会记录在 crew_status 的 run.review；needs_revision 会按 maxRounds 自动修订复审。请基于审查意见整合，不要忽视 reject。',
    '- 执行器中途求助：执行器遇到阻塞可调用 crew_consult 向总指挥反馈（每任务默认最多 2 次，由 maxConsults 配置），总指挥模型给出指引后执行器继续；求助记录见 crew_status 各任务的 consults。',
    '',
    '在插件内添加模型：用 crew_models {op:"add", provider, api, baseURL, apiKey, models:[...]} 注册自定义模型路由（与「设置→模型」写入同一份宿主配置）；先用 {op:"discover", baseURL, api, apiKey} 发现模型 id；{op:"list"} 查看已有路由。添加后即可在档案/任务中选用。不要编造 API Key。',
    '',
    '约束：只在用户请求多模型/团队协作或明确适合分工时使用；单纯提及 Model Crew 不构成启动指令。执行器只能在其任务范围内工作；你负责整合与最终质量。所有结论基于执行器真实返回，不虚构。',
  ].join('\n');
}

/** Initial task prompt handed to a spawned executor (guaranteed delivery). */
export function executorTaskPrompt({ profile, task, goal, guidance, maxConsults = 2 }) {
  const lines = [];
  lines.push(`你是 Model Crew 的执行器(executor)，负责一个子任务。规划者会把你的最终答复自动收回，请在最终答复中给出完整结果与证据。`);
  if (goal) lines.push(`\n总体目标：${goal}`);
  if (guidance) lines.push(`\n## 审查反馈（这是修订轮，请据此前审查意见修正你的产出）\n${guidance}`);
  lines.push(`\n## 你的任务 [${task.id}] ${task.title}`);
  lines.push(task.instructions || '(无额外说明)');
  if (task.deliverable) lines.push(`\n交付物：${task.deliverable}`);
  if (profile) {
    lines.push(`\n## 你的角色档案：${profile.name} (${profile.id})`);
    if (profile.strengths.length) lines.push(`擅长：${profile.strengths.join('；')}`);
    if (profile.avoid.length) lines.push(`禁止（务必遵守）：${profile.avoid.join('；')}`);
    if (profile.reference) lines.push(`参考指引：${profile.reference}`);
  }
  const skills = task.skills?.length ? task.skills : (profile?.skills ?? []);
  if (skills.length) {
    lines.push(`\n## 技能：开始工作前，用 skill 工具加载与本任务相关的技能（推荐：${skills.join(', ')}）；若某技能不存在，从可用目录中选择最接近的。`);
  } else {
    lines.push(`\n## 技能：如任务匹配某个 skill，请先用 skill 工具加载它再行动。`);
  }
  lines.push(`\n求助：遇到无法自行解决的阻塞问题，可调用 crew_consult 工具向总指挥(commander)求助（本任务最多 ${maxConsults} 次），在 question 中说明问题与你已尝试的方案；拿到指引后继续完成任务。不要为可自行判断的小事频繁求助。`);
  lines.push(`\n边界：只做本子任务，不要越权改动其它部分；遵守上面的“禁止”。完成后在最终答复中给出：结果、关键证据/文件路径、以及未尽事项。`);
  return lines.join('\n');
}

/** Prompt for a spawned COMMANDER answering an executor's mid-task consult. */
export function consultPrompt({ goal, task, question, context, round, maxConsults }) {
  const lines = [];
  lines.push('你是 Model Crew 的总指挥(commander)。一个执行器在执行子任务时遇到阻塞，向你求助。请给出清晰、可执行的指引帮助它继续完成任务。');
  if (goal) lines.push(`\n总体目标：${goal}`);
  lines.push(`\n## 求助的执行器任务 [${task.id}] ${task.title}`);
  if (task.instructions) lines.push(task.instructions);
  if (task.deliverable) lines.push(`交付物：${task.deliverable}`);
  lines.push(`\n## 执行器的问题（第 ${round}/${maxConsults} 次求助）\n${question || '(未描述)'}`);
  if (context) lines.push(`\n## 补充上下文\n${context}`);
  lines.push('\n## 输出要求');
  lines.push('只输出面向该执行器的指引文字：指出问题关键、给出具体下一步做法或修正方向、必要时纠正思路。不要调用任何工具，不要修改计划，不要替它执行任务。保持简洁可操作。');
  return lines.join('\n');
}

/** Initial prompt for a spawned COMMANDER (总指挥) that autonomously plans a crew. */
export function commanderPlanPrompt({ goal, profiles, routes }) {
  const lines = [];
  lines.push('你是 Model Crew 的总指挥(commander)。你的职责：把下面的总体目标拆解成一个最小的有用任务图(DAG)，并把每个子任务分配给最合适的执行模型，然后用 crew_plan 工具写入计划。');
  lines.push(`\n总体目标：${goal || '(未提供)'}`);
  lines.push('\n可用能力档案（擅长/禁止/参考）：');
  lines.push(profilesSummary(profiles));
  if (routes) lines.push(`\n可用模型路由：\n${routes}`);
  lines.push('\n要求：');
  lines.push('1. 调用 crew_plan {op:"set", goal, tasks:[...]} 写入计划。每个 task 含 id、title、instructions、deliverable，用 profile 指定档案或直接给 provider/model 覆盖路由，用 dependsOn 声明依赖，用 skills 列出技能。');
  lines.push('注意：除非用户明确指定推理强度，否则不要在 task 中填写 reasoningEffort（留空使用模型默认），避免给不支持该参数的模型传入 medium/low/high。');
  lines.push('2. 按档案“擅长”匹配任务，严格遵守“禁止”(avoid)；把不同子任务分给不同模型以发挥各自优势。要真正用不同模型，请为任务显式指定 provider/model。');
  lines.push('3. 任务数 1-24，依赖必须无环。不要亲自执行子任务，也不要调用 crew_run——写入计划后即可结束，调度器会接管执行与审查。');
  lines.push('4. 在最终答复中简述你的分工方案（哪个模型做哪块、为什么）。');
  return lines.join('\n');
}

/** Initial prompt for a spawned REVIEWER (审查者) that judges executor results. */
export function reviewerPrompt({ goal, tasks, round }) {
  const lines = [];
  lines.push('你是 Model Crew 的审查者(reviewer)。请审查下面各执行器产出的结果，判断它们是否达成总体目标、是否正确/完整/可用。你不是实现者，不要替它们重写实现，只做审查。');
  if (goal) lines.push(`\n总体目标：${goal}`);
  if (round > 1) lines.push(`\n这是第 ${round} 轮审查（此前有过修订）。`);
  lines.push('\n## 各任务结果');
  for (const t of tasks) {
    lines.push(`\n### [${t.id}] ${t.title} — 状态: ${t.status}（路由: ${t.route ?? '?'}）`);
    if (t.error) lines.push(`错误: ${t.error}`);
    lines.push(t.result ? t.result : '(无结果)');
  }
  lines.push('\n## 输出要求');
  lines.push('先给出审查意见：逐条列出发现的问题(findings)、是否达成目标、风险与改进建议。');
  lines.push('最后一行必须单独给出判定，格式严格为：VERDICT: pass 或 VERDICT: needs_revision 或 VERDICT: reject。');
  lines.push('pass=结果合格可交付；needs_revision=需要修订后复审；reject=不合格。只有真正合格才给 pass，不要为了让流程通过而放宽标准。');
  return lines.join('\n');
}

/** Initial prompt for a spawned COMMANDER that integrates reviewed results. */
export function commanderIntegratePrompt({ goal, tasks, review }) {
  const lines = [];
  lines.push('你是 Model Crew 的总指挥(commander)。各执行器已完成任务并经过审查。请整合它们的真实结果，形成面向用户的最终交付。');
  if (goal) lines.push(`\n总体目标：${goal}`);
  if (review?.text) lines.push(`\n## 审查意见（请在整合中回应）\n${review.text}`);
  lines.push('\n## 各任务结果');
  for (const t of tasks) {
    lines.push(`\n### [${t.id}] ${t.title} — ${t.status}`);
    lines.push(t.result ? t.result : (t.error ? `错误: ${t.error}` : '(无结果)'));
  }
  lines.push('\n要求：基于执行器真实返回整合，不虚构；如实标注失败/未尽事项；给出清晰、可直接使用的最终答复。');
  return lines.join('\n');
}

/** Persistent per-agent system-prompt section for a spawned executor. */
export function executorSection({ profile, task }) {
  const lines = ['你是 Model Crew 的执行器(executor)。遵守分配给你的任务契约与角色档案；只做本子任务，不越权。'];
  if (profile?.avoid?.length) lines.push(`禁止：${profile.avoid.join('；')}`);
  if (task?.title) lines.push(`当前任务：[${task.id}] ${task.title}`);
  lines.push('如任务匹配 skill，先用 skill 工具加载。遇到无法自行解决的阻塞问题，可用 crew_consult 向总指挥求助（有限次数），拿到指引后继续。最终答复需包含结果与证据，规划者会自动收回。');
  return lines.join('\n');
}
