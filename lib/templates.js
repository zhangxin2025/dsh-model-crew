/**
 * Built-in plan templates for common multi-model workflows. Each template
 * assigns tasks to the default capability profiles (coder / reviewer /
 * researcher / writer / architect) so a new user can start without authoring
 * a plan by hand. Templates are plain data: applying one just sets a plan.
 */

export const TEMPLATES_VERSION = 1;

const TEMPLATES = [
  {
    id: 'code-review',
    name: 'Code Review',
    nameZh: '代码评审',
    description: 'Read a module, audit functionality, security and maintainability in parallel, then merge findings into one review report.',
    descriptionZh: '并行阅读模块，从功能、安全、可维护性三个角度审查，最后合并为一份评审报告。',
    tasks: [
      { id: 'audit', title: 'Functional audit', instructions: 'Read the target code/module and map its responsibilities, inputs, outputs, and edge cases. List concrete findings with file:line references.', deliverable: 'Functional findings list with references.', profile: 'researcher' },
      { id: 'security', title: 'Security review', instructions: 'Review the same code for security issues: input validation, injection, permissions, secrets handling, resource limits. Report severity per finding.', deliverable: 'Security findings with severity ratings.', profile: 'reviewer', dependsOn: ['audit'] },
      { id: 'quality', title: 'Maintainability review', instructions: 'Review the code against coding standards, SOLID, testability and performance. Note technical debt and quick wins.', deliverable: 'Maintainability findings with priorities.', profile: 'reviewer', dependsOn: ['audit'] },
      { id: 'report', title: 'Merge review report', instructions: 'Merge the functional, security and maintainability findings into one structured review report with a prioritized action list.', deliverable: 'Final review report (Markdown).', profile: 'writer', dependsOn: ['security', 'quality'] },
    ],
  },
  {
    id: 'research-report',
    name: 'Research Report',
    nameZh: '研究报告',
    description: 'Gather and verify facts, outline, draft and fact-check a sourced research report.',
    descriptionZh: '收集并核实事实 → 拟定大纲 → 撰写初稿 → 核对事实与来源。',
    tasks: [
      { id: 'research', title: 'Gather facts', instructions: 'Research the topic from reliable sources. Collect facts, numbers and citations; never invent sources.', deliverable: 'Fact base with sources.', profile: 'researcher' },
      { id: 'outline', title: 'Outline report', instructions: 'From the fact base, outline a clear report structure with sections and key claims.', deliverable: 'Report outline.', profile: 'writer', dependsOn: ['research'] },
      { id: 'draft', title: 'Draft report', instructions: 'Write the full report following the outline. Cite sources inline.', deliverable: 'Report draft (Markdown).', profile: 'writer', dependsOn: ['outline'] },
      { id: 'verify', title: 'Fact-check', instructions: 'Check the draft: every claim against its source, internal consistency, and coverage of the outline.', deliverable: 'Corrections list (empty if none).', profile: 'reviewer', dependsOn: ['draft'] },
    ],
  },
  {
    id: 'doc-writing',
    name: 'Documentation',
    nameZh: '文档写作',
    description: 'Design the document structure, write the content, then review it for correctness.',
    descriptionZh: '设计文档结构 → 撰写正文 → 校对验收。',
    tasks: [
      { id: 'design', title: 'Design structure', instructions: 'Design the document structure and section plan for the given goal and audience.', deliverable: 'Structure plan.', profile: 'architect' },
      { id: 'write', title: 'Write document', instructions: 'Write the complete document following the structure plan.', deliverable: 'Document (Markdown).', profile: 'writer', dependsOn: ['design'] },
      { id: 'review', title: 'Review document', instructions: 'Review the document for correctness, completeness and clarity; report required changes.', deliverable: 'Review verdict + change list.', profile: 'reviewer', dependsOn: ['write'] },
    ],
  },
  {
    id: 'bug-fix',
    name: 'Bug Fix',
    nameZh: 'Bug 修复',
    description: 'Reproduce and diagnose the bug, implement a minimal fix, then verify it with tests.',
    descriptionZh: '复现定位 → 最小修复 → 编写/运行测试验收。',
    tasks: [
      { id: 'diagnose', title: 'Reproduce & diagnose', instructions: 'Reproduce the reported bug and locate the root cause with evidence.', deliverable: 'Root-cause analysis with repro steps.', profile: 'coder' },
      { id: 'fix', title: 'Implement fix', instructions: 'Implement a minimal fix following existing code style; do not refactor unrelated code.', deliverable: 'Patch description + changed files.', profile: 'coder', dependsOn: ['diagnose'] },
      { id: 'verify', title: 'Verify fix', instructions: 'Write or run tests that fail before the fix and pass after; verify acceptance criteria.', deliverable: 'Test results + verification summary.', profile: 'reviewer', dependsOn: ['fix'] },
    ],
  },
  {
    id: 'decision-memo',
    name: 'Decision Memo',
    nameZh: '决策备忘录',
    description: 'Research the options, compare trade-offs, draft a recommendation and review it.',
    descriptionZh: '调研候选方案 → 权衡对比 → 起草建议 → 复核逻辑与风险。',
    tasks: [
      { id: 'options', title: 'Research options', instructions: 'Research candidate options for the decision with facts, costs and constraints; do not fabricate data.', deliverable: 'Options fact base.', profile: 'researcher' },
      { id: 'compare', title: 'Compare trade-offs', instructions: 'Compare the options: costs, risks, effort, alignment with constraints. Recommend one.', deliverable: 'Comparison table + reasoning.', profile: 'architect', dependsOn: ['options'] },
      { id: 'recommend', title: 'Draft recommendation', instructions: 'Draft a short decision memo: recommendation, rationale, risks and open questions.', deliverable: 'Decision memo draft (Markdown).', profile: 'writer', dependsOn: ['compare'] },
      { id: 'review', title: 'Review memo', instructions: 'Review the memo logic: does the evidence support the recommendation? Flag gaps or overclaims.', deliverable: 'Review verdict + gaps list.', profile: 'reviewer', dependsOn: ['recommend'] },
    ],
  },
];

export function planTemplates() {
  return TEMPLATES.map((t) => ({ ...t, tasks: t.tasks.map((task) => ({ ...task })) }));
}

export function getPlanTemplate(id) {
  return TEMPLATES.find((t) => t.id === id) ?? null;
}
