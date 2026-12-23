/* Model Crew client panel. Standalone browser JS loaded by the DSH module table. */
window.__ModuleLoader__.load({
  id: 'dsh-model-crew',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const useState = React.useState;
    const useEffect = React.useEffect;
    const useRef = React.useRef;
    const useCallback = React.useCallback;
    const NS = 'model-crew';
    const API = '/plugins/dsh-model-crew';
    let hostCtx = null;
    let translate = key => EN[key] || ZH[key] || key;

    const EN = {
      panel: 'Model Crew', run: 'Crew run', profiles: 'Capabilities', refresh: 'Refresh',
      loading: 'Loading…', errorLoad: 'Could not load Model Crew data.', retry: 'Retry',
      noSession: 'Open a session to use Model Crew.', noWorkspace: 'No workspace resolved.',
      goal: 'Goal', start: 'Start crew', stop: 'Stop', running: 'Running', completed: 'Completed',
      completedErrors: 'Completed with errors', stopped: 'Stopped',
      noRun: 'Plan ready. Start the crew to run executors in parallel.', tasksHeading: 'Tasks',
      route: 'Route', inherit: 'inherit planner', result: 'Result', consults: 'Consults', consultLog: 'Commander guidance',
      addProfile: 'New profile', edit: 'Edit', delete: 'Delete', save: 'Save', cancel: 'Cancel',
      name: 'Name', id: 'Id', provider: 'Provider', model: 'Model', effort: 'Reasoning effort',
      strengths: 'Strengths (one per line)', avoid: 'Must NOT do (one per line)', reference: 'Reference guidance',
      skills: 'Recommended skills', denyTools: 'Denied tools (optional)', notes: 'Notes',
      saved: 'Saved.', deleted: 'Deleted.', actionFailed: 'Action failed.', needSession: 'Open the session first.',
      strengthsLabel: 'Strengths', avoidLabel: 'Avoid', referenceLabel: 'Reference', skillsLabel: 'Skills',
      modelsHint: 'Pick a provider/model, or leave empty to inherit the planner route.',
      confirmDelete: 'Delete this profile?', started: 'Crew started.', stoppedMsg: 'Crew stopped.',
      tPending: 'Pending', tRunning: 'Running', tDone: 'Done', tFailed: 'Failed', tSkipped: 'Skipped',
      deps: 'Dependencies', tablistLabel: 'Model Crew views',
      nameRequired: 'Enter a profile name.', nothingRunning: 'Nothing was running.',
      modelsUnavailable: 'Model list unavailable; you can still type a provider/model.',
      staleData: 'Refresh failed; showing the last known data.',
      runSubtitle: 'Plan, dispatch, and track parallel executors.',
      profilesSubtitle: 'Tell the planner what each model excels at and must avoid.',
      progress: 'Progress', total: 'Total',
      emptyRunTitle: 'No crew plan yet', emptyRunBody: 'Ask the planner model to create a plan with crew_plan, then start the crew here.',
      emptyProfilesTitle: 'No capability profiles', emptyProfilesBody: 'Add a profile so the planner knows what a model is good at and must not do.',
      addModelHint: 'Add more models in Settings → Models (base URL + API key, then discover models).',
      identity: 'Identity & route', behavior: 'Strengths & limits', guidance: 'Guidance',
      phName: 'e.g. coder', phAuto: '(auto)', phModelId: 'model id', phOptional: '(optional)',
      config: 'Config', models: 'Models',
      configSubtitle: 'Designate a commander and a reviewer, and tune the review loop.',
      modelsSubtitle: 'Add, discover, and remove model provider routes used by the crew.',
      stPlanning: 'Planning', stReviewing: 'Reviewing', stEscalated: 'Escalated', stFailed: 'Failed',
      autoPlan: 'Auto plan & run', goalInputLabel: 'New goal',
      phGoal: 'Describe what the crew should achieve…',
      autoPlanHint: 'The commander drafts a plan from this goal, then executors run in parallel.',
      goalRequired: 'Enter a goal for auto plan.',
      reviewTitle: 'Review', integrationTitle: 'Integration', round: 'Round',
      reviewedAt: 'Reviewed at', reviewNotes: 'Review notes',
      verdictPass: 'Pass', verdictNeedsRevision: 'Needs revision', verdictReject: 'Rejected', verdictError: 'Error',
      commander: 'Commander', reviewer: 'Reviewer', reviewSettings: 'Review settings',
      commanderNone: 'None (current session plans)', reviewerNone: 'None',
      reviewerCommander: 'Commander (self-review)', reviewerCustom: 'Custom route', selectProvider: 'Select a provider',
      reviewEnabled: 'Enable review', maxRounds: 'Max review rounds', integrate: 'Integrate results after review',
      crewSaved: 'Crew configuration saved.', routeRequired: 'Provider and model must be set together.',
      currentCrew: 'Current crew', crewNone: 'none', reviewOn: 'review on', reviewOff: 'review off',
      modelsManageUnavailable: 'Model management is unavailable on this host.',
      addRoute: 'Add model route', discover: 'Discover models', discovering: 'Discovering…', discoverDone: 'Discovered models:',
      displayName: 'Display name', apiProtocol: 'API protocol', baseUrl: 'Base URL', apiKey: 'API key',
      apiKeyHint: 'The key is stored as a host credential and never shown again.',
      modelsList: 'Model ids (one per line)',
      providerRequired: 'Enter a provider id.', baseUrlRequired: 'Enter a base URL.',
      modelsRequired: 'List at least one model id (or discover models).',
      routeAdded: 'Model route added.', routeRemoved: 'Model route removed.',
      confirmRemoveRoute: 'Remove this model route and its stored key?', remove: 'Remove',
      keySet: 'Key set', noKey: 'No key', customTag: 'custom',
      emptyModelsTitle: 'No model routes', emptyModelsBody: 'Add a provider route below so the crew can use more models.',
      phProvider: 'e.g. my-provider', phBaseUrl: 'https://api.example.com/v1',
      templatesTitle: 'Plan templates', apply: 'Apply', taskCount: 'tasks',
      templateApplied: 'Template applied. Plan updated.', templateApplyFailed: 'Could not apply template.',
      historyTitle: 'Run history', historyEmpty: 'No previous runs yet.',
      retryFailed: 'Retry failed tasks', retryStarted: 'Retry started.',
      tagline: 'Your pixel crew · command deck',
      pixelDeck: 'Crew progress', planPreview: 'Planned crew', workspaceLabel: 'Workspace',
      pixelHint: 'Each little character is an executor model. Fill the pixel track to finish a task — the bubble shows how they feel.',
      crewLineup: 'My crew', crewLineupHint: 'Every model gets a pixel person with a name, face and outfit colour.',
      sayCommander: 'I’ll rally the crew!', sayCommanderIdle: 'Tell me our goal — I’ll make the plan.',
      sayPending: 'Ready when you are…', sayRunning: 'Heads down, working on it…', sayDone: 'All done — over to you!',
      sayFailed: 'Oops, I hit a snag…', saySkipped: 'Sitting this one out.',
      sayReviewPass: 'Looks great — approved!', sayReviewRevise: 'One more pass, please.',
      sayReviewReject: 'This one needs to go back.', sayReviewError: 'Something went wrong in review.',
      sayIntegrate: 'Let me stitch everyone’s work together.',
      liveDockTitle: 'Model Crew · Live', liveTitle: 'Crew live', liveTheater: 'Model calls live',
      liveTheaterSub: 'Every planning, execution, consult, review and integration step in one stage view.',
      liveNoCalls: 'No model calls yet — start the crew or run auto-plan to watch the stage come alive.',
      liveCallsUnit: 'calls', liveActiveUnit: 'running', liveStagesLabel: 'Crew stages',
      liveExpand: 'Expand live view', liveCollapse: 'Collapse live view',
      stagePlan: 'Command', stageExecute: 'Execute', stageReview: 'Review', stageReviewSelf: 'Commander review', stageIntegrate: 'Integrate', stageOff: 'Not set',
      stageWaiting: 'Waiting…',
      kindPlan: 'Commander call', kindTask: 'Executor call', kindConsult: 'Consult call', kindReview: 'Review call', kindIntegrate: 'Integrate call',
      callTitlePlan: 'Break down the goal', callTitlePlanFailed: 'Could not plan the goal',
      callTitleReview: 'Round', callTitleIntegrate: 'Synthesize the final delivery',
      sayCallPlan: 'Let me split the goal into clear tasks.', sayReviewWorking: 'Reading every result carefully…',
      sayIntegrateRunning: 'Stitching everyone’s work together…',
      details: 'Details', callWaiting: 'Waiting for a turn', callFallback: 'fallback route', elapsedLabel: 'Elapsed',
      consultQuestion: 'Question', callInstructions: 'Task brief', callDeliverable: 'Deliverable', callError: 'Error',
      pname0: 'Cody', pname1: 'Rex', pname2: 'Rin', pname3: 'Wren', pname4: 'Ada', pname5: 'Nori', pname6: 'Pip', pname7: 'Kiki',
      prole0: 'code buddy', prole1: 'quality chief', prole2: 'research scout', prole3: 'word artist',
      prole4: 'blueprint mind', prole5: 'support buddy', prole6: 'detail spotter', prole7: 'idea spark',
      layerLabel: 'Layer {n}', layerCommander: 'Commander', layerCommanderHint: 'plans, dispatches and delivers',
      layerExecute: 'Executor squad', layerExecuteHint: 'parallel execution layer',
      layerReview: 'Review gate', layerReviewHint: 'checks quality before delivery',
      layerReviewSelfHint: 'commander checks quality personally',
      reviewConfigDrift: 'The reviewer setting changed since this run. This run shows the model that actually judged it; the next run follows the current setting.',
      layerIntegrate: 'Commander delivery', layerIntegrateHint: 'integrates the final result',
      handoffDispatch: 'Commander assigns the tasks', handoffSubmit: 'Results handed to review', handoffFinal: 'Review cleared · commander closes out',
      layerPlanWaiting: 'Waiting for the commander to break down the goal…',
      layerPlanReady: 'Plan is ready — start the crew to dispatch executors.',
      layerPlanPreset: 'Using the existing plan — the commander did not need to re-plan.',
      layerPlanFailed: 'Planning failed — check the error and retry.',
      layerExecuteWaiting: 'Waiting for the commander to assign tasks…',
      layerExecuteNone: 'No executor tasks in this run.',
      layerReviewWaiting: 'Waiting for executor results before review…',
      layerReviewOff: 'Review is off. Enable it in Commander & review.',
      layerReviewSkipped: 'Review did not run for this crew.',
      layerIntegrateWaiting: 'Waiting for review, then the commander integrates the delivery…',
      layerIntegrateOff: 'Integration is off. Enable it in Commander & review.',
      layerIntegrateSkipped: 'Integration did not run for this crew.',
      consultThread: 'Consulted the commander',
    };
    const ZH = {
      panel: '多模型协作', run: '协作运行', profiles: '能力档案', refresh: '刷新',
      loading: '正在加载…', errorLoad: '无法加载 Model Crew 数据。', retry: '重试',
      noSession: '请先打开一个会话再使用多模型协作。', noWorkspace: '未解析到工作区。',
      goal: '总体目标', start: '启动协作', stop: '停止', running: '运行中', completed: '已完成',
      completedErrors: '已完成（有错误）', stopped: '已停止',
      noRun: '计划已就绪。启动协作即可让多个执行器并行工作。', tasksHeading: '任务',
      route: '路由', inherit: '继承规划者', result: '结果', consults: '求助', consultLog: '总指挥指引',
      addProfile: '新增档案', edit: '编辑', delete: '删除', save: '保存', cancel: '取消',
      name: '名称', id: '标识', provider: '提供方', model: '模型', effort: '推理强度',
      strengths: '擅长（每行一条）', avoid: '禁止做（每行一条）', reference: '参考指引',
      skills: '推荐技能', denyTools: '禁用工具（可选）', notes: '备注',
      saved: '已保存。', deleted: '已删除。', actionFailed: '操作失败。', needSession: '请先打开该会话。',
      strengthsLabel: '擅长', avoidLabel: '禁止', referenceLabel: '参考', skillsLabel: '技能',
      modelsHint: '选择提供方/模型，或留空以继承规划者的路由。',
      confirmDelete: '确定删除该档案？', started: '协作已启动。', stoppedMsg: '协作已停止。',
      tPending: '等待中', tRunning: '运行中', tDone: '已完成', tFailed: '失败', tSkipped: '已跳过',
      deps: '依赖', tablistLabel: '多模型协作视图',
      nameRequired: '请填写档案名称。', nothingRunning: '当前没有正在运行的协作。',
      modelsUnavailable: '模型列表暂不可用；仍可手动填写提供方/模型。',
      staleData: '刷新失败；当前显示上次成功的数据。',
      runSubtitle: '制定计划、并行派发并跟踪执行器。',
      profilesSubtitle: '告诉规划者每个模型擅长什么、必须避免什么。',
      progress: '进度', total: '总计',
      emptyRunTitle: '还没有协作计划', emptyRunBody: '让规划模型用 crew_plan 制定计划，然后在这里启动协作。',
      emptyProfilesTitle: '还没有能力档案', emptyProfilesBody: '新增档案，让规划者知道某个模型擅长什么、不能做什么。',
      addModelHint: '在「设置 → 模型」中添加更多模型（填写 API 地址 + API Key，再发现模型）。',
      identity: '身份与路由', behavior: '擅长与限制', guidance: '参考指引',
      phName: '例如 coder', phAuto: '（自动）', phModelId: '模型 ID', phOptional: '（可选）',
      config: '指挥与审查', models: '模型管理',
      configSubtitle: '指定总指挥与审查者，并配置审查流程。',
      modelsSubtitle: '添加、发现并移除协作使用的模型提供方路由。',
      stPlanning: '规划中', stReviewing: '审查中', stEscalated: '已升级', stFailed: '失败',
      autoPlan: '自动规划并运行', goalInputLabel: '新目标',
      phGoal: '描述协作要达成的目标…',
      autoPlanHint: '总指挥据此目标制定计划，然后执行器并行运行。',
      goalRequired: '请先填写自动规划的目标。',
      reviewTitle: '审查结果', integrationTitle: '整合结果', round: '轮次',
      reviewedAt: '审查时间', reviewNotes: '审查意见',
      verdictPass: '通过', verdictNeedsRevision: '需修订', verdictReject: '驳回', verdictError: '错误',
      commander: '总指挥', reviewer: '审查者', reviewSettings: '审查设置',
      commanderNone: '无（由当前会话规划）', reviewerNone: '无',
      reviewerCommander: '总指挥兼审（自审）', reviewerCustom: '自定义路由', selectProvider: '选择提供方',
      reviewEnabled: '启用审查', maxRounds: '最大审查轮数', integrate: '审查后整合结果',
      crewSaved: '协作配置已保存。', routeRequired: '提供方与模型需同时填写。',
      currentCrew: '当前配置', crewNone: '无', reviewOn: '审查开启', reviewOff: '审查关闭',
      modelsManageUnavailable: '当前主机不支持模型管理。',
      addRoute: '添加模型路由', discover: '发现模型', discovering: '正在发现…', discoverDone: '已发现模型：',
      displayName: '显示名称', apiProtocol: 'API 协议', baseUrl: 'API 地址', apiKey: 'API 密钥',
      apiKeyHint: '密钥将保存为主机凭据，不会再次显示。',
      modelsList: '模型 ID（每行一个）',
      providerRequired: '请填写提供方 ID。', baseUrlRequired: '请填写 API 地址。',
      modelsRequired: '请至少填写一个模型 ID（或先发现模型）。',
      routeAdded: '模型路由已添加。', routeRemoved: '模型路由已移除。',
      confirmRemoveRoute: '移除该模型路由及其存储的密钥？', remove: '移除',
      keySet: '已配置密钥', noKey: '无密钥', customTag: '自定义',
      emptyModelsTitle: '还没有模型路由', emptyModelsBody: '在下方添加提供方路由，让协作可以使用更多模型。',
      phProvider: '例如 my-provider', phBaseUrl: 'https://api.example.com/v1',
      templatesTitle: '计划模板', apply: '套用', taskCount: '个任务',
      templateApplied: '模板已套用，计划已更新。', templateApplyFailed: '模板套用失败。',
      historyTitle: '运行历史', historyEmpty: '还没有历史运行记录。',
      retryFailed: '重试失败任务', retryStarted: '重试已启动。',
      tagline: '像素小队 · 协作指挥舱',
      pixelDeck: '小队工作进度', planPreview: '计划阵容', workspaceLabel: '工作区',
      pixelHint: '每位小人是一位执行模型：色块走满，任务完工；气泡里是 TA 的实时状态。',
      crewLineup: '我的小队', crewLineupHint: '每位模型都有一位像素小人，拥有专属名字、表情和队服颜色。',
      sayCommander: '我来排兵布阵，大家开工啦！', sayCommanderIdle: '把目标告诉我，我来安排大家。',
      sayPending: '准备就绪，等开工…', sayRunning: '埋头干活中，别催我…', sayDone: '搞定啦，请验收！',
      sayFailed: '呜…遇到麻烦了。', saySkipped: '这一轮先休息。',
      sayReviewPass: '通过！干得漂亮。', sayReviewRevise: '再改一版会更好。',
      sayReviewReject: '这个方案要打回。', sayReviewError: '审查出了点岔子。',
      sayIntegrate: '我把大家的成果串成一份。',
      liveDockTitle: '多模型协作 · 实况', liveTitle: '协作实况', liveTheater: '模型调用实况',
      liveTheaterSub: '规划、执行、求助、审查与整合，全部模型调用一屏看清。',
      liveNoCalls: '还没有模型调用，启动协作或自动规划后就能看到舞台亮起。',
      liveCallsUnit: '次调用', liveActiveUnit: '进行中', liveStagesLabel: '协作阶段',
      liveExpand: '展开实况', liveCollapse: '收起实况',
      stagePlan: '总指挥规划', stageExecute: '执行器开工', stageReview: '审查官把关', stageReviewSelf: '总指挥兼审', stageIntegrate: '总指挥整合', stageOff: '未启用',
      stageWaiting: '等待中…',
      kindPlan: '总指挥调用', kindTask: '执行器调用', kindConsult: '求助调用', kindReview: '审查调用', kindIntegrate: '整合调用',
      callTitlePlan: '拆解目标、分配任务', callTitlePlanFailed: '目标规划失败',
      callTitleReview: '第 {round} 轮审查', callTitleIntegrate: '汇总交付成果',
      sayCallPlan: '我来把目标拆成清晰的任务。', sayReviewWorking: '正在逐份检查大家的成果…',
      sayIntegrateRunning: '正在把大家的成果汇成一份。',
      details: '展开详情', callWaiting: '等待上场', callFallback: '回退路由', elapsedLabel: '耗时',
      consultQuestion: '提问', callInstructions: '任务说明', callDeliverable: '交付要求', callError: '错误',
      pname0: '小码', pname1: '阿审', pname2: '小研', pname3: '文文', pname4: '阿构', pname5: '糯糯', pname6: '皮皮', pname7: '奇奇',
      prole0: '代码搭子', prole1: '质量把关', prole2: '资料侦察', prole3: '文字魔法师',
      prole4: '蓝图大脑', prole5: '万能补位', prole6: '细节雷达', prole7: '点子火花',
      layerLabel: '第 {n} 层', layerCommander: '总指挥', layerCommanderHint: '规划分工 · 下达任务 · 最终交付',
      layerExecute: '执行器小队', layerExecuteHint: '第二层 · 各模型并行开工',
      layerReview: '审查关口', layerReviewHint: '第三层 · 审查官把控质量',
      layerReviewSelfHint: '第三层 · 总指挥亲自把关质量',
      reviewConfigDrift: '当前审查者设置已与此轮运行不同：这里如实显示当轮实际审查模型，下一轮将按当前设置执行。',
      layerIntegrate: '总指挥交付', layerIntegrateHint: '第四层 · 整合最终成果',
      handoffDispatch: '总指挥下达分工', handoffSubmit: '提交成果 · 进入审查', handoffFinal: '审查通关 · 总指挥收口',
      layerPlanWaiting: '等待总指挥拆解目标…',
      layerPlanReady: '计划已就绪，启动协作即可派发执行器。',
      layerPlanPreset: '沿用已有计划，无需总指挥重新规划。',
      layerPlanFailed: '规划失败，请检查错误后重试。',
      layerExecuteWaiting: '等待总指挥下达任务分工…',
      layerExecuteNone: '本次协作没有执行任务。',
      layerReviewWaiting: '等待执行成果提交后进入审查…',
      layerReviewOff: '未启用审查，可在「指挥与审查」中开启。',
      layerReviewSkipped: '本次协作未进行审查。',
      layerIntegrateWaiting: '等待审查通过后由总指挥整合交付…',
      layerIntegrateOff: '未启用整合交付，可在「指挥与审查」中开启。',
      layerIntegrateSkipped: '本次协作未进行整合交付。',
      consultThread: '向总指挥求助',
    };

    const safeArray = v => Array.isArray(v) ? v : [];
    const EMPTY_STATE = Object.freeze({ byId: Object.freeze({}) });
    const display = v => v == null || v === '' ? '—' : String(v);
    const linesToArray = (text, splitComma) => String(text || '').split(splitComma ? /[\n,]/ : /\n/).map(s => s.trim()).filter(Boolean);
    const arrayToLines = arr => safeArray(arr).join('\n');

    async function requestJson(path, options) {
      const response = await fetch(path, Object.assign({ credentials: 'same-origin' }, options || {}));
      let data = null;
      try { data = await response.json(); } catch (_) { data = null; }
      if (!response.ok) throw new Error((data && data.error) || ('HTTP ' + response.status));
      return data;
    }
    function postJson(path, body) {
      return requestJson(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
    }

    function currentSessionId(state) {
      if (!state) return undefined;
      if ('current' in state) return state.current || undefined;
      const byId = state.byId || {};
      const found = Object.values(byId).find(r => ((r && r.retainedBy && r.retainedBy.mainView) || 0) > 0);
      return found && found.id;
    }
    function useCurrentSessionId() {
      const list = hostCtx && hostCtx.sessions && hostCtx.sessions.list;
      const subscribe = useCallback(cb => (list && typeof list.subscribe === 'function') ? list.subscribe(cb) : () => {}, [list]);
      const getSnap = useCallback(() => (list && typeof list.getSnapshot === 'function') ? list.getSnapshot() : EMPTY_STATE, [list]);
      const snap = React.useSyncExternalStore(subscribe, getSnap);
      return currentSessionId(snap);
    }

    const TASK_STATUS = {
      pending: ['tPending', 'muted'], running: ['tRunning', 'warn'], done: ['tDone', 'good'],
      failed: ['tFailed', 'bad'], skipped: ['tSkipped', 'muted'],
    };
    const RUN_STATUS = {
      running: ['running', 'warn'], completed: ['completed', 'good'],
      'completed-with-errors': ['completedErrors', 'warn'], stopped: ['stopped', 'muted'],
      planning: ['stPlanning', 'warn'], reviewing: ['stReviewing', 'warn'],
      escalated: ['stEscalated', 'bad'], failed: ['stFailed', 'bad'],
    };
    const statusMeta = (map, s) => { const e = map[s] || [null, 'muted']; return [e[0] ? translate(e[0]) : display(s), e[1]]; };

    /* ---------- Personified pixel crew artwork ---------- */
    const PERSON_LOOKS = [
      { hair: 'short', acc: ['headphones'], skin: '#F7C8A3', shade: '#E5AD86', hairColor: '#5A3A2A', hairHi: '#7D533A', bg: '#FFF0DC', pal: 1 },
      { hair: 'bob', acc: ['glasses', 'tie'], skin: '#F2C29B', shade: '#DDA57D', hairColor: '#34314C', hairHi: '#4E4A70', bg: '#E6F2FF', pal: 2 },
      { hair: 'buns', acc: ['scarf'], skin: '#FFD8B7', shade: '#E9B894', hairColor: '#7C4633', hairHi: '#A05D44', bg: '#FFF0F6', pal: 3 },
      { hair: 'beret', acc: ['glasses'], skin: '#F3C59E', shade: '#DBA780', hairColor: '#B17A42', hairHi: '#D19A5A', bg: '#F3F0FF', pal: 4 },
      { hair: 'cap', acc: ['tie'], skin: '#F7CDA9', shade: '#E2B08A', hairColor: '#3C3852', hairHi: '#5B5478', bg: '#EAF7EF', pal: 5 },
      { hair: 'curly', acc: ['headphones'], skin: '#EBB791', shade: '#CF9572', hairColor: '#4B2F29', hairHi: '#6D463C', bg: '#FFF5DA', pal: 1 },
      { hair: 'long', acc: ['headband'], skin: '#FAD1B4', shade: '#E6B495', hairColor: '#8A583B', hairHi: '#AC7551', bg: '#EAF9F6', pal: 4 },
      { hair: 'sweep', acc: ['scarf'], skin: '#F5C19D', shade: '#DFA37D', hairColor: '#554069', hairHi: '#735B8D', bg: '#FFEDE4', pal: 3 },
    ];
    const PROFILE_PERSONA = { coder: 0, reviewer: 1, researcher: 2, writer: 3, architect: 4 };
    const avatarBg = idx => ({ '--mc-avatar-bg': PERSON_LOOKS[idx].bg });
    function hashString(s) {
      let h = 2166136261;
      const str = String(s == null ? '' : s);
      for (let i = 0; i < str.length; i += 1) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
      return h >>> 0;
    }
    function personaIndex(key, profileId) {
      const pid = profileId ? String(profileId).toLowerCase() : '';
      if (Object.prototype.hasOwnProperty.call(PROFILE_PERSONA, pid)) return PROFILE_PERSONA[pid];
      const k = String(key == null ? '' : key).toLowerCase();
      if (Object.prototype.hasOwnProperty.call(PROFILE_PERSONA, k)) return PROFILE_PERSONA[k];
      return hashString(key || 'inherit') % PERSON_LOOKS.length;
    }
    function modelLook(key, profileId) {
      const idx = personaIndex(key, profileId);
      return { pal: PERSON_LOOKS[idx].pal, person: idx };
    }
    function PixelPerson(props) {
      const idx = typeof props.idx === 'number' ? ((props.idx % PERSON_LOOKS.length) + PERSON_LOOKS.length) % PERSON_LOOKS.length : 5;
      const look = PERSON_LOOKS[idx];
      const mood = props.mood || 'idle';
      const rects = [];
      let n = 0;
      const add = (x, y, w, hh, fill) => { rects.push(h('rect', { key: 'p' + (n++), x, y, width: w, height: hh, fill })); };
      const skin = look.skin, shade = look.shade, hair = look.hairColor, hi = look.hairHi;
      const eye = '#2B2434', blush = '#F4A6A0', white = '#FFF9EE';
      const shirt = 'var(--mc-pal, #3E6DFF)';
      /* Ground shadow, legs, shoes, arms and shirt. */
      add(5, 27, 14, 1, 'rgba(20,24,40,0.10)');
      add(8, 22, 3, 4, '#31384B'); add(13, 22, 3, 4, '#31384B');
      add(7, 26, 4, 2, '#1E2433'); add(13, 26, 4, 2, '#1E2433');
      add(3, 16, 2, 6, shirt); add(19, 16, 2, 6, shirt);
      add(3, 22, 2, 2, skin); add(19, 22, 2, 2, skin);
      add(5, 15, 14, 8, shirt);
      add(10, 14, 4, 2, shade); add(10, 15, 4, 1, white);
      if (look.acc.includes('tie')) { add(11, 16, 2, 2, white); add(11, 18, 2, 3, '#2A3145'); add(11, 21, 2, 1, white); }
      if (look.acc.includes('scarf')) { add(7, 15, 10, 2, '#E56B6F'); add(15, 17, 2, 4, '#E56B6F'); add(15, 20, 2, 1, '#C95055'); }
      /* Head & ears. */
      add(4, 8, 2, 3, skin); add(18, 8, 2, 3, skin);
      add(6, 5, 12, 10, skin);
      /* Hair styles. */
      if (look.hair === 'short') {
        add(6, 3, 12, 3, hair); add(7, 2, 10, 1, hi); add(5, 5, 2, 3, hair); add(17, 5, 2, 3, hair); add(8, 5, 3, 1, hair); add(14, 5, 2, 1, hair);
      } else if (look.hair === 'bob') {
        add(6, 3, 12, 4, hair); add(7, 2, 10, 1, hi); add(4, 5, 2, 9, hair); add(18, 5, 2, 9, hair); add(6, 5, 1, 9, hair); add(17, 5, 1, 9, hair); add(8, 5, 7, 1, hair);
      } else if (look.hair === 'buns') {
        add(6, 3, 12, 3, hair); add(5, 2, 3, 3, hair); add(16, 2, 3, 3, hair); add(6, 1, 2, 2, hi); add(16, 1, 2, 2, hi); add(5, 6, 1, 5, hair); add(18, 6, 1, 5, hair); add(8, 5, 7, 1, hair);
      } else if (look.hair === 'beret') {
        add(6, 3, 12, 3, hair); add(5, 6, 1, 3, hair); add(18, 6, 1, 3, hair); add(8, 5, 7, 1, hair);
        add(6, 1, 10, 1, '#C05A5A'); add(5, 2, 14, 3, '#C05A5A'); add(4, 4, 17, 1, '#8F3F47'); add(16, 0, 2, 2, '#FFE8B4');
      } else if (look.hair === 'cap') {
        add(6, 3, 12, 3, hair); add(5, 7, 1, 3, hair); add(18, 7, 1, 3, hair);
        add(6, 2, 12, 4, '#3D5BB3'); add(4, 5, 16, 2, '#2E4790'); add(10, 3, 4, 1, '#FFF3D0'); add(15, 3, 2, 1, '#7FA2F2');
      } else if (look.hair === 'curly') {
        add(4, 2, 16, 3, hair); add(3, 4, 2, 5, hair); add(19, 4, 2, 5, hair); add(5, 1, 4, 1, hi); add(12, 1, 5, 1, hi); add(5, 4, 2, 2, hair); add(17, 4, 2, 2, hair);
      } else if (look.hair === 'long') {
        add(6, 3, 12, 4, hair); add(7, 2, 10, 1, hi); add(4, 5, 2, 11, hair); add(18, 5, 2, 11, hair); add(6, 5, 1, 8, hair); add(17, 5, 1, 8, hair); add(8, 5, 8, 1, hair);
      } else {
        add(6, 3, 12, 3, hair); add(7, 2, 10, 1, hi); add(5, 5, 1, 4, hair); add(18, 5, 1, 4, hair); add(7, 5, 6, 2, hair); add(13, 5, 4, 1, hair);
      }
      /* Headwear / headphones. */
      if (look.acc.includes('headphones')) {
        const hp = '#3B4666';
        add(4, 1, 16, 2, hp); add(3, 7, 2, 5, hp); add(19, 7, 2, 5, hp); add(3, 8, 1, 2, '#7BA7F5'); add(20, 8, 1, 2, '#7BA7F5');
      }
      if (look.acc.includes('headband')) { add(5, 5, 14, 1, '#E56B6F'); add(4, 6, 7, 1, '#E56B6F'); }
      /* Face. */
      if (mood === 'done') {
        add(8, 9, 1, 1, eye); add(9, 8, 1, 1, eye); add(10, 9, 1, 1, eye); add(13, 9, 1, 1, eye); add(14, 8, 1, 1, eye); add(15, 9, 1, 1, eye);
      } else if (mood === 'skipped') {
        add(8, 9, 2, 1, eye); add(14, 9, 2, 1, eye);
      } else {
        add(8, 8, 2, 2, eye); add(14, 8, 2, 2, eye);
        add(8, mood === 'failed' ? 9 : 8, 1, 1, '#FFFFFF'); add(14, mood === 'failed' ? 9 : 8, 1, 1, '#FFFFFF');
      }
      add(6, 10, 2, 1, blush); add(16, 10, 2, 1, blush);
      if (mood === 'done') { add(10, 12, 4, 1, eye); add(9, 11, 1, 1, eye); add(14, 11, 1, 1, eye); }
      else if (mood === 'running') { add(11, 12, 2, 2, '#7A3F3B'); add(11, 12, 1, 1, '#D4736B'); }
      else if (mood === 'failed') { add(11, 13, 2, 1, eye); add(10, 12, 1, 1, eye); add(13, 12, 1, 1, eye); add(16, 11, 1, 2, '#7BC8F2'); add(16, 13, 1, 1, '#A8DEF9'); }
      else if (mood === 'skipped') add(11, 12, 2, 1, shade);
      else add(11, 12, 2, 1, eye);
      if (mood === 'running') { add(17, 6, 1, 2, '#8CD4FF'); add(17, 8, 1, 1, '#8CD4FF'); }
      if (look.acc.includes('glasses')) {
        const f = '#2D2A3D';
        add(7, 7, 4, 1, f); add(7, 10, 4, 1, f); add(7, 8, 1, 2, f); add(10, 8, 1, 2, f);
        add(13, 7, 4, 1, f); add(13, 10, 4, 1, f); add(13, 8, 1, 2, f); add(16, 8, 1, 2, f); add(11, 8, 2, 1, f);
      }
      return h('svg', { className: 'mc-person', viewBox: '0 0 24 30', shapeRendering: 'crispEdges', 'aria-hidden': 'true', focusable: 'false' }, rects);
    }
    function PixelBar(props) {
      const status = props.status || 'pending';
      const total = props.cells || 20;
      const isRunning = status === 'running';
      const isDone = status === 'done';
      const isFailed = status === 'failed';
      const isSkipped = status === 'skipped';
      const pctProp = typeof props.value === 'number' ? Math.max(0, Math.min(100, props.value)) : null;
      let base = 0;
      if (isDone) base = total;
      else if (pctProp != null) base = Math.round(total * pctProp / 100);
      else if (isFailed) base = Math.max(2, Math.round(total * 0.45));
      else if (isSkipped) base = Math.max(2, Math.round(total * 0.3));
      else if (isRunning) base = Math.max(3, Math.round(total * 0.3));
      const cells = [];
      for (let i = 0; i < total; i += 1) {
        let cls = 'mc-pb-cell';
        if (i < base) cls += ' mc-pb-on';
        if (isFailed && i < base) cls += ' mc-pb-bad';
        if (isRunning && i >= base) cells.push(h('span', { key: i, className: cls + ' mc-pb-scan', style: { animationDelay: (i * 70) + 'ms' } }));
        else cells.push(h('span', { key: i, className: cls }));
      }
      const attrs = {
        className: 'mc-pb' + (isRunning ? ' mc-pb-running' : '') + (isFailed ? ' mc-pb-failed' : '') + (props.big ? ' mc-pb-big' : ''),
        role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': props.label || translate('progress'),
      };
      if (isRunning && pctProp == null) attrs['aria-valuetext'] = translate('tRunning');
      else attrs['aria-valuenow'] = isDone ? 100 : (pctProp != null ? Math.round(pctProp) : (isFailed ? Math.round(base / total * 100) : 0));
      return h('div', attrs, cells);
    }

    /* ---------- Crew flow derivation (pure; shared by the panel and the home live box) ---------- */
    const INHERIT_ROUTE = 'inherit-planner';
    const STAGE_STATE_META = {
      pending: ['tPending', 'muted'], running: ['tRunning', 'warn'], done: ['tDone', 'good'],
      failed: ['tFailed', 'bad'], skipped: ['tSkipped', 'muted'], off: ['stageOff', 'muted'],
    };
    const CALL_TASK_TONE = { pending: 'muted', running: 'warn', done: 'good', failed: 'bad', skipped: 'muted' };
    function routeObjectText(route) {
      return route && route.provider && route.model ? route.provider + '/' + route.model : INHERIT_ROUTE;
    }
    function routeTextOf(route) {
      if (!route) return translate('inherit');
      const raw = String(route);
      if (raw === INHERIT_ROUTE) return translate('inherit');
      if (raw.indexOf(INHERIT_ROUTE + ' (') === 0) return translate('inherit') + ' ' + raw.slice(INHERIT_ROUTE.length);
      return raw;
    }
    function reviewerRouteOf(crew) {
      const cfg = crew || {};
      const rv = cfg.reviewer;
      const rev = cfg.review || {};
      if (!rev.enabled || !rv) return null;
      if (rv === 'commander') return cfg.commander ? routeObjectText(cfg.commander) : INHERIT_ROUTE;
      if (rv.provider && rv.model) return rv.provider + '/' + rv.model;
      return null;
    }
    function routeForTask(task, profiles) {
      if (task && task.route) return String(task.route);
      if (task && task.provider && task.model) return task.provider + '/' + task.model;
      const p = task && task.profile ? safeArray(profiles).find(x => x && x.id === task.profile) : null;
      if (p && p.provider && p.model) return p.provider + '/' + p.model;
      return INHERIT_ROUTE;
    }
    function formatDuration(ms) {
      if (typeof ms !== 'number' || !isFinite(ms) || ms < 0) return '';
      const secs = Math.floor(ms / 1000);
      if (secs < 60) return secs + 's';
      const m = Math.floor(secs / 60); const s = secs % 60;
      if (m < 60) return m + ':' + (s < 10 ? '0' : '') + s;
      const hh = Math.floor(m / 60); const mm = m % 60;
      return hh + ':' + (mm < 10 ? '0' : '') + mm + ':' + (s < 10 ? '0' : '') + s;
    }
    function elapsedText(start, finish, nowMs) {
      if (!start) return '';
      const a = Date.parse(start); if (isNaN(a)) return '';
      const b = finish ? Date.parse(finish) : (typeof nowMs === 'number' ? nowMs : Date.now());
      if (isNaN(b)) return '';
      return formatDuration(Math.max(0, b - a));
    }
    function moodForState(state) {
      return state === 'failed' ? 'failed' : state === 'running' ? 'running' : state === 'done' ? 'done' : state === 'skipped' ? 'skipped' : 'idle';
    }
    function buildCrewView(data, nowMs) {
      const source = data || {};
      const now = typeof nowMs === 'number' ? nowMs : Date.now();
      const plan = source.plan || null;
      const run = source.run || null;
      const profiles = safeArray(source.profiles);
      const crew = source.crew || {};
      const effectiveCrew = (run && run.crew && typeof run.crew === 'object') ? run.crew : crew;
      const reviewCfg = effectiveCrew.review || {};
      const runStatus = run && run.status ? run.status : null;
      const running = runStatus === 'running' || runStatus === 'planning' || runStatus === 'reviewing';
      const rawTasks = run ? safeArray(run.tasks) : (plan ? safeArray(plan.tasks).map(t => Object.assign({}, t, { status: 'pending' })) : []);
      const totalTasks = rawTasks.length;
      const hasPlan = !!(plan && safeArray(plan.tasks).length) || (!!run && totalTasks > 0);
      const hasActivity = !!(run || hasPlan);
      const counts = { pending: 0, running: 0, done: 0, failed: 0, skipped: 0 };
      rawTasks.forEach(t => { const s = (t && t.status) || 'pending'; if (counts[s] != null) counts[s] += 1; else counts.pending += 1; });
      const finished = counts.done + counts.failed + counts.skipped;
      const pct = totalTasks ? Math.round((finished / totalTasks) * 100) : null;
      const paletteByKey = {};
      const usedPalette = {};
      rawTasks.forEach(t => {
        const key = taskKeyOf(t);
        if (paletteByKey[key] != null) return;
        const pIdx = personaIndex(t.profile || key, t.profile);
        let idx = PERSON_LOOKS[pIdx].pal;
        let tries = 0;
        while (usedPalette[idx] && tries < 6) { idx = (idx % 5) + 1; tries += 1; }
        usedPalette[idx] = true;
        paletteByKey[key] = idx;
      });
      const reviewActive = !!(reviewCfg.enabled && effectiveCrew.reviewer);
      const revRoute = reviewActive ? (reviewerRouteOf(effectiveCrew) || INHERIT_ROUTE) : null;
      const rvSetting = effectiveCrew.reviewer;
      const reviewByCommander = !!(reviewActive && (rvSetting === 'commander' || (
        rvSetting && typeof rvSetting === 'object' && effectiveCrew.commander &&
        rvSetting.provider === effectiveCrew.commander.provider && rvSetting.model === effectiveCrew.commander.model
      )));
      const integrateActive = !!(reviewActive && reviewCfg.integrate);
      const reviews = (run ? safeArray(run.reviews) : []).slice();
      if (run && run.review && reviews.length === 0) reviews.push(run.review);
      const lastReview = reviews.length ? reviews[reviews.length - 1] : null;
      const commanderRoute = routeObjectText(effectiveCrew.commander);
      const stages = [];

      /* Stage 1: commander planning. */
      let planState = 'pending';
      if (runStatus === 'planning') planState = 'running';
      else if (runStatus === 'failed' && !hasPlan) planState = 'failed';
      else if (hasPlan || (run && runStatus)) planState = 'done';
      const planMeta = STAGE_STATE_META[planState];
      stages.push({
        id: 'plan', labelKey: 'stagePlan', state: planState, tone: planMeta[1], stateLabelKey: planMeta[0],
        mood: moodForState(planState), idx: 0, pal: PERSON_LOOKS[0].pal, detail: routeTextOf(commanderRoute),
      });

      /* Stage 2: executor tasks. */
      let executeState = 'skipped';
      if (totalTasks > 0) {
        if (runStatus === 'planning') executeState = 'pending';
        else if (counts.running > 0 || runStatus === 'running') executeState = 'running';
        else if (finished >= totalTasks) {
          if (counts.failed > 0) executeState = 'failed';
          else if (counts.done > 0) executeState = 'done';
          else executeState = 'skipped';
        } else if (runStatus === 'stopped' || runStatus === 'failed') executeState = 'skipped';
        else executeState = 'pending';
      }
      const executeMeta = STAGE_STATE_META[executeState];
      const execTask = rawTasks.find(t => t && t.status === 'running') || rawTasks[0] || null;
      const execIdx = execTask ? personaIndex(execTask.profile || taskKeyOf(execTask), execTask.profile) : personaIndex('execute');
      const execPalette = execTask ? (paletteByKey[taskKeyOf(execTask)] || PERSON_LOOKS[execIdx].pal) : PERSON_LOOKS[execIdx].pal;
      stages.push({
        id: 'execute', labelKey: 'stageExecute', state: executeState,
        tone: executeState === 'done' && counts.skipped > 0 ? 'warn' : executeMeta[1], stateLabelKey: executeMeta[0],
        mood: moodForState(executeState), idx: execIdx, pal: execPalette, detail: totalTasks ? (finished + '/' + totalTasks + ' · ' + translate('tDone')) : '',
      });

      /* Stage 3: review gate. */
      let reviewState = 'off'; let reviewTone = 'muted'; let reviewLabelKey = 'stageOff'; let reviewMood = 'idle';
      if (reviewActive || lastReview) {
        if (runStatus === 'reviewing') { reviewState = 'running'; reviewTone = 'warn'; reviewLabelKey = 'tRunning'; reviewMood = 'running'; }
        else if (lastReview && runStatus !== 'planning' && runStatus !== 'running') {
          const v = lastReview.verdict;
          if (v === 'pass') { reviewState = 'done'; reviewTone = 'good'; reviewLabelKey = 'verdictPass'; reviewMood = 'done'; }
          else if (v === 'needs_revision') { reviewState = 'done'; reviewTone = 'warn'; reviewLabelKey = 'verdictNeedsRevision'; reviewMood = 'idle'; }
          else if (v === 'reject') { reviewState = 'failed'; reviewTone = 'bad'; reviewLabelKey = 'verdictReject'; reviewMood = 'failed'; }
          else { reviewState = 'failed'; reviewTone = 'bad'; reviewLabelKey = v === 'error' ? 'verdictError' : 'tFailed'; reviewMood = 'failed'; }
        } else if (runStatus === 'planning' || runStatus === 'running') { reviewState = 'pending'; reviewLabelKey = 'tPending'; }
        else if (!run) { reviewState = 'pending'; reviewLabelKey = 'tPending'; }
        else { reviewState = 'skipped'; reviewLabelKey = 'tSkipped'; }
      }
      const reviewRoute = revRoute || (lastReview && lastReview.route) || null;
      const reviewRound = run ? (run.round || 1) : null;
      stages.push({
        id: 'review', labelKey: reviewByCommander ? 'stageReviewSelf' : 'stageReview', state: reviewState, tone: reviewTone, stateLabelKey: reviewLabelKey,
        mood: reviewMood, idx: reviewByCommander ? 0 : 1, pal: PERSON_LOOKS[reviewByCommander ? 0 : 1].pal,
        detail: reviewRoute ? (routeTextOf(reviewRoute) + (reviewRound && (reviewState === 'running' || reviewState === 'done') ? ' · ' + translate('round') + ' ' + reviewRound : '')) : translate('stageOff'),
      });

      /* Stage 4: commander integration. */
      let integrationState = 'off'; let integrationTone = 'muted'; let integrationLabelKey = 'stageOff'; let integrationMood = 'idle';
      if (integrateActive || (run && run.integration)) {
        const intCfg = effectiveCrew.review || {};
        if (run && run.integration) { integrationState = 'done'; integrationTone = 'good'; integrationLabelKey = 'tDone'; integrationMood = 'done'; }
        else if (run && run.integrationStartedAt) { integrationState = 'running'; integrationTone = 'warn'; integrationLabelKey = 'tRunning'; integrationMood = 'running'; }
        else if (!run || !intCfg.enabled) { integrationState = 'pending'; integrationLabelKey = 'tPending'; }
        else if (runStatus === 'planning' || runStatus === 'running' || runStatus === 'reviewing') { integrationState = 'pending'; integrationLabelKey = 'tPending'; }
        else { integrationState = 'skipped'; integrationLabelKey = 'tSkipped'; }
      }
      stages.push({
        id: 'integrate', labelKey: 'stageIntegrate', state: integrationState, tone: integrationTone, stateLabelKey: integrationLabelKey,
        mood: integrationMood, idx: 0, pal: PERSON_LOOKS[0].pal,
        detail: integrateActive ? routeTextOf(commanderRoute) : translate('stageOff'),
      });

      /* Ordered model calls. */
      const calls = [];
      if (run && runStatus === 'planning') {
        calls.push({
          id: 'call-plan', kind: 'plan', title: translate('callTitlePlan'), titleRaw: translate('callTitlePlan'),
          subtitleKey: 'commander', route: commanderRoute, routeText: routeTextOf(commanderRoute), idx: 0, pal: PERSON_LOOKS[0].pal,
          status: 'running', tone: 'warn', labelKey: 'tRunning', speechKey: 'sayCallPlan',
          startedAt: run.planStartedAt || run.startedAt, elapsed: elapsedText(run.planStartedAt || run.startedAt, null, now),
        });
      } else if (run && (run.plannedBy || run.planStartedAt)) {
        const ok = !!run.plannedBy;
        calls.push({
          id: 'call-plan', kind: 'plan', title: translate(ok ? 'callTitlePlan' : 'callTitlePlanFailed'), subtitleKey: 'commander',
          route: commanderRoute, routeText: routeTextOf(commanderRoute), idx: 0, pal: PERSON_LOOKS[0].pal,
          status: ok ? 'done' : 'failed', tone: ok ? 'good' : 'bad', labelKey: ok ? 'tDone' : 'tFailed',
          speechKey: ok ? 'sayCommander' : 'sayFailed', startedAt: run.planStartedAt || run.startedAt,
          finishedAt: run.planFinishedAt, elapsed: elapsedText(run.planStartedAt || run.startedAt, run.planFinishedAt, now),
          detail: ok ? '' : (run.error || ''),
        });
      }
      rawTasks.forEach(t => {
        const status = t.status || 'pending';
        const key = taskKeyOf(t);
        const pIdx = personaIndex(t.profile || key, t.profile);
        const pal = paletteByKey[key] || PERSON_LOOKS[pIdx].pal;
        const routeRaw = routeForTask(t, profiles);
        const speechKey = status === 'running' ? 'sayRunning' : status === 'done' ? 'sayDone' : status === 'failed' ? 'sayFailed' : status === 'skipped' ? 'saySkipped' : 'sayPending';
        const title = t.title || t.id || 'task';
        const taskCall = {
          id: 'task-' + t.id, kind: 'task', taskId: t.id, title: title, titleRaw: title, subtitleKey: '',
          route: routeRaw, routeText: routeTextOf(routeRaw), idx: pIdx, pal: pal, status: status,
          tone: CALL_TASK_TONE[status] || 'muted', labelKey: (TASK_STATUS[status] || TASK_STATUS.pending)[0], speechKey: speechKey,
          startedAt: t.startedAt, finishedAt: t.finishedAt,
          elapsed: status === 'running' ? elapsedText(t.startedAt, null, now) : elapsedText(t.startedAt, t.finishedAt, now),
          detail: t.result || '', instructions: t.instructions || '', deliverable: t.deliverable || '',
          skills: safeArray(t.skills), dependsOn: safeArray(t.dependsOn), error: t.error || '',
          consults: t.consults || 0, consultLog: safeArray(t.consultLog), consultCalls: [], routeFallback: !!t.routeFallback,
        };
        calls.push(taskCall);
        safeArray(t.consultLog).forEach((c, i) => {
          const consultCall = {
            id: 'consult-' + t.id + '-' + i, kind: 'consult', taskId: t.id,
            title: translate('kindConsult') + ' · ' + title, subtitleKey: 'commander',
            route: commanderRoute, routeText: routeTextOf(commanderRoute), idx: 0, pal: PERSON_LOOKS[0].pal,
            status: c.ok === false ? 'failed' : 'done', tone: c.ok === false ? 'bad' : 'good', labelKey: c.ok === false ? 'tFailed' : 'tDone',
            speechKey: 'sayCommander', startedAt: c.at, finishedAt: c.at, elapsed: '',
            question: c.question || '', guidance: c.guidance || '', round: c.round || (i + 1),
          };
          taskCall.consultCalls.push(consultCall);
          calls.push(consultCall);
        });
      });
      if (reviewActive || reviews.length) {
        reviews.forEach((r, i) => {
          const v = r.verdict || 'needs_revision';
          const vmeta = v === 'pass' ? ['done', 'good', 'verdictPass', 'sayReviewPass', 'done']
            : v === 'reject' ? ['failed', 'bad', 'verdictReject', 'sayReviewReject', 'failed']
            : v === 'error' ? ['failed', 'bad', 'verdictError', 'sayReviewError', 'failed']
            : ['done', 'warn', 'verdictNeedsRevision', 'sayReviewRevise', 'idle'];
          const rText = r.round || (i + 1);
          const recordRoute = r.route || revRoute || INHERIT_ROUTE;
          const recordByCommander = reviewByCommander && (!r.route || routeTextOf(r.route) === routeTextOf(revRoute || INHERIT_ROUTE));
          calls.push({
            id: 'review-' + rText + '-' + i, kind: 'review',
            title: translate('callTitleReview').replace('{round}', String(rText)), subtitleKey: recordByCommander ? 'commander' : 'reviewer',
            route: recordRoute, routeText: routeTextOf(recordRoute),
            idx: recordByCommander ? 0 : 1, pal: PERSON_LOOKS[recordByCommander ? 0 : 1].pal, status: vmeta[0], tone: vmeta[1], labelKey: vmeta[2], speechKey: vmeta[3],
            mood: vmeta[4], startedAt: i === reviews.length - 1 ? (run && run.reviewStartedAt) : null,
            finishedAt: r.reviewedAt, elapsed: i === reviews.length - 1 ? elapsedText(run && run.reviewStartedAt, r.reviewedAt, now) : '',
            detail: r.text || '', verdict: v, round: rText,
          });
        });
        const currentRound = run ? (run.round || 1) : 1;
        const lastRound = lastReview ? (lastReview.round || reviews.length) : 0;
        if (run && runStatus === 'reviewing' && currentRound > lastRound) {
          const rRoute = revRoute || INHERIT_ROUTE;
          calls.push({
            id: 'review-live-' + currentRound, kind: 'review',
            title: translate('callTitleReview').replace('{round}', String(currentRound)), subtitleKey: reviewByCommander ? 'commander' : 'reviewer',
            route: rRoute, routeText: routeTextOf(rRoute), idx: reviewByCommander ? 0 : 1, pal: PERSON_LOOKS[reviewByCommander ? 0 : 1].pal,
            status: 'running', tone: 'warn', labelKey: 'tRunning', speechKey: 'sayReviewWorking',
            startedAt: run.reviewStartedAt || run.startedAt, elapsed: elapsedText(run.reviewStartedAt || run.startedAt, null, now),
            detail: '', verdict: '', round: currentRound,
          });
        }
      }
      if (run && run.integration) {
        calls.push({
          id: 'call-integrate', kind: 'integrate', title: translate('callTitleIntegrate'), subtitleKey: 'commander',
          route: commanderRoute, routeText: routeTextOf(commanderRoute), idx: 0, pal: PERSON_LOOKS[0].pal,
          status: 'done', tone: 'good', labelKey: 'tDone', speechKey: 'sayIntegrate',
          startedAt: run.integrationStartedAt, finishedAt: run.integrationFinishedAt,
          elapsed: elapsedText(run.integrationStartedAt, run.integrationFinishedAt, now), detail: run.integration,
        });
      } else if (integrateActive && run && run.integrationStartedAt) {
        calls.push({
          id: 'call-integrate', kind: 'integrate', title: translate('callTitleIntegrate'), subtitleKey: 'commander',
          route: commanderRoute, routeText: routeTextOf(commanderRoute), idx: 0, pal: PERSON_LOOKS[0].pal,
          status: 'running', tone: 'warn', labelKey: 'tRunning', speechKey: 'sayIntegrateRunning',
          startedAt: run.integrationStartedAt, elapsed: elapsedText(run.integrationStartedAt, null, now), detail: '',
        });
      }

      /* Layers: the visible top-to-bottom order of the crew framework.
       * Consult calls stay in `calls` (flat, backward compatible) and are also nested
       * under their executor task card so the command hierarchy reads cleanly. */
      const placeholderFor = (id, state) => {
        if (id === 'plan') {
          if (state === 'failed') return 'layerPlanFailed';
          if (state === 'running' || state === 'pending') return 'layerPlanWaiting';
          if (run && runStatus && runStatus !== 'planning') return 'layerPlanPreset';
          return 'layerPlanReady';
        }
        if (id === 'execute') {
          if (runStatus === 'planning') return 'layerExecuteWaiting';
          return (state === 'skipped' || state === 'failed') ? 'layerExecuteNone' : 'layerExecuteWaiting';
        }
        if (id === 'review') return state === 'off' ? 'layerReviewOff' : state === 'skipped' ? 'layerReviewSkipped' : 'layerReviewWaiting';
        if (state === 'off') return 'layerIntegrateOff';
        if (state === 'skipped') return 'layerIntegrateSkipped';
        return 'layerIntegrateWaiting';
      };
      const LAYER_META = [
        { id: 'plan', labelKey: 'layerCommander', hintKey: 'layerCommanderHint', handoffKey: 'handoffDispatch', callKind: 'plan' },
        { id: 'execute', labelKey: 'layerExecute', hintKey: 'layerExecuteHint', handoffKey: 'handoffSubmit', callKind: 'task' },
        { id: 'review', labelKey: 'layerReview', hintKey: 'layerReviewHint', handoffKey: 'handoffFinal', callKind: 'review' },
        { id: 'integrate', labelKey: 'layerIntegrate', hintKey: 'layerIntegrateHint', handoffKey: null, callKind: 'integrate' },
      ];
      const layers = stages.map((stage, index) => {
        const meta = LAYER_META[index];
        const layerCalls = calls.filter(c => c.kind === meta.callKind);
        return {
          id: meta.id, order: index + 1, labelKey: meta.labelKey, hintKey: meta.id === 'review' && reviewByCommander ? 'layerReviewSelfHint' : meta.hintKey,
          handoffKey: index < stages.length - 1 ? meta.handoffKey : null,
          stage: stage, state: stage.state, calls: layerCalls,
          placeholderKey: layerCalls.length ? null : placeholderFor(meta.id, stage.state),
        };
      });

      let barStatus = 'pending';
      if (running) barStatus = 'running';
      else if (runStatus === 'completed' && counts.failed === 0 && counts.skipped === 0) barStatus = 'done';
      else if (counts.failed > 0 || runStatus === 'completed-with-errors' || runStatus === 'escalated' || runStatus === 'failed') barStatus = 'failed';
      else if (totalTasks > 0 && finished >= totalTasks) barStatus = counts.done > 0 ? 'done' : 'skipped';
      else if (runStatus === 'stopped') barStatus = 'skipped';
      const runTone = runStatus === 'completed' ? 'good'
        : (runStatus === 'running' || runStatus === 'planning' || runStatus === 'reviewing' || runStatus === 'completed-with-errors') ? 'warn'
        : runStatus === 'stopped' ? 'muted'
        : (runStatus === 'escalated' || runStatus === 'failed') ? 'bad' : 'muted';
      const headerMood = running ? 'running' : runStatus === 'completed' ? 'done'
        : (runStatus === 'completed-with-errors' || runStatus === 'escalated' || runStatus === 'failed') ? 'failed' : 'idle';
      const activeCallCount = calls.filter(c => c.status === 'running').length;
      const canRetry = !running && !!(run && (counts.failed > 0 || counts.skipped > 0));
      return {
        hasActivity: hasActivity, running: running, runStatus: runStatus, run: run, plan: plan, profiles: profiles,
        goal: (run && run.goal) || (plan && plan.goal) || '', runTone: runTone,
        runMeta: runStatus ? statusMeta(RUN_STATUS, runStatus) : null, headerMood: headerMood,
        counts: counts, totalTasks: totalTasks, finished: finished, pct: pct, barStatus: barStatus,
        stages: stages, layers: layers, calls: calls, callCount: calls.length, activeCallCount: activeCallCount,
        elapsed: run ? elapsedText(run.startedAt, run.finishedAt, now) : '', canRetry: canRetry,
        reviews: reviews, lastReview: lastReview, reviewActive: reviewActive, reviewByCommander: reviewByCommander, integrateActive: integrateActive,
      };
    }

    function Icon(props) {
      const size = (props && props.size) || 24;
      return h('svg', { viewBox: '0 0 16 16', width: size, height: size, fill: 'currentColor', 'aria-hidden': 'true', focusable: 'false' },
        h('rect', { x: 7, y: 0, width: 2, height: 2 }),
        h('path', { fillRule: 'evenodd', d: 'M3 2h10v8H3zM5 4h2v2H5zM9 4h2v2H9zM6 8h4v1H6z' }),
        h('rect', { x: 4, y: 10, width: 2, height: 2 }), h('rect', { x: 10, y: 10, width: 2, height: 2 }));
    }
    function TabIcon(props) {
      const common = { viewBox: '0 0 16 16', width: 14, height: 14, fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true', focusable: 'false', className: 'mc-tab-ico' };
      if (props.name === 'run') return h('svg', common, h('path', { d: 'M5 3.4v9.2L12.4 8z' }));
      if (props.name === 'config') return h('svg', common, h('path', { d: 'M2.5 5h5M10.5 5h3M2.5 11h3M8.5 11h5' }), h('circle', { cx: 9, cy: 5, r: 1.6 }), h('circle', { cx: 7, cy: 11, r: 1.6 }));
      if (props.name === 'models') return h('svg', common, h('rect', { x: 2.5, y: 2.5, width: 11, height: 11, rx: 2.5 }), h('path', { d: 'M5.5 6h5v4h-5z' }));
      return h('svg', common, h('circle', { cx: 6, cy: 5.5, r: 2 }), h('path', { d: 'M2.5 12c.5-2 2-3 3.5-3s3 1 3.5 3' }), h('circle', { cx: 11, cy: 5.5, r: 1.6 }), h('path', { d: 'M10.5 9.2c1.5.1 2.7 1 3 2.8' }));
    }

    function Button(props) {
      const kind = props.kind || 'default';
      return h('button', {
        type: 'button', className: 'mc-btn mc-btn-' + kind + (props.small ? ' mc-btn-sm' : ''), disabled: !!props.disabled,
        onClick: props.onClick, title: props.title,
      }, props.children);
    }
    function Chip(props) {
      return h('span', { className: 'mc-chip mc-chip-' + (props.tone || 'muted') },
        h('span', { className: 'mc-chip-dot', 'aria-hidden': 'true' }), props.children);
    }
    function Tag(props) {
      return h('span', { className: 'mc-tag mc-tag-' + (props.tone || 'neutral') }, props.children);
    }
    function Field(props) {
      return h('label', { className: 'mc-field' }, h('span', { className: 'mc-field-label' }, props.label), props.children);
    }
    function StatPill(props) {
      return h('span', { className: 'mc-stat mc-stat-' + props.tone },
        h('strong', null, props.value), h('span', null, props.label));
    }
    function EmptyState(props) {
      const idx = typeof props.person === 'number' ? props.person : 6;
      const look = PERSON_LOOKS[idx];
      const pal = look.pal;
      return h('div', { className: 'mc-empty-state' },
        h('span', { className: 'mc-empty-avatar mc-pal-' + pal, style: avatarBg(idx), 'aria-hidden': 'true' }, h(PixelPerson, { idx, mood: 'idle' })),
        h('h3', null, props.title), h('p', null, props.body), props.action || null);
    }
    function SectionTitle(props) {
      return h('div', { className: 'mc-section-title' }, props.children);
    }

    /* ---------- Live crew theatre: stage rail + model call cards (panel & home dock) ---------- */
    function StageRail(props) {
      const stages = safeArray(props.stages);
      return h('ol', { className: 'mc-stages', 'aria-label': translate('liveStagesLabel') },
        stages.map((s, i) => {
          const idx = typeof s.idx === 'number' ? s.idx : 0;
          const pal = s.pal || PERSON_LOOKS[idx].pal;
          return h('li', { key: s.id, className: 'mc-stage mc-stage-' + s.state + ' mc-stage-tone-' + s.tone + ' mc-pal-' + pal },
            h('span', { className: 'mc-stage-rail', 'aria-hidden': 'true' }, String(i + 1)),
            h('span', { className: 'mc-stage-person', style: avatarBg(idx), 'aria-hidden': 'true' }, h(PixelPerson, { idx: idx, mood: s.mood || moodForState(s.state) })),
            h('div', { className: 'mc-stage-info' },
              h('div', { className: 'mc-stage-line' },
                h('strong', { className: 'mc-stage-label' }, translate(s.labelKey)),
                h('span', { className: 'mc-stage-chip' }, translate(s.stateLabelKey || 'tPending'))),
              h('span', { className: 'mc-stage-detail', title: s.detail || '' }, s.detail || translate('stageWaiting'))));
        }));
    }

    function CallCard(props) {
      const c = props.call || {};
      const compact = !!props.compact;
      const idx = typeof c.idx === 'number' ? c.idx : 0;
      const pal = c.pal || PERSON_LOOKS[idx].pal;
      const status = c.status || 'pending';
      const mood = c.mood || moodForState(status);
      const tone = c.tone || CALL_TASK_TONE[status] || 'muted';
      const liveElapsed = status === 'running' ? elapsedText(c.startedAt, null, props.now) : (c.elapsed || elapsedText(c.startedAt, c.finishedAt, props.now));
      const kindLabel = translate('kind' + cap(c.kind || 'task'));
      const title = display(c.title);
      const hasDetail = !!(c.detail || c.error || c.instructions || c.deliverable || (c.skills && c.skills.length) || (c.dependsOn && c.dependsOn.length) || (c.kind === 'consult' && (c.question || c.guidance)));
      const consultCalls = c.kind === 'task' ? safeArray(c.consultCalls) : [];
      const blocks = [];
      if (c.kind === 'consult') {
        if (c.question) blocks.push(h('div', { className: 'mc-call-block', key: 'q' },
          h('span', { className: 'mc-call-block-title' }, translate('consultQuestion')), h('p', { className: 'mc-call-pre' }, c.question)));
        if (c.guidance) blocks.push(h('div', { className: 'mc-call-block', key: 'g' },
          h('span', { className: 'mc-call-block-title' }, translate('consultLog')), h('p', { className: 'mc-call-pre' }, c.guidance)));
      }
      if (c.instructions) blocks.push(h('div', { className: 'mc-call-block', key: 'ins' },
        h('span', { className: 'mc-call-block-title' }, translate('callInstructions')), h('p', { className: 'mc-call-pre' }, c.instructions)));
      if (c.deliverable) blocks.push(h('div', { className: 'mc-call-block', key: 'del' },
        h('span', { className: 'mc-call-block-title' }, translate('callDeliverable')), h('p', { className: 'mc-call-pre' }, c.deliverable)));
      if ((c.skills && c.skills.length) || (c.dependsOn && c.dependsOn.length)) {
        blocks.push(h('div', { className: 'mc-call-tags', key: 'tags' },
          c.dependsOn && c.dependsOn.length ? h('span', { className: 'mc-call-tagline' }, translate('deps') + ': ' + c.dependsOn.join(', ')) : null,
          c.skills && c.skills.length ? h('span', { className: 'mc-call-tagline' }, translate('skillsLabel') + ': ' + c.skills.join(', ')) : null));
      }
      if (c.detail) blocks.push(h('div', { className: 'mc-call-block', key: 'text' },
        h('span', { className: 'mc-call-block-title' }, c.kind === 'review' ? translate('reviewNotes') : c.kind === 'integrate' ? translate('integrationTitle') : translate('result')),
        h('pre', { className: 'mc-call-pre' }, c.detail)));
      if (c.error) blocks.push(h('div', { className: 'mc-call-block', key: 'err' },
        h('span', { className: 'mc-call-block-title mc-call-block-error' }, translate('callError')), h('pre', { className: 'mc-call-pre' }, c.error)));
      const personName = translate('pname' + idx);
      const personRole = translate('prole' + idx);
      return h('article', {
        className: 'mc-call mc-call-' + status + ' mc-call-tone-' + tone + ' mc-call-kind-' + (c.kind || 'task') + ' mc-pal-' + pal,
        'data-call-id': c.id,
      },
        h('span', { className: 'mc-call-rule', 'aria-hidden': 'true' }),
        h('div', { className: 'mc-call-top' },
          h('span', { className: 'mc-call-kind' }, kindLabel),
          h('span', { className: 'mc-call-status' }, h(Chip, { tone: tone }, translate(c.labelKey || 'tPending')))),
        h('div', { className: 'mc-call-main' },
          h('span', { className: 'mc-call-avatar', style: avatarBg(idx), 'aria-hidden': 'true' }, h(PixelPerson, { idx: idx, mood: mood })),
          h('div', { className: 'mc-call-copy' },
            h('h3', { className: 'mc-call-title', title: title }, title),
            h('span', { className: 'mc-call-person' }, personName + ' · ' + personRole),
            h('code', { className: 'mc-call-route', title: c.routeText || display(c.route) }, c.routeText || translate('inherit')))),
        h('p', { className: 'mc-call-say', title: translate(c.speechKey || 'sayPending') }, translate(c.speechKey || 'sayPending')),
        h('div', { className: 'mc-call-bar' }, h(PixelBar, { status: status, cells: compact ? 16 : 22, label: translate('progress') + ' · ' + title })),
        h('div', { className: 'mc-call-foot' },
          h('span', { className: 'mc-call-time' }, liveElapsed || (status === 'pending' ? translate('callWaiting') : '')),
          c.consults && c.kind === 'task' ? h('span', { className: 'mc-call-consults' }, translate('consults') + ' ' + c.consults) : null,
          c.routeFallback ? h('span', { className: 'mc-call-fallback' }, translate('callFallback')) : null),
        consultCalls.length ? h('div', { className: 'mc-call-thread' },
          h('div', { className: 'mc-call-thread-title' },
            h('span', { className: 'mc-call-thread-arrow', 'aria-hidden': 'true' }, '↳'),
            h('span', null, translate('consultThread')),
            h('span', { className: 'mc-call-thread-count' }, consultCalls.length + '×')),
          consultCalls.map(cc => h('div', { key: cc.id, className: 'mc-consult-item' },
            h('p', { className: 'mc-consult-line' },
              h('span', { className: 'mc-consult-tag' }, translate('consultQuestion')),
              h('span', null, cc.question || '')),
            cc.guidance ? h('p', { className: 'mc-consult-line mc-consult-reply' },
              h('span', { className: 'mc-consult-tag' }, translate('consultLog')),
              h('span', null, cc.guidance)) : null))) : null,
        hasDetail ? h('details', { className: 'mc-call-detail' },
          h('summary', null, translate('details')),
          blocks.length ? blocks : null) : null
      );
    }

    function CallTheater(props) {
      const v = props.view;
      if (!v) return null;
      const compact = !!props.compact;
      const counts = v.counts || {};
      const doneCount = counts.done || 0;
      const failedCount = counts.failed || 0;
      const skippedCount = counts.skipped || 0;
      return h('section', { className: 'mc-theater' + (compact ? ' mc-theater-compact' : ''), 'aria-label': translate('liveTheater') },
        h('div', { className: 'mc-theater-head' },
          h('div', { className: 'mc-theater-title' },
            h('span', { className: 'mc-live-dot' + (v.running ? ' mc-live-dot-on' : ''), 'aria-hidden': 'true' }),
            h('h2', null, translate('liveTheater')),
            h('span', { className: 'mc-theater-meta' }, v.callCount + ' ' + translate('liveCallsUnit') + (v.activeCallCount ? ' · ' + v.activeCallCount + ' ' + translate('liveActiveUnit') : ''))),
          h('div', { className: 'mc-theater-actions' },
            v.runMeta ? h(Chip, { tone: v.runMeta[1] }, v.runMeta[0]) : h(Chip, { tone: 'muted' }, translate('planPreview')),
            v.elapsed ? h('span', { className: 'mc-theater-elapsed', title: translate('elapsedLabel') }, v.elapsed) : null,
            props.onStop && v.running ? h(Button, { small: true, kind: 'danger', disabled: props.busy, onClick: props.onStop }, translate('stop')) : null,
            props.onRetry && v.canRetry ? h(Button, { small: true, disabled: props.busy, onClick: props.onRetry }, translate('retryFailed')) : null)),
        h('div', { className: 'mc-theater-meter' },
          h('strong', { className: 'mc-theater-pct' }, v.pct == null ? '…' : v.pct + '%'),
          h('div', { className: 'mc-theater-meter-mid' },
            h(PixelBar, { status: v.barStatus, cells: compact ? 28 : 40, big: !compact, value: v.pct == null ? undefined : v.pct, label: translate('liveTheater') }),
            h('span', { className: 'mc-theater-goal', title: v.goal || '' }, v.goal ? (translate('goal') + ' · ' + v.goal) : translate('planPreview'))),
          h('div', { className: 'mc-theater-counts' },
            v.totalTasks ? h('span', { className: 'mc-theater-count mc-count-good' }, '✓ ' + doneCount + ' ' + translate('tDone')) : null,
            counts.running ? h('span', { className: 'mc-theater-count mc-count-run' }, '● ' + counts.running + ' ' + translate('tRunning')) : null,
            failedCount ? h('span', { className: 'mc-theater-count mc-count-bad' }, '✕ ' + failedCount + ' ' + translate('tFailed')) : null,
            skippedCount ? h('span', { className: 'mc-theater-count mc-count-muted' }, '– ' + skippedCount + ' ' + translate('tSkipped')) : null,
            v.totalTasks ? h('span', { className: 'mc-theater-count mc-count-muted' }, translate('total') + ' ' + v.totalTasks) : null)),
        safeArray(v.layers).length
          ? h(LayerFlow, { layers: v.layers, now: props.now })
          : h('p', { className: 'mc-theater-empty' }, translate('liveNoCalls'))
      );
    }

    /* Ordered command framework: commander (L1) → executor squad (L2) → review gate (L3) → delivery (L4). */
    function LayerFlow(props) {
      const layers = safeArray(props.layers);
      return h('ol', { className: 'mc-flow', 'aria-label': translate('liveStagesLabel') },
        layers.map(layer => {
          const stage = layer.stage || {};
          const idx = typeof stage.idx === 'number' ? stage.idx : 0;
          const pal = stage.pal || PERSON_LOOKS[idx].pal;
          const state = stage.state || 'pending';
          const tone = stage.tone || 'muted';
          const mood = stage.mood || moodForState(state);
          const layerCalls = safeArray(layer.calls);
          const isSquad = layer.id === 'execute';
          const body = layerCalls.length
            ? h('div', { className: isSquad ? 'mc-layer-squad' : 'mc-layer-call-list' },
                layerCalls.map(call => h(CallCard, { key: call.id, call: call, now: props.now })))
            : h('div', { className: 'mc-layer-empty' },
                h('span', { className: 'mc-layer-empty-avatar mc-pal-' + pal, style: avatarBg(idx), 'aria-hidden': 'true' }, h(PixelPerson, { idx: idx, mood: moodForState(state) })),
                h('span', { className: 'mc-layer-empty-copy' }, translate(layer.placeholderKey || 'stageWaiting')));
          return h('li', {
            key: layer.id, 'data-layer': layer.id,
            className: 'mc-layer mc-layer-l' + layer.order + ' mc-layer-' + layer.id + ' mc-layer-state-' + state + ' mc-layer-tone-' + tone + ' mc-pal-' + pal,
            'aria-label': translate('layerLabel').replace('{n}', String(layer.order)) + ' · ' + translate(layer.labelKey),
          },
            h('div', { className: 'mc-layer-rail', 'aria-hidden': 'true' }, h('span', { className: 'mc-layer-num' }, '0' + layer.order)),
            h('div', { className: 'mc-layer-content' },
              h('header', { className: 'mc-layer-head' },
                h('span', { className: 'mc-layer-badge', style: avatarBg(idx), 'aria-hidden': 'true' }, h(PixelPerson, { idx: idx, mood: mood })),
                h('div', { className: 'mc-layer-titles' },
                  h('div', { className: 'mc-layer-title-row' },
                    h('h3', null, translate(layer.labelKey)),
                    h('span', { className: 'mc-layer-role' }, translate(layer.hintKey))),
                  h('span', { className: 'mc-layer-detail', title: stage.detail || '' }, stage.detail || translate('stageWaiting'))),
                h('span', { className: 'mc-layer-state' }, h(Chip, { tone: tone }, translate(stage.stateLabelKey || 'tPending')))),
              h('div', { className: 'mc-layer-body' }, body),
              layer.handoffKey ? h('div', { className: 'mc-layer-handoff', 'aria-hidden': 'true' },
                h('span', { className: 'mc-layer-arrow' }, '↓'),
                h('span', null, translate(layer.handoffKey))) : null));
        }));
    }

    function ProfileEditor(props) {
      const draft = props.draft;
      const set = props.onChange;
      const models = props.models || [];
      const providerModels = (models.find(p => p.provider === draft.provider) || {}).models || [];
      const providerKnown = models.some(p => p.provider === draft.provider);
      const upd = (key, value) => set(Object.assign({}, draft, { [key]: value }));
      return h('section', { className: 'mc-editor', 'aria-label': translate(draft.id ? 'edit' : 'addProfile') },
        h(SectionTitle, null, translate('identity')),
        h('div', { className: 'mc-editor-grid' },
          h(Field, { label: translate('name') }, h('input', { className: 'mc-input', value: draft.name, onChange: e => upd('name', e.target.value), placeholder: translate('phName') })),
          h(Field, { label: translate('id') }, h('input', { className: 'mc-input', value: draft.id, onChange: e => upd('id', e.target.value), placeholder: translate('phAuto') })),
          h(Field, { label: translate('provider') }, h('select', { className: 'mc-input', value: draft.provider, onChange: e => upd('provider', e.target.value) },
            h('option', { value: '' }, translate('inherit')),
            draft.provider && !providerKnown ? h('option', { value: draft.provider }, draft.provider) : null,
            models.map(p => h('option', { key: p.provider, value: p.provider }, p.provider)))),
          h(Field, { label: translate('model') }, h('input', { className: 'mc-input', value: draft.model, list: 'mc-model-list', onChange: e => upd('model', e.target.value), placeholder: translate('phModelId') }),
            h('datalist', { id: 'mc-model-list' }, providerModels.map(m => h('option', { key: m.id, value: m.id }, m.label || m.id)))),
          h(Field, { label: translate('effort') }, h('input', { className: 'mc-input', value: draft.reasoningEffort, list: 'mc-effort-list', onChange: e => upd('reasoningEffort', e.target.value), placeholder: translate('phOptional') }),
            h('datalist', { id: 'mc-effort-list' }, ['low', 'medium', 'high'].map(x => h('option', { key: x, value: x })))),
        ),
        h('p', { className: 'mc-hint' }, props.modelsError && models.length === 0 ? translate('modelsUnavailable') : translate('modelsHint')),
        h('p', { className: 'mc-hint mc-hint-accent' }, translate('addModelHint')),
        h(SectionTitle, null, translate('behavior')),
        h(Field, { label: translate('strengths') }, h('textarea', { className: 'mc-input mc-textarea', rows: 3, value: draft.strengthsText, onChange: e => upd('strengthsText', e.target.value) })),
        h(Field, { label: translate('avoid') }, h('textarea', { className: 'mc-input mc-textarea', rows: 3, value: draft.avoidText, onChange: e => upd('avoidText', e.target.value) })),
        h('div', { className: 'mc-editor-grid' },
          h(Field, { label: translate('skills') }, h('textarea', { className: 'mc-input mc-textarea', rows: 2, value: draft.skillsText, onChange: e => upd('skillsText', e.target.value) })),
          h(Field, { label: translate('denyTools') }, h('textarea', { className: 'mc-input mc-textarea', rows: 2, value: draft.denyToolsText, onChange: e => upd('denyToolsText', e.target.value) })),
        ),
        h(SectionTitle, null, translate('guidance')),
        h(Field, { label: translate('reference') }, h('textarea', { className: 'mc-input mc-textarea', rows: 3, value: draft.reference, onChange: e => upd('reference', e.target.value) })),
        h(Field, { label: translate('notes') }, h('textarea', { className: 'mc-input mc-textarea', rows: 2, value: draft.notes, onChange: e => upd('notes', e.target.value) })),
        h('div', { className: 'mc-editor-actions' },
          h(Button, { disabled: props.busy, onClick: props.onCancel }, translate('cancel')),
          h(Button, { kind: 'primary', disabled: props.busy, onClick: props.onSave }, translate('save'))),
      );
    }

    function draftFromProfile(p) {
      const src = p || {};
      return {
        id: src.id || '', name: src.name || '', provider: src.provider || '', model: src.model || '',
        reasoningEffort: src.reasoningEffort || '', reference: src.reference || '', notes: src.notes || '',
        strengthsText: arrayToLines(src.strengths), avoidText: arrayToLines(src.avoid),
        skillsText: arrayToLines(src.skills), denyToolsText: arrayToLines(src.denyTools),
      };
    }
    function profileFromDraft(d) {
      return {
        id: d.id.trim() || undefined, name: d.name.trim(), provider: d.provider.trim(), model: d.model.trim(),
        reasoningEffort: d.reasoningEffort.trim(), reference: d.reference.trim(), notes: d.notes.trim(),
        strengths: linesToArray(d.strengthsText, false), avoid: linesToArray(d.avoidText, false),
        skills: linesToArray(d.skillsText, true), denyTools: linesToArray(d.denyToolsText, true),
      };
    }

    const taskKeyOf = t => (t && t.route && t.route !== 'inherit-planner') ? String(t.route) : (t && t.profile ? 'profile:' + t.profile : 'inherit');

    function TaskRow(props) {
      const t = props.task;
      const meta = statusMeta(TASK_STATUS, t.status);
      const status = t.status || 'pending';
      const key = taskKeyOf(t);
      const idx = personaIndex(t.profile || key, t.profile);
      const look = { pal: PERSON_LOOKS[idx].pal };
      const pal = typeof props.palette === 'number' ? props.palette : look.pal;
      const routeText = t.route && t.route !== 'inherit-planner' ? t.route : (t.profile ? 'profile:' + t.profile : translate('inherit'));
      const mood = status === 'running' ? 'running' : status === 'done' ? 'done' : status === 'failed' ? 'failed' : status === 'skipped' ? 'skipped' : 'idle';
      const speechKey = status === 'running' ? 'sayRunning' : status === 'done' ? 'sayDone' : status === 'failed' ? 'sayFailed' : status === 'skipped' ? 'saySkipped' : 'sayPending';
      return h('article', { className: 'mc-task mc-task-' + status + ' mc-pal-' + pal },
        h('div', { className: 'mc-task-head' },
          h('div', { className: 'mc-task-person' },
            h('span', { className: 'mc-avatar mc-task-avatar', style: avatarBg(idx), 'aria-hidden': 'true' }, h(PixelPerson, { idx, mood })),
            h('span', { className: 'mc-person-name' }, translate('pname' + idx))),
          h('div', { className: 'mc-task-info' },
            h('div', { className: 'mc-task-line' },
              h('h3', { className: 'mc-task-title' }, display(t.title)),
              h('code', { className: 'mc-task-id' }, t.id)),
            h('p', { className: 'mc-bubble mc-bubble-' + status }, translate(speechKey)),
            h('div', { className: 'mc-task-meta' },
              h('span', { className: 'mc-route-chip', title: translate('route') + ': ' + routeText }, h('span', { className: 'mc-route-dot', 'aria-hidden': 'true' }), routeText),
              t.dependsOn && t.dependsOn.length ? h('span', { className: 'mc-task-deps' }, translate('deps') + ': ' + t.dependsOn.join(', ')) : null,
              t.consults ? h('span', { className: 'mc-task-consults', title: translate('consults') }, translate('consults') + ': ' + t.consults) : null),
            h(PixelBar, { status, cells: 24, label: translate('progress') + ' · ' + display(t.title) })),
          h('div', { className: 'mc-task-side' },
            h(Chip, { tone: meta[1] }, meta[0]),
            status === 'done' ? h('span', { className: 'mc-task-pct' }, '100%') : null)),
        t.error ? h('p', { className: 'mc-task-error' }, t.error) : null,
        t.consultLog && t.consultLog.length ? h('details', { className: 'mc-task-result' }, h('summary', null, translate('consultLog')), h('pre', null, t.consultLog.map((c) => '#' + c.round + ' Q: ' + c.question + '\nA: ' + c.guidance).join('\n\n'))) : null,
        t.result ? h('details', { className: 'mc-task-result' }, h('summary', null, translate('result')), h('pre', null, t.result)) : null,
      );
    }

    function ProfileCard(props) {
      const p = props.profile;
      const routeText = p.provider && p.model ? p.provider + '/' + p.model : translate('inherit');
      const idx = personaIndex(p.id || p.name || 'profile', p.id || p.name);
      const look = modelLook(p.id || p.name || 'profile', p.id || p.name);
      return h('article', { className: 'mc-profile mc-pal-' + look.pal },
        h('div', { className: 'mc-profile-head' },
          h('span', { className: 'mc-avatar mc-profile-avatar', style: avatarBg(idx), 'aria-hidden': 'true' }, h(PixelPerson, { idx, mood: 'idle' })),
          h('div', { className: 'mc-profile-id-block' },
            h('div', { className: 'mc-profile-title-row' },
              h('h3', null, display(p.name)),
              h('span', { className: 'mc-persona-chip' }, translate('pname' + idx) + ' · ' + translate('prole' + idx))),
            h('div', { className: 'mc-profile-sub' }, h('code', { className: 'mc-profile-id' }, p.id), h('span', { className: 'mc-route-badge' }, routeText))),
          h('div', { className: 'mc-profile-actions' },
            h(Button, { small: true, disabled: props.busy, onClick: props.onEdit }, translate('edit')),
            h(Button, { small: true, kind: 'danger', disabled: props.busy, onClick: props.onDelete }, translate('delete')))),
        p.strengths && p.strengths.length ? h('div', { className: 'mc-profile-block' },
          h('span', { className: 'mc-field-label' }, translate('strengthsLabel')),
          h('div', { className: 'mc-tags' }, p.strengths.map((s, i) => h(Tag, { key: i, tone: 'good' }, s)))) : null,
        p.avoid && p.avoid.length ? h('div', { className: 'mc-profile-block' },
          h('span', { className: 'mc-field-label' }, translate('avoidLabel')),
          h('div', { className: 'mc-tags' }, p.avoid.map((s, i) => h(Tag, { key: i, tone: 'bad' }, s)))) : null,
        p.skills && p.skills.length ? h('div', { className: 'mc-profile-block' },
          h('span', { className: 'mc-field-label' }, translate('skillsLabel')),
          h('div', { className: 'mc-tags' }, p.skills.map((s, i) => h(Tag, { key: i, tone: 'brand' }, s)))) : null,
        p.reference ? h('div', { className: 'mc-profile-block' },
          h('span', { className: 'mc-field-label' }, translate('referenceLabel')),
          h('p', { className: 'mc-profile-ref' }, p.reference)) : null,
      );
    }

    const WIRE_APIS = ['openai-completions', 'openai-responses', 'anthropic-messages', 'google-generative-ai'];
    const VERDICT_META = {
      pass: ['verdictPass', 'good'], needs_revision: ['verdictNeedsRevision', 'warn'],
      reject: ['verdictReject', 'bad'], error: ['verdictError', 'bad'],
    };
    const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
    const emptyRouteDraft = () => ({ provider: '', displayName: '', api: 'openai-completions', baseURL: '', apiKey: '', modelsText: '' });
    const routeLabel = r => r && r.provider && r.model ? r.provider + '/' + r.model : translate('crewNone');

    function draftFromCrew(crew) {
      const c = crew || {};
      const cmd = c.commander || null;
      const rv = c.reviewer;
      const revMode = rv === 'commander' ? 'commander' : (rv && typeof rv === 'object' ? 'route' : 'none');
      const revRoute = revMode === 'route' ? rv : null;
      const review = c.review || {};
      return {
        cmdProvider: (cmd && cmd.provider) || '', cmdModel: (cmd && cmd.model) || '', cmdEffort: (cmd && cmd.reasoningEffort) || '',
        revMode, revProvider: (revRoute && revRoute.provider) || '', revModel: (revRoute && revRoute.model) || '', revEffort: (revRoute && revRoute.reasoningEffort) || '',
        reviewEnabled: !!review.enabled, maxRounds: Math.max(1, Math.min(3, Number(review.maxRounds) || 1)), integrate: !!review.integrate,
      };
    }

    function Toggle(props) {
      return h('label', { className: 'mc-toggle' },
        h('input', { type: 'checkbox', checked: !!props.checked, disabled: !!props.disabled, onChange: e => props.onChange(e.target.checked) }),
        h('span', { className: 'mc-toggle-track', 'aria-hidden': 'true' }, h('span', { className: 'mc-toggle-thumb' })),
        h('span', { className: 'mc-toggle-label' }, props.label));
    }

    function RoutePicker(props) {
      const models = props.models || [];
      const providerModels = (models.find(p => p.provider === props.provider) || {}).models || [];
      const providerKnown = models.some(p => p.provider === props.provider);
      return h(React.Fragment, null,
        h(Field, { label: translate('provider') }, h('select', { className: 'mc-input', value: props.provider, onChange: e => props.onChange('provider', e.target.value) },
          h('option', { value: '' }, props.noneLabel || translate('selectProvider')),
          props.provider && !providerKnown ? h('option', { value: props.provider }, props.provider) : null,
          models.map(p => h('option', { key: p.provider, value: p.provider }, p.provider)))),
        props.provider ? h(Field, { label: translate('model') }, h('input', { className: 'mc-input', value: props.model, list: props.listId, onChange: e => props.onChange('model', e.target.value), placeholder: translate('phModelId') }),
          h('datalist', { id: props.listId }, providerModels.map(m => h('option', { key: m.id, value: m.id }, m.label || m.id)))) : null,
        props.provider ? h(Field, { label: translate('effort') }, h('input', { className: 'mc-input', value: props.effort, list: 'mc-cfg-effort-list', onChange: e => props.onChange('effort', e.target.value), placeholder: translate('phOptional') })) : null);
    }

    function ConfigTab(props) {
      const crew = props.crew;
      const models = props.models || [];
      const [draft, setDraft] = useState(() => draftFromCrew(crew));
      const dirtyRef = useRef(false);
      const crewKey = JSON.stringify(crew || null);
      useEffect(() => { if (!dirtyRef.current) setDraft(draftFromCrew(crew)); }, [crewKey]);
      const upd = (key, value) => { dirtyRef.current = true; setDraft(d => Object.assign({}, d, { [key]: value })); };
      const save = async () => { const ok = await props.onSave(draft); if (ok) dirtyRef.current = false; };
      const c = crew || {};
      const rev = c.review || {};
      const revText = c.reviewer === 'commander' ? translate('reviewerCommander') : routeLabel(c.reviewer);
      const revLook = c.reviewer === 'commander' ? 0 : 1;
      return h('section', { className: 'mc-config' },
        h('div', { className: 'mc-tabhead' },
          h('h2', null, translate('config')),
          h('p', null, translate('configSubtitle'))),
        h('div', { className: 'mc-crew-strip' },
          h('div', { className: 'mc-crew-item' },
            h('span', { className: 'mc-crew-item-head' },
              h('span', { className: 'mc-mini-avatar', style: avatarBg(0), 'aria-hidden': 'true' }, h(PixelPerson, { idx: 0, mood: 'idle' })),
              h('span', { className: 'mc-field-label' }, translate('commander'))),
            h('code', { className: 'mc-route-badge' }, routeLabel(c.commander))),
          h('div', { className: 'mc-crew-item' },
            h('span', { className: 'mc-crew-item-head' },
              h('span', { className: 'mc-mini-avatar', style: avatarBg(revLook), 'aria-hidden': 'true' }, h(PixelPerson, { idx: revLook, mood: 'idle' })),
              h('span', { className: 'mc-field-label' }, translate('reviewer'))),
            h('code', { className: 'mc-route-badge' }, revText)),
          h('div', { className: 'mc-crew-item' },
            h('span', { className: 'mc-crew-item-head' },
              h('span', { className: 'mc-mini-avatar', style: avatarBg(6), 'aria-hidden': 'true' }, h(PixelPerson, { idx: 6, mood: 'idle' })),
              h('span', { className: 'mc-field-label' }, translate('reviewSettings'))),
            h('span', { className: 'mc-hint' }, rev.enabled ? translate('reviewOn') : translate('reviewOff')))),
        h('div', { className: 'mc-card' },
          h(SectionTitle, null, translate('commander')),
          h('div', { className: 'mc-editor-grid' },
            h(RoutePicker, { models, provider: draft.cmdProvider, model: draft.cmdModel, effort: draft.cmdEffort, listId: 'mc-cmd-model-list', noneLabel: translate('commanderNone'), onChange: (k, v) => upd('cmd' + cap(k), v) })),
          h('p', { className: 'mc-hint' }, props.modelsError && models.length === 0 ? translate('modelsUnavailable') : translate('modelsHint')),
          h(SectionTitle, null, translate('reviewer')),
          h(Field, { label: translate('reviewer') }, h('select', { className: 'mc-input', value: draft.revMode, onChange: e => upd('revMode', e.target.value) },
            h('option', { value: 'none' }, translate('reviewerNone')),
            h('option', { value: 'commander' }, translate('reviewerCommander')),
            h('option', { value: 'route' }, translate('reviewerCustom')))),
          draft.revMode === 'route' ? h('div', { className: 'mc-editor-grid' },
            h(RoutePicker, { models, provider: draft.revProvider, model: draft.revModel, effort: draft.revEffort, listId: 'mc-rev-model-list', noneLabel: translate('selectProvider'), onChange: (k, v) => upd('rev' + cap(k), v) })) : null,
          h(SectionTitle, null, translate('reviewSettings')),
          h('div', { className: 'mc-config-toggles' },
            h(Toggle, { label: translate('reviewEnabled'), checked: draft.reviewEnabled, onChange: v => upd('reviewEnabled', v) }),
            h(Toggle, { label: translate('integrate'), checked: draft.integrate, onChange: v => upd('integrate', v) })),
          h(Field, { label: translate('maxRounds') }, h('select', { className: 'mc-input mc-rounds', value: String(draft.maxRounds), onChange: e => upd('maxRounds', Number(e.target.value)) },
            [1, 2, 3].map(n => h('option', { key: n, value: String(n) }, String(n))))),
          h('div', { className: 'mc-editor-actions' },
            h(Button, { kind: 'primary', disabled: props.busy, onClick: save }, translate('save')))),
        h('datalist', { id: 'mc-cfg-effort-list' }, ['low', 'medium', 'high'].map(x => h('option', { key: x, value: x }))));
    }

    function ModelRouteCard(props) {
      const p = props.route;
      const models = safeArray(p.models);
      const look = modelLook(p.provider || p.displayName || 'provider');
      const idx = look.person;
      return h('article', { className: 'mc-model-card mc-pal-' + look.pal },
        h('div', { className: 'mc-model-head' },
          h('span', { className: 'mc-avatar mc-model-avatar', style: avatarBg(idx), 'aria-hidden': 'true' }, h(PixelPerson, { idx, mood: 'idle' })),
          h('div', { className: 'mc-model-id-block' },
            h('h3', null, display(p.displayName || p.provider)),
            h('span', { className: 'mc-persona-chip' }, translate('pname' + idx) + ' · ' + translate('prole' + idx)),
            h('div', { className: 'mc-profile-sub' }, h('code', { className: 'mc-profile-id' }, p.provider), p.declared ? h(Tag, { tone: 'brand' }, translate('customTag')) : null)),
          h('div', { className: 'mc-profile-actions' },
            h(Chip, { tone: p.hasCredential ? 'good' : 'muted' }, p.hasCredential ? translate('keySet') : translate('noKey')),
            p.declared ? h(Button, { small: true, kind: 'danger', disabled: props.busy, onClick: props.onRemove }, translate('remove')) : null)),
        h('div', { className: 'mc-model-meta' },
          p.baseURL ? h('span', { className: 'mc-route-badge', title: translate('baseUrl') }, p.baseURL) : null,
          p.api ? h(Tag, { tone: 'neutral' }, p.api) : null),
        models.length ? h('div', { className: 'mc-tags' }, models.map((m, i) => h(Tag, { key: m.id || i, tone: 'neutral' }, m.label ? (m.id + ' · ' + m.label) : m.id))) : null);
    }

    function ModelsTab(props) {
      const manage = props.manage;
      const [draft, setDraft] = useState(emptyRouteDraft);
      const [discovering, setDiscovering] = useState(false);
      const upd = (key, value) => setDraft(d => Object.assign({}, d, { [key]: value }));
      const providers = safeArray(manage && manage.providers);
      const unavailable = !!props.manageError || (manage && manage.available === false);
      const discover = async () => {
        setDiscovering(true);
        try { const ids = await props.onDiscover(draft); if (ids) upd('modelsText', ids.join('\n')); }
        finally { setDiscovering(false); }
      };
      const add = async () => { const ok = await props.onAdd(draft); if (ok) setDraft(emptyRouteDraft()); };
      return h('section', { className: 'mc-models' },
        h('div', { className: 'mc-tabhead mc-tabhead-row' },
          h('div', null, h('h2', null, translate('models')), h('p', null, translate('modelsSubtitle'))),
          h(Button, { disabled: props.busy || props.manageLoading, onClick: props.onRefresh }, translate('refresh'))),
        unavailable ? h('div', { className: 'mc-stale', role: 'status' },
          h('span', null, translate('modelsManageUnavailable')),
          props.manageError ? h('span', { className: 'mc-hint' }, props.manageError) : null) : null,
        !unavailable ? h(React.Fragment, null,
          h('div', { className: 'mc-card mc-add-route' },
            h(SectionTitle, null, translate('addRoute')),
            h('div', { className: 'mc-editor-grid' },
              h(Field, { label: translate('provider') }, h('input', { className: 'mc-input', value: draft.provider, onChange: e => upd('provider', e.target.value), placeholder: translate('phProvider') })),
              h(Field, { label: translate('displayName') }, h('input', { className: 'mc-input', value: draft.displayName, onChange: e => upd('displayName', e.target.value), placeholder: translate('phOptional') })),
              h(Field, { label: translate('apiProtocol') }, h('select', { className: 'mc-input', value: draft.api, onChange: e => upd('api', e.target.value) },
                WIRE_APIS.map(a => h('option', { key: a, value: a }, a)))),
              h(Field, { label: translate('baseUrl') }, h('input', { className: 'mc-input', value: draft.baseURL, onChange: e => upd('baseURL', e.target.value), placeholder: translate('phBaseUrl') })),
              h(Field, { label: translate('apiKey') }, h('input', { className: 'mc-input', type: 'password', autoComplete: 'new-password', value: draft.apiKey, onChange: e => upd('apiKey', e.target.value), placeholder: translate('phOptional') }))),
            h('p', { className: 'mc-hint' }, translate('apiKeyHint')),
            h(Field, { label: translate('modelsList') }, h('textarea', { className: 'mc-input mc-textarea', rows: 4, value: draft.modelsText, onChange: e => upd('modelsText', e.target.value) })),
            h('div', { className: 'mc-editor-actions' },
              h(Button, { disabled: props.busy || discovering, onClick: discover }, discovering ? translate('discovering') : translate('discover')),
              h(Button, { kind: 'primary', disabled: props.busy || discovering, onClick: add }, translate('save')))),
          props.manageLoading && !manage ? h('div', { className: 'mc-loading', role: 'status' }, h('span', { className: 'mc-spinner', 'aria-hidden': 'true' }), translate('loading')) :
            providers.length === 0 ? h(EmptyState, { title: translate('emptyModelsTitle'), body: translate('emptyModelsBody') }) :
              h('div', { className: 'mc-model-grid' }, providers.map(p => h(ModelRouteCard, { key: p.provider, route: p, busy: props.busy, onRemove: () => props.onRemove(p.provider) })))) : null);
    }

    function ReviewPanel(props) {
      const r = props.review || {};
      const byCommander = !!props.byCommander;
      const idx = byCommander ? 0 : 1;
      const meta = VERDICT_META[r.verdict] || [null, 'muted'];
      const label = meta[0] ? translate(meta[0]) : display(r.verdict);
      const mood = r.verdict === 'pass' ? 'done' : (r.verdict === 'reject' || r.verdict === 'error' ? 'failed' : 'idle');
      const sayKey = r.verdict === 'pass' ? 'sayReviewPass' : r.verdict === 'needs_revision' ? 'sayReviewRevise' : r.verdict === 'reject' ? 'sayReviewReject' : r.verdict === 'error' ? 'sayReviewError' : null;
      return h('article', { className: 'mc-review mc-review-' + (r.verdict || 'none') },
        h('div', { className: 'mc-review-body' },
          h('span', { className: 'mc-avatar mc-review-avatar mc-pal-' + (byCommander ? '1' : '2'), style: avatarBg(idx), 'aria-hidden': 'true' }, h(PixelPerson, { idx: idx, mood })),
          h('div', { className: 'mc-review-main' },
            h('div', { className: 'mc-review-title-row' },
              h('span', { className: 'mc-person-name' }, translate('pname' + idx) + ' · ' + translate('prole' + idx)),
              sayKey ? h('span', { className: 'mc-bubble mc-bubble-' + mood }, translate(sayKey)) : null),
            h('div', { className: 'mc-review-head' },
              h('h3', null, translate('reviewTitle')),
              byCommander ? h('span', { className: 'mc-route-badge' }, translate('stageReviewSelf')) : null,
              h(Chip, { tone: meta[1] }, label),
              r.round != null ? h('span', { className: 'mc-route-badge' }, translate('round') + ' ' + r.round) : null,
              r.route ? h('span', { className: 'mc-route-badge', title: translate('route') }, String(r.route)) : null),
            r.reviewedAt ? h('p', { className: 'mc-hint' }, translate('reviewedAt') + ': ' + r.reviewedAt) : null,
            r.text ? h('details', { className: 'mc-review-text' }, h('summary', null, translate('reviewNotes')), h('pre', null, r.text)) : null)));
    }

    function IntegrationCard(props) {
      return h('article', { className: 'mc-review mc-integration' },
        h('div', { className: 'mc-review-body' },
          h('span', { className: 'mc-avatar mc-review-avatar mc-pal-1', style: avatarBg(0), 'aria-hidden': 'true' }, h(PixelPerson, { idx: 0, mood: 'done' })),
          h('div', { className: 'mc-review-main' },
            h('div', { className: 'mc-review-title-row' },
              h('span', { className: 'mc-person-name' }, translate('pname0') + ' · ' + translate('prole0')),
              h('span', { className: 'mc-bubble mc-bubble-done' }, translate('sayIntegrate'))),
            h('div', { className: 'mc-review-head' }, h('h3', null, translate('integrationTitle'))),
            h('pre', { className: 'mc-integration-text' }, props.text))));
    }

    function TemplateCard(props) {
      const t = props.template || {};
      const tasks = safeArray(t.tasks);
      const idx = personaIndex(t.id || t.name || 'template');
      const look = modelLook(t.id || t.name || 'template');
      const apply = () => { if (props.busy) return; props.onApply(); };
      const onKeyDown = (e) => { if (e.key === 'Enter') { e.preventDefault(); apply(); } };
      return h('article', {
        className: 'mc-template mc-pal-' + look.pal, tabIndex: 0, role: 'group', onKeyDown,
        'aria-label': display(t.nameZh || t.name),
      },
        h('div', { className: 'mc-template-head' },
          h('span', { className: 'mc-avatar mc-template-avatar', style: avatarBg(idx), 'aria-hidden': 'true' }, h(PixelPerson, { idx, mood: 'idle' })),
          h('div', { className: 'mc-template-title' },
            h('h3', null, display(t.nameZh || t.name)),
            h('span', { className: 'mc-template-count' }, tasks.length + ' ' + translate('taskCount')))),
        h('p', { className: 'mc-template-desc' }, display(t.descriptionZh || t.description)),
        h('div', { className: 'mc-template-actions' },
          h(Button, { small: true, kind: 'primary', disabled: props.busy, onClick: apply }, translate('apply'))));
    }

    function HistoryRow(props) {
      const it = props.item || {};
      const meta = statusMeta(RUN_STATUS, it.status);
      const sum = it.summary || {};
      const shortId = String(it.runId || '');
      const code = shortId.length > 8 ? shortId.slice(0, 8) : (shortId || null);
      const hasFailures = (Number(sum.failed) || 0) > 0 || (Number(sum.skipped) || 0) > 0;
      const canRetry = !!props.canRetry && hasFailures;
      return h('article', { className: 'mc-history-row' },
        h('code', { className: 'mc-history-id', title: display(it.runId) }, display(code)),
        h(Chip, { tone: meta[1] }, meta[0]),
        h('span', { className: 'mc-history-goal', title: display(it.goal) }, display(it.goal)),
        h('span', { className: 'mc-history-time' }, display(it.startedAt)),
        canRetry ? h(Button, { small: true, disabled: props.busy || props.running, onClick: props.onRetry, title: translate('retryFailed') }, translate('retryFailed')) : null);
    }

    function CrewPage() {
      const sessionId = useCurrentSessionId();
      const [data, setData] = useState(null);
      const [loadError, setLoadError] = useState('');
      const [loading, setLoading] = useState(true);
      const [tab, setTab] = useState('run');
      const [models, setModels] = useState([]);
      const [modelsError, setModelsError] = useState(false);
      const [busy, setBusy] = useState(false);
      const [notice, setNotice] = useState('');
      const [editing, setEditing] = useState(null);
      const [goalText, setGoalText] = useState('');
      const [templates, setTemplates] = useState([]);
      const [manage, setManage] = useState(null);
      const [manageError, setManageError] = useState('');
      const [manageLoading, setManageLoading] = useState(false);
      const [now, setNow] = useState(() => Date.now());
      const seqRef = useRef(0);
      const noticeTimerRef = useRef(null);
      useEffect(() => () => { if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current); }, []);

      const load = useCallback(async (silent) => {
        const seq = ++seqRef.current;
        if (!silent) setLoading(true);
        try {
          const url = API + '/state' + (sessionId ? ('?session=' + encodeURIComponent(sessionId)) : '');
          const value = await requestJson(url);
          if (seq !== seqRef.current) return;
          setData(value); setLoadError('');
        } catch (e) {
          if (seq === seqRef.current) setLoadError(String((e && e.message) || e));
        } finally {
          if (seq === seqRef.current) setLoading(false);
        }
      }, [sessionId]);

      const loadModels = useCallback(async () => {
        try { const v = await requestJson(API + '/models'); setModels(safeArray(v && v.providers)); setModelsError(false); }
        catch (_) { setModelsError(true); }
      }, []);
      useEffect(() => { load(false); loadModels(); }, [load, loadModels]);
      const loadManage = useCallback(async () => {
        setManageLoading(true);
        try { const v = await requestJson(API + '/models-manage'); setManage(v); setManageError(''); }
        catch (e) { setManage(null); setManageError(String((e && e.message) || e)); }
        finally { setManageLoading(false); }
      }, []);
      useEffect(() => { if (tab === 'models') loadManage(); }, [tab, loadManage]);
      const loadTemplates = useCallback(async () => {
        try { const v = await requestJson(API + '/templates'); setTemplates(safeArray(v && v.templates)); }
        catch (_) { /* keep the last cached templates */ }
      }, []);
      useEffect(() => { if (tab === 'run') loadTemplates(); }, [tab, loadTemplates]);
      const runStatus = data && data.run && data.run.status;
      const running = runStatus === 'running' || runStatus === 'planning' || runStatus === 'reviewing';
      useEffect(() => {
        if (!sessionId) return undefined;
        const t = setInterval(() => load(true), running ? 4000 : 15000);
        return () => clearInterval(t);
      }, [running, load, sessionId]);
      useEffect(() => {
        if (!running) return undefined;
        setNow(Date.now());
        const tick = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(tick);
      }, [running]);

      const flash = msg => { setNotice(msg); if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current); noticeTimerRef.current = setTimeout(() => setNotice(''), 3500); };
      const requireSession = () => { if (!sessionId) { flash(translate('needSession')); return false; } return true; };

      const doRun = async () => {
        if (!requireSession()) return;
        setBusy(true);
        try {
          const body = { sessionId };
          const goal = goalText.trim();
          if (goal) body.goal = goal;
          await postJson(API + '/run', body); flash(translate('started')); await load(true);
        }
        catch (e) { flash(translate('actionFailed') + ' ' + String((e && e.message) || e)); }
        finally { setBusy(false); }
      };
      const doStop = async () => {
        if (!requireSession()) return;
        setBusy(true);
        try { const res = await postJson(API + '/stop', { sessionId }); flash(res && res.stopped === false ? translate('nothingRunning') : translate('stoppedMsg')); await load(true); }
        catch (e) { flash(translate('actionFailed') + ' ' + String((e && e.message) || e)); }
        finally { setBusy(false); }
      };
      const doAutoPlan = async () => {
        if (!requireSession()) return;
        const goal = goalText.trim();
        if (!goal) { flash(translate('goalRequired')); return; }
        setBusy(true);
        try { await postJson(API + '/run', { sessionId, autoPlan: true, goal }); flash(translate('started')); await load(true); }
        catch (e) { flash(translate('actionFailed') + ' ' + String((e && e.message) || e)); }
        finally { setBusy(false); }
      };
      const doApplyTemplate = async (templateId) => {
        if (!requireSession()) return;
        setBusy(true);
        try {
          await postJson(API + '/plan', { sessionId, workspace: data && data.workspace, goal: goalText, template: templateId });
          flash(translate('templateApplied')); await load(true);
        }
        catch (e) { flash(translate('templateApplyFailed') + ' ' + String((e && e.message) || e)); }
        finally { setBusy(false); }
      };
      const doRetryFailed = async () => {
        if (!requireSession()) return;
        setBusy(true);
        try {
          await postJson(API + '/run', { sessionId, workspace: data && data.workspace, retryFailed: true });
          flash(translate('retryStarted')); await load(true);
        }
        catch (e) { flash(translate('actionFailed') + ' ' + String((e && e.message) || e)); }
        finally { setBusy(false); }
      };
      const saveCrew = async (draft) => {
        const buildRoute = (provider, model, effort) => {
          const p = String(provider || '').trim(); const m = String(model || '').trim();
          if (!p && !m) return null;
          if (!p || !m) { flash(translate('routeRequired')); return undefined; }
          const r = { provider: p, model: m }; const e = String(effort || '').trim(); if (e) r.reasoningEffort = e; return r;
        };
        const commander = buildRoute(draft.cmdProvider, draft.cmdModel, draft.cmdEffort);
        if (commander === undefined) return false;
        let reviewer = null;
        if (draft.revMode === 'commander') reviewer = 'commander';
        else if (draft.revMode === 'route') { reviewer = buildRoute(draft.revProvider, draft.revModel, draft.revEffort); if (reviewer === undefined) return false; }
        const crew = { commander, reviewer, review: { enabled: !!draft.reviewEnabled, maxRounds: Math.max(1, Math.min(3, Number(draft.maxRounds) || 1)), integrate: !!draft.integrate } };
        setBusy(true);
        try {
          await postJson(API + '/crew', { sessionId, workspace: data && data.workspace, crew });
          flash(translate('crewSaved')); await load(true); return true;
        } catch (e) { flash(translate('actionFailed') + ' ' + String((e && e.message) || e)); return false; }
        finally { setBusy(false); }
      };
      const doDiscover = async (draft) => {
        const baseURL = String(draft.baseURL || '').trim();
        if (!baseURL) { flash(translate('baseUrlRequired')); return null; }
        setBusy(true);
        try {
          const body = { op: 'discover', baseURL, api: draft.api };
          if (String(draft.provider || '').trim()) body.provider = String(draft.provider).trim();
          if (draft.apiKey) body.apiKey = draft.apiKey;
          const res = await postJson(API + '/models-manage', body);
          const ids = safeArray(res && res.models).map(m => m && m.id).filter(Boolean);
          flash(translate('discoverDone') + ' ' + ids.length);
          return ids;
        } catch (e) { flash(translate('actionFailed') + ' ' + String((e && e.message) || e)); return null; }
        finally { setBusy(false); }
      };
      const doAdd = async (draft) => {
        const provider = String(draft.provider || '').trim();
        const baseURL = String(draft.baseURL || '').trim();
        const modelIds = linesToArray(draft.modelsText, false);
        if (!provider) { flash(translate('providerRequired')); return false; }
        if (!baseURL) { flash(translate('baseUrlRequired')); return false; }
        if (modelIds.length === 0) { flash(translate('modelsRequired')); return false; }
        setBusy(true);
        try {
          const body = { op: 'add', provider, api: draft.api, baseURL, models: modelIds };
          if (String(draft.displayName || '').trim()) body.displayName = String(draft.displayName).trim();
          if (draft.apiKey) body.apiKey = draft.apiKey;
          await postJson(API + '/models-manage', body);
          flash(translate('routeAdded'));
          await loadManage(); loadModels();
          return true;
        } catch (e) { flash(translate('actionFailed') + ' ' + String((e && e.message) || e)); return false; }
        finally { setBusy(false); }
      };
      const doRemove = async (provider) => {
        if (!window.confirm(translate('confirmRemoveRoute'))) return;
        setBusy(true);
        try {
          await postJson(API + '/models-manage', { op: 'remove', provider });
          flash(translate('routeRemoved'));
          await loadManage(); loadModels();
        } catch (e) { flash(translate('actionFailed') + ' ' + String((e && e.message) || e)); }
        finally { setBusy(false); }
      };
      const saveProfile = async () => {
        if (!editing) return;
        const profile = profileFromDraft(editing);
        if (!profile.name) { flash(translate('nameRequired')); return; }
        setBusy(true);
        try {
          await postJson(API + '/profile', { sessionId, workspace: data && data.workspace, profile });
          flash(translate('saved')); setEditing(null); await load(true);
        } catch (e) { flash(translate('actionFailed') + ' ' + String((e && e.message) || e)); }
        finally { setBusy(false); }
      };
      const removeProfile = async (id) => {
        if (!window.confirm(translate('confirmDelete'))) return;
        setBusy(true);
        try {
          await postJson(API + '/profile', { sessionId, workspace: data && data.workspace, op: 'remove', id });
          flash(translate('deleted')); if (editing && editing.id === id) setEditing(null); await load(true);
        } catch (e) { flash(translate('actionFailed') + ' ' + String((e && e.message) || e)); }
        finally { setBusy(false); }
      };

      const profiles = safeArray(data && data.profiles);
      const history = safeArray(data && data.history);
      const plan = data && data.plan;
      const run = data && data.run;
      const crew = (data && data.crew) || null;
      const hasCommander = !!(crew && crew.commander);
      const runTasks = run ? safeArray(run.tasks) : (plan ? safeArray(plan.tasks).map(t => Object.assign({}, t, { status: 'pending' })) : []);
      const runMeta = run ? statusMeta(RUN_STATUS, run.status) : null;
      const statusCounts = { pending: 0, running: 0, done: 0, failed: 0, skipped: 0 };
      runTasks.forEach(t => { const s = (t && t.status) || 'pending'; if (statusCounts[s] != null) statusCounts[s] += 1; });
      const rawSummary = (run && run.summary) || {};
      const summary = {
        done: Number(rawSummary.done) || statusCounts.done,
        failed: Number(rawSummary.failed) || statusCounts.failed,
        skipped: Number(rawSummary.skipped) || statusCounts.skipped,
      };
      const totalCount = runTasks.length;
      const finishedCount = (summary.done || 0) + (summary.failed || 0) + (summary.skipped || 0);
      const pct = totalCount ? Math.round((finishedCount / totalCount) * 100) : 0;
      const paletteByKey = {};
      const usedPal = {};
      runTasks.forEach(t => {
        const key = taskKeyOf(t);
        if (paletteByKey[key] != null) return;
        const pIdx = personaIndex(t.profile || key, t.profile);
        let idx = PERSON_LOOKS[pIdx].pal; let tries = 0;
        while (usedPal[idx] && tries < 5) { idx = (idx % 5) + 1; tries += 1; }
        usedPal[idx] = true; paletteByKey[key] = idx;
      });
      let deckStatus = 'pending';
      if (running || statusCounts.running > 0) deckStatus = 'running';
      else if (run && run.status === 'completed') deckStatus = 'done';
      else if (summary.failed > 0 || statusCounts.failed > 0 || (run && (run.status === 'completed-with-errors' || run.status === 'escalated' || run.status === 'failed'))) deckStatus = 'failed';
      else if (totalCount > 0 && finishedCount >= totalCount) deckStatus = summary.done > 0 ? 'done' : 'skipped';
      else if (finishedCount > 0) deckStatus = summary.failed > 0 ? 'failed' : 'pending';

      const header = h('header', { className: 'mc-header' },
        h('div', { className: 'mc-brand' },
          h('span', { className: 'mc-logo mc-pal-1', style: avatarBg(0), 'aria-hidden': 'true' }, h(PixelPerson, { idx: 0, mood: 'idle' })),
          h('div', { className: 'mc-brand-text' },
            h('h1', null, translate('panel')),
            h('span', { className: 'mc-tagline' }, translate('tagline')))),
        h('div', { className: 'mc-header-actions' },
          h('span', { className: 'mc-notice', role: 'status', 'aria-live': 'polite' }, notice),
          h(Button, { disabled: loading, onClick: () => { load(false); loadModels(); loadTemplates(); } }, translate('refresh'))));

      const TAB_ORDER = ['run', 'config', 'models', 'profiles'];
      const tabLabel = { run: translate('run'), config: translate('config'), models: translate('models'), profiles: translate('profiles') };
      const tabCount = { run: totalCount, profiles: profiles.length };
      const onTabKeyDown = (e) => {
        const idx = TAB_ORDER.indexOf(tab);
        let next = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = TAB_ORDER[(idx + 1) % TAB_ORDER.length];
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = TAB_ORDER[(idx - 1 + TAB_ORDER.length) % TAB_ORDER.length];
        else if (e.key === 'Home') next = TAB_ORDER[0];
        else if (e.key === 'End') next = TAB_ORDER[TAB_ORDER.length - 1];
        if (next) { e.preventDefault(); setTab(next); const el = document.getElementById('mc-tab-' + next); if (el) el.focus(); }
      };
      const tabs = h('nav', { className: 'mc-tabs', role: 'tablist', 'aria-label': translate('tablistLabel'), onKeyDown: onTabKeyDown },
        TAB_ORDER.map(key => h('button', {
          key, type: 'button', role: 'tab', id: 'mc-tab-' + key, 'aria-controls': tab === key ? 'mc-panel-' + key : undefined,
          'aria-selected': tab === key, tabIndex: tab === key ? 0 : -1,
          className: 'mc-tab' + (tab === key ? ' mc-tab-active' : ''), onClick: () => setTab(key),
        }, h(TabIcon, { name: key }), h('span', { className: 'mc-tab-label' }, tabLabel[key]), tabCount[key] ? h('span', { className: 'mc-tab-badge' }, String(tabCount[key])) : null)));

      let body;
      if (loading && !data) {
        body = h('div', { className: 'mc-loading', role: 'status' }, h('span', { className: 'mc-spinner', 'aria-hidden': 'true' }), translate('loading'));
      } else if (!data && loadError) {
        body = h('section', { className: 'mc-unavailable', role: 'alert' }, h('p', null, translate('errorLoad')), h('p', { className: 'mc-hint' }, loadError), h(Button, { kind: 'primary', onClick: () => load(false) }, translate('retry')));
      } else if (!sessionId && !(data && data.workspace)) {
        body = h(EmptyState, { title: translate('panel'), body: translate('noSession') });
      } else if (data && data.workspace == null) {
        body = h(EmptyState, { title: translate('panel'), body: translate('noWorkspace') });
      } else if (tab === 'run') {
        const goalShown = display((run && run.goal) || (plan && plan.goal));
        const hero = h('div', { className: 'mc-hero' },
          h('div', { className: 'mc-hero-grid', 'aria-hidden': 'true' }),
          h('div', { className: 'mc-hero-content' },
            h('div', { className: 'mc-hero-goal' },
              h('span', { className: 'mc-eyebrow' }, translate('goal')),
              h('strong', null, goalShown)),
            hasCommander ? h('div', { className: 'mc-commander-row' },
              h('span', { className: 'mc-mini-bot mc-pal-1', 'aria-hidden': 'true' }, h(PixelPerson, { idx: 0, mood: 'idle' })),
              h('span', null, translate('commander') + ': ' + routeLabel(crew && crew.commander))) : null,
            h('div', { className: 'mc-composer' },
              h('input', { className: 'mc-input mc-goal-input', 'aria-label': translate('goalInputLabel'), value: goalText, onChange: e => setGoalText(e.target.value), placeholder: translate('phGoal'), disabled: busy })),
            h('div', { className: 'mc-hero-actions' },
              running ? h(Button, { kind: 'danger', disabled: busy, onClick: doStop }, h('span', { className: 'mc-glyph mc-glyph-stop', 'aria-hidden': 'true' }), translate('stop'))
                : h(React.Fragment, null,
                  hasCommander ? h(Button, { kind: 'primary', disabled: busy || !goalText.trim(), onClick: doAutoPlan, title: translate('autoPlanHint') }, h('span', { className: 'mc-glyph mc-glyph-play', 'aria-hidden': 'true' }), translate('autoPlan')) : null,
                  h(Button, { kind: hasCommander ? 'default' : 'primary', disabled: busy || !plan, onClick: doRun }, translate('start'))),
              hasCommander && !running ? h('span', { className: 'mc-hero-hint' }, translate('autoPlanHint')) : null)),
          h('div', { className: 'mc-hero-art mc-pal-1', style: avatarBg(0) },
            h(PixelPerson, { idx: 0, mood: running ? 'running' : (runMeta && run && run.status === 'completed' ? 'done' : 'idle') }),
            h('span', { className: 'mc-hero-say mc-bubble mc-bubble-' + (running ? 'running' : (runMeta && run && run.status === 'completed' ? 'done' : 'idle')) },
              translate(hasCommander ? (running ? 'sayCommander' : 'sayCommanderIdle') : (running ? 'sayRunning' : 'sayPending')))));
        const liveView = data ? buildCrewView(data, now) : null;
        const theater = liveView && liveView.hasActivity
          ? h(CallTheater, { view: liveView, now: now, busy: busy, onStop: doStop, onRetry: doRetryFailed })
          : null;
        const reviewerSig = c => !c ? '' : c.reviewer === 'commander' ? 'commander' : (c.reviewer && typeof c.reviewer === 'object' ? (c.reviewer.provider || '') + '/' + (c.reviewer.model || '') : '');
        const runFinished = !!(run && run.status && !['planning', 'running', 'reviewing'].includes(run.status));
        const reviewDrift = !!(runFinished && run.crew && reviewerSig(run.crew) !== reviewerSig(crew));
        const rosterIds = [];
        if (profiles.length) {
          profiles.forEach(p => {
            const pid = personaIndex(p.id || p.name || 'profile', p.id || p.name);
            if (rosterIds.indexOf(pid) === -1) rosterIds.push(pid);
          });
        } else {
          [0, 1, 2, 3, 4].forEach(i => rosterIds.push(i));
        }
        const roster = h('section', { className: 'mc-roster', 'aria-label': translate('crewLineup') },
          h('div', { className: 'mc-roster-head' },
            h('h2', null, translate('crewLineup')),
            h('span', { className: 'mc-hint' }, translate('crewLineupHint'))),
          h('div', { className: 'mc-roster-strip' },
            rosterIds.map(i => h('div', { key: i, className: 'mc-mate mc-pal-' + PERSON_LOOKS[i].pal },
              h('span', { className: 'mc-avatar mc-mate-avatar', style: avatarBg(i), 'aria-hidden': 'true' }, h(PixelPerson, { idx: i, mood: 'idle' })),
              h('div', { className: 'mc-mate-info' },
                h('strong', null, translate('pname' + i)),
                h('span', null, translate('prole' + i)))))));
        body = h('section', { className: 'mc-run' },
          hero, theater,
          reviewDrift ? h('div', { className: 'mc-stale mc-review-drift', role: 'status' }, translate('reviewConfigDrift')) : null,
          roster,
          templates.length ? h('section', { className: 'mc-templates', 'aria-label': translate('templatesTitle') },
            h('h3', { className: 'mc-templates-head' }, translate('templatesTitle')),
            h('div', { className: 'mc-template-grid' }, templates.map(t => h(TemplateCard, { key: t.id, template: t, busy, onApply: () => doApplyTemplate(t.id) })))) : null,
          !plan && !run ? h(EmptyState, { title: translate('emptyRunTitle'), body: translate('emptyRunBody') })
            : h(React.Fragment, null,
              !run && plan ? h('p', { className: 'mc-hint' }, translate('noRun')) : null,
              h('div', { className: 'mc-list-head' },
                h('h2', { className: 'mc-list-heading' }, translate('tasksHeading')),
                h('span', { className: 'mc-list-count' }, totalCount + ' ' + translate('taskCount'))),
              h('div', { className: 'mc-task-list' }, runTasks.map(t => h(TaskRow, { key: t.id, task: t, palette: paletteByKey[taskKeyOf(t)] })))),
          run && run.review ? h(ReviewPanel, { review: run.review, byCommander: !!(liveView && liveView.reviewByCommander) }) : null,
          run && run.integration ? h(IntegrationCard, { text: run.integration }) : null,
          h('section', { className: 'mc-history', 'aria-label': translate('historyTitle') },
            h('h3', { className: 'mc-list-heading mc-history-heading' }, translate('historyTitle')),
            history.length === 0
              ? h('p', { className: 'mc-history-empty' }, translate('historyEmpty'))
              : h('div', { className: 'mc-history-list' }, history.map((item, i) => h(HistoryRow, { key: (item && item.runId) || i, item, canRetry: i === 0, busy, running, onRetry: doRetryFailed })))));
      } else if (tab === 'config') {
        body = h(ConfigTab, { crew, models, modelsError, busy, onSave: saveCrew });
      } else if (tab === 'models') {
        body = h(ModelsTab, { manage, manageError, manageLoading, busy, onRefresh: loadManage, onDiscover: doDiscover, onAdd: doAdd, onRemove: doRemove });
      } else {
        body = h('section', { className: 'mc-profiles' },
          h('div', { className: 'mc-tabhead mc-tabhead-row' },
            h('div', null, h('h2', null, translate('profiles')), h('p', null, translate('profilesSubtitle'))),
            h(Button, { kind: 'primary', disabled: busy, onClick: () => { loadModels(); setEditing(draftFromProfile(null)); } }, '+ ' + translate('addProfile'))),
          editing ? h(ProfileEditor, { draft: editing, models, modelsError, busy, onChange: setEditing, onSave: saveProfile, onCancel: () => setEditing(null) }) : null,
          profiles.length === 0 && !editing ? h(EmptyState, { title: translate('emptyProfilesTitle'), body: translate('emptyProfilesBody'), action: h(Button, { kind: 'primary', onClick: () => { loadModels(); setEditing(draftFromProfile(null)); } }, '+ ' + translate('addProfile')) }) :
            h('div', { className: 'mc-profile-grid' }, profiles.map(p => h(ProfileCard, { key: p.id, profile: p, busy, onEdit: () => { loadModels(); setEditing(draftFromProfile(p)); }, onDelete: () => removeProfile(p.id) }))));
      }

      const staleBanner = data && loadError ? h('div', { className: 'mc-stale', role: 'status' }, h('span', null, translate('staleData')), h(Button, { small: true, onClick: () => load(false) }, translate('retry'))) : null;
      return h(React.Fragment, null, h(Styles),
        h('main', { className: 'mc-page', 'data-mc': '' },
          h('div', { className: 'mc-inner' },
            header, tabs,
            data && data.workspace != null ? h('div', { className: 'mc-subbar' }, h('span', { className: 'mc-workspace', title: display(data.workspace) }, translate('workspaceLabel') + ': ' + display(data.workspace))) : null,
            h('div', { className: 'mc-body' }, staleBanner, h('section', { className: 'mc-panel', id: 'mc-panel-' + tab, role: 'tabpanel', 'aria-labelledby': 'mc-tab-' + tab }, body)))));
    }

    const CSS = `
[data-mc].mc-page { --mc-brand:var(--dsw-alias-brand-primary); --mc-ok:var(--dsw-alias-state-success-primary); --mc-no:var(--dsw-alias-state-error-primary); --mc-warn:var(--dsw-alias-state-warn-primary); --mc-ink:var(--dsw-alias-label-primary); --mc-muted:var(--dsw-alias-label-secondary); --mc-line:var(--dsw-alias-border-l1); --mc-line2:var(--dsw-alias-border-l2); --mc-layer:var(--dsw-alias-bg-layer-1); --mc-layer2:var(--dsw-alias-bg-layer-2); --mc-bg:var(--dsw-alias-bg-base); height:100%; min-height:0; flex:1 1 auto; overflow:auto; container-type:inline-size; container-name:modelcrew; padding:0; box-sizing:border-box; color:var(--dsw-alias-label-primary); background:var(--dsw-alias-bg-base); color-scheme:light dark; font-size:13px; line-height:1.55; -webkit-font-smoothing:antialiased; }
[data-mc] * { box-sizing:border-box; }
[data-mc] .mc-inner { width:100%; max-width:1040px; margin:0 auto; padding:18px 20px 30px; display:flex; flex-direction:column; min-height:0; }
[data-mc] .mc-sr-only { position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap; border:0; }
[data-mc] .mc-header { display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; padding-bottom:12px; }
[data-mc] .mc-brand { display:flex; align-items:center; gap:11px; min-width:0; }
[data-mc] .mc-logo { display:inline-flex; align-items:center; justify-content:center; width:42px; height:42px; flex:0 0 auto; border-radius:13px; color:var(--dsw-alias-brand-primary); background:linear-gradient(145deg, color-mix(in srgb, var(--dsw-alias-brand-primary) 24%, var(--dsw-alias-bg-layer-1)), color-mix(in srgb, var(--dsw-alias-brand-primary) 8%, var(--dsw-alias-bg-layer-1))); border:1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 36%, transparent); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--dsw-alias-bg-base) 40%, transparent); }
[data-mc] .mc-brand-text { display:flex; flex-direction:column; gap:1px; min-width:0; }
[data-mc] .mc-brand-text h1 { font-size:17px; font-weight:750; margin:0; letter-spacing:.1px; line-height:1.3; }
[data-mc] .mc-tagline { color:var(--dsw-alias-label-secondary); font-size:11.5px; letter-spacing:.2px; }
[data-mc] .mc-header-actions { display:flex; align-items:center; gap:10px; }
[data-mc] .mc-notice { color:var(--dsw-alias-label-secondary); font-size:12px; }
[data-mc] .mc-tabs { display:flex; gap:4px; padding:4px; align-self:flex-start; position:sticky; top:0; z-index:6; max-width:100%; overflow-x:auto; background:color-mix(in srgb, var(--dsw-alias-bg-layer-1) 94%, var(--dsw-alias-bg-base)); border:1px solid var(--dsw-alias-border-l1); border-radius:13px; }
[data-mc] .mc-tab { display:inline-flex; align-items:center; gap:6px; border:1px solid transparent; background:transparent; color:var(--dsw-alias-label-secondary); padding:6px 13px; border-radius:9px; cursor:pointer; font-size:12.5px; font-weight:600; font-family:inherit; white-space:nowrap; transition:background .15s, color .15s, border-color .15s; }
[data-mc] .mc-tab:hover { color:var(--dsw-alias-label-primary); }
[data-mc] .mc-tab-active { color:var(--dsw-alias-label-primary); background:var(--dsw-alias-bg-base); border-color:color-mix(in srgb, var(--dsw-alias-brand-primary) 34%, var(--dsw-alias-border-l1)); box-shadow:0 1px 2px color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent); }
[data-mc] .mc-tab-active .mc-tab-ico { color:var(--dsw-alias-brand-primary); }
[data-mc] .mc-tab-ico { flex:0 0 auto; }
[data-mc] .mc-tab-badge { min-width:18px; height:18px; padding:0 5px; border-radius:6px; display:inline-flex; align-items:center; justify-content:center; font-size:10px; font-weight:750; background:color-mix(in srgb, var(--dsw-alias-brand-primary) 15%, transparent); color:var(--dsw-alias-label-primary); }
[data-mc] .mc-subbar { display:flex; justify-content:flex-end; margin-top:8px; }
[data-mc] .mc-workspace { display:inline-flex; max-width:100%; color:var(--dsw-alias-label-secondary); font-size:10.5px; background:var(--dsw-alias-bg-layer-1); border:1px solid var(--dsw-alias-border-l1); border-radius:7px; padding:1px 8px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
[data-mc] .mc-body { padding-top:14px; min-height:0; }
[data-mc] .mc-tabhead { margin-bottom:14px; }
[data-mc] .mc-tabhead h2 { font-size:16px; font-weight:750; margin:0; line-height:1.35; }
[data-mc] .mc-tabhead p { color:var(--dsw-alias-label-secondary); font-size:12px; margin:2px 0 0; }
[data-mc] .mc-tabhead-row { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; flex-wrap:wrap; }
[data-mc] .mc-subtitle { color:var(--dsw-alias-label-secondary); font-size:12px; margin:0 0 12px; }
[data-mc] .mc-btn { display:inline-flex; align-items:center; justify-content:center; gap:6px; border:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-layer-1); color:var(--dsw-alias-label-primary); padding:7px 14px; border-radius:10px; cursor:pointer; font-size:12.5px; font-weight:600; font-family:inherit; line-height:1.3; transition:background .15s, border-color .15s, transform .15s; }
[data-mc] .mc-btn:hover:not(:disabled) { border-color:var(--dsw-alias-border-l2); background:var(--dsw-alias-bg-layer-2); }
[data-mc] .mc-btn:active:not(:disabled) { transform:translateY(1px); }
[data-mc] .mc-btn:disabled { opacity:.5; cursor:default; }
[data-mc] .mc-btn-sm { padding:4px 10px; font-size:12px; border-radius:8px; }
[data-mc] .mc-btn-primary { background:linear-gradient(180deg, color-mix(in srgb, var(--dsw-alias-brand-primary) 30%, var(--dsw-alias-bg-layer-1)), color-mix(in srgb, var(--dsw-alias-brand-primary) 17%, var(--dsw-alias-bg-layer-1))); border-color:var(--dsw-alias-brand-primary); font-weight:700; }
[data-mc] .mc-btn-primary:hover:not(:disabled) { background:linear-gradient(180deg, color-mix(in srgb, var(--dsw-alias-brand-primary) 38%, var(--dsw-alias-bg-layer-1)), color-mix(in srgb, var(--dsw-alias-brand-primary) 24%, var(--dsw-alias-bg-layer-1))); border-color:var(--dsw-alias-brand-primary); }
[data-mc] .mc-btn-danger { color:var(--dsw-alias-state-error-primary); border-color:color-mix(in srgb, var(--dsw-alias-state-error-primary) 42%, var(--dsw-alias-border-l1)); }
[data-mc] .mc-btn-danger:hover:not(:disabled) { background:color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, var(--dsw-alias-bg-layer-1)); }
[data-mc] .mc-glyph-play { width:0; height:0; border-style:solid; border-width:4px 0 4px 6px; border-color:transparent transparent transparent currentColor; }
[data-mc] .mc-glyph-stop { width:7px; height:7px; border-radius:1px; background:currentColor; }
[data-mc] .mc-chip { display:inline-flex; align-items:center; gap:6px; padding:3px 10px; border-radius:999px; font-size:11px; font-weight:650; border:1px solid var(--dsw-alias-border-l1); white-space:nowrap; }
[data-mc] .mc-chip-dot { width:6px; height:6px; border-radius:2px; background:var(--dsw-alias-label-secondary); flex:0 0 auto; }
[data-mc] .mc-chip-good { color:var(--dsw-alias-label-primary); background:color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, transparent); border-color:color-mix(in srgb, var(--dsw-alias-state-success-primary) 32%, transparent); }
[data-mc] .mc-chip-good .mc-chip-dot { background:var(--dsw-alias-state-success-primary); }
[data-mc] .mc-chip-warn { color:var(--dsw-alias-label-primary); background:color-mix(in srgb, var(--dsw-alias-state-warn-primary) 13%, transparent); border-color:color-mix(in srgb, var(--dsw-alias-state-warn-primary) 34%, transparent); }
[data-mc] .mc-chip-warn .mc-chip-dot { background:var(--dsw-alias-state-warn-primary); }
[data-mc] .mc-chip-bad { color:var(--dsw-alias-label-primary); background:color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent); border-color:color-mix(in srgb, var(--dsw-alias-state-error-primary) 32%, transparent); }
[data-mc] .mc-chip-bad .mc-chip-dot { background:var(--dsw-alias-state-error-primary); }
[data-mc] .mc-chip-muted { color:var(--dsw-alias-label-secondary); background:var(--dsw-alias-bg-layer-2); }
[data-mc] .mc-tag { display:inline-flex; align-items:center; padding:2px 9px; border-radius:7px; font-size:11px; border:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-primary); }
[data-mc] .mc-tag-good { background:color-mix(in srgb, var(--dsw-alias-state-success-primary) 10%, transparent); border-color:color-mix(in srgb, var(--dsw-alias-state-success-primary) 42%, transparent); }
[data-mc] .mc-tag-bad { background:color-mix(in srgb, var(--dsw-alias-state-error-primary) 9%, transparent); border-color:color-mix(in srgb, var(--dsw-alias-state-error-primary) 42%, transparent); }
[data-mc] .mc-tag-brand { background:color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent); border-color:color-mix(in srgb, var(--dsw-alias-brand-primary) 42%, transparent); }
[data-mc] .mc-tags { display:flex; flex-wrap:wrap; gap:6px; margin-top:5px; }
[data-mc] .mc-loading { display:flex; align-items:center; justify-content:center; gap:10px; color:var(--dsw-alias-label-secondary); padding:40px 8px; }
[data-mc] .mc-spinner { width:16px; height:16px; border-radius:50%; border:2px solid var(--dsw-alias-border-l2); border-top-color:var(--dsw-alias-brand-primary); animation:mc-spin .8s linear infinite; }
@keyframes mc-spin { to { transform:rotate(360deg); } }
@keyframes mc-bob { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-1.5px); } }
@keyframes mc-pb-scan { 0% { opacity:.16; } 32% { opacity:.95; background:var(--mc-pal, var(--dsw-alias-brand-primary)); } 100% { opacity:.16; } }
[data-mc] .mc-empty-state { display:flex; flex-direction:column; align-items:center; text-align:center; gap:8px; padding:40px 16px; border:1px dashed color-mix(in srgb, var(--dsw-alias-border-l1) 85%, var(--dsw-alias-brand-primary)); border-radius:16px; background:color-mix(in srgb, var(--dsw-alias-bg-layer-1) 60%, transparent); }
[data-mc] .mc-empty-icon { display:inline-flex; align-items:center; justify-content:center; width:56px; height:56px; border-radius:16px; color:var(--dsw-alias-brand-primary); background:color-mix(in srgb, var(--dsw-alias-brand-primary) 11%, transparent); border:1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 24%, transparent); margin-bottom:4px; }
[data-mc] .mc-empty-state h3 { font-size:14.5px; font-weight:700; margin:0; }
[data-mc] .mc-empty-state p { color:var(--dsw-alias-label-secondary); font-size:12.5px; margin:0; max-width:380px; }
[data-mc] .mc-empty-state .mc-btn { margin-top:8px; }
[data-mc] .mc-unavailable { padding:18px; border:1px solid var(--dsw-alias-border-l1); border-radius:14px; background:var(--dsw-alias-bg-layer-1); }
[data-mc] .mc-stale { display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; padding:9px 13px; border:1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 45%, transparent); border-radius:11px; color:var(--dsw-alias-label-primary); background:color-mix(in srgb, var(--dsw-alias-state-warn-primary) 9%, transparent); font-size:12px; margin-bottom:12px; }
[data-mc] .mc-hint { color:var(--dsw-alias-label-secondary); font-size:11.5px; margin:5px 0; }
[data-mc] .mc-hint-accent { color:var(--dsw-alias-brand-primary); }
[data-mc] .mc-field { display:flex; flex-direction:column; gap:5px; min-width:0; }
[data-mc] .mc-field-label { color:var(--dsw-alias-label-secondary); font-size:11px; font-weight:650; letter-spacing:.3px; }
[data-mc] .mc-input { border:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-primary); border-radius:10px; padding:8px 10px; font-size:12.5px; font-family:inherit; width:100%; transition:border-color .15s, box-shadow .15s; }
[data-mc] .mc-input:hover { border-color:var(--dsw-alias-border-l2); }
[data-mc] .mc-textarea { resize:vertical; min-height:44px; line-height:1.55; }
[data-mc] .mc-section-title { font-size:10.5px; font-weight:750; letter-spacing:.7px; text-transform:uppercase; color:var(--dsw-alias-label-secondary); margin:4px 0 2px; padding-top:9px; border-top:1px solid var(--dsw-alias-border-l1); }
[data-mc] .mc-section-title:first-child { border-top:0; padding-top:0; margin-top:0; }
[data-mc] .mc-hero { position:relative; overflow:hidden; display:flex; align-items:center; gap:12px; padding:16px 18px; border:1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 30%, var(--dsw-alias-border-l1)); border-radius:18px; background:linear-gradient(135deg, color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, var(--dsw-alias-bg-layer-1)), var(--dsw-alias-bg-layer-1) 64%); margin-bottom:14px; }
[data-mc] .mc-hero-grid { position:absolute; inset:0; pointer-events:none; background-image:linear-gradient(color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent) 1px, transparent 1px); background-size:14px 14px; opacity:.32; }
[data-mc] .mc-hero-content { position:relative; flex:1 1 0; min-width:0; display:flex; flex-direction:column; gap:8px; }
[data-mc] .mc-hero-goal { display:flex; flex-direction:column; gap:2px; min-width:0; }
[data-mc] .mc-eyebrow { font-size:10.5px; font-weight:750; letter-spacing:.8px; text-transform:uppercase; color:var(--dsw-alias-label-secondary); }
[data-mc] .mc-hero-goal strong { font-size:15px; font-weight:750; line-height:1.45; overflow-wrap:anywhere; }
[data-mc] .mc-commander-row { display:flex; align-items:center; gap:8px; flex-wrap:wrap; font-size:11px; color:var(--dsw-alias-label-secondary); }
[data-mc] .mc-mini-bot { display:inline-flex; align-items:center; justify-content:center; width:20px; height:20px; padding:3px; border-radius:6px; background:var(--dsw-alias-bg-base); border:1px solid color-mix(in srgb, var(--mc-pal, var(--dsw-alias-brand-primary)) 30%, transparent); color:var(--mc-pal, var(--dsw-alias-brand-primary)); }
[data-mc] .mc-mini-bot svg { width:100%; height:100%; }
[data-mc] .mc-composer { display:flex; }
[data-mc] .mc-goal-input { width:100%; background:color-mix(in srgb, var(--dsw-alias-bg-base) 80%, transparent); border-radius:11px; padding:9px 11px; }
[data-mc] .mc-goal-input::placeholder { color:var(--dsw-alias-label-secondary); }
[data-mc] .mc-hero-actions { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
[data-mc] .mc-hero-hint { flex:1 1 150px; min-width:130px; color:var(--dsw-alias-label-secondary); font-size:11px; line-height:1.45; }
[data-mc] .mc-hero-art { position:relative; flex:0 0 auto; width:82px; height:82px; padding:12px; border-radius:18px; background:color-mix(in srgb, var(--dsw-alias-bg-base) 68%, transparent); border:1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 28%, transparent); color:var(--dsw-alias-brand-primary); display:flex; align-items:center; justify-content:center; }
[data-mc] .mc-bot { width:100%; height:100%; fill:currentColor; shape-rendering:crispEdges; }
[data-mc] .mc-pal-0 { --mc-pal:var(--dsw-alias-brand-primary); }
[data-mc] .mc-pal-1 { --mc-pal:var(--dsw-alias-state-success-primary); }
[data-mc] .mc-pal-2 { --mc-pal:var(--dsw-alias-state-warn-primary); }
[data-mc] .mc-pal-3 { --mc-pal:color-mix(in srgb, var(--dsw-alias-state-success-primary) 50%, var(--dsw-alias-brand-primary)); }
[data-mc] .mc-pal-4 { --mc-pal:color-mix(in srgb, var(--dsw-alias-state-success-primary) 52%, var(--dsw-alias-state-warn-primary)); }
[data-mc] .mc-pal-5 { --mc-pal:color-mix(in srgb, var(--dsw-alias-state-warn-primary) 62%, var(--dsw-alias-state-error-primary)); }
[data-mc] .mc-deck { border:1px solid var(--dsw-alias-border-l1); border-radius:16px; padding:14px 16px; background:var(--dsw-alias-bg-layer-1); display:flex; flex-direction:column; gap:10px; margin-bottom:14px; }
[data-mc] .mc-deck-head { display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; }
[data-mc] .mc-deck-title { display:flex; align-items:baseline; gap:10px; flex-wrap:wrap; }
[data-mc] .mc-deck-title h2 { margin:0; font-size:13px; font-weight:750; letter-spacing:.2px; }
[data-mc] .mc-deck-pct { font-size:23px; font-weight:800; letter-spacing:-.5px; font-variant-numeric:tabular-nums; color:var(--dsw-alias-brand-primary); line-height:1; }
[data-mc] .mc-deck-side { display:flex; align-items:center; gap:6px; flex-wrap:wrap; }
[data-mc] .mc-deck-hint { margin:0; color:var(--dsw-alias-label-secondary); font-size:11px; }
[data-mc] .mc-deck-stats { display:flex; flex-wrap:wrap; gap:6px; }
[data-mc] .mc-stat { display:inline-flex; align-items:baseline; gap:5px; padding:4px 10px; border-radius:9px; border:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-base); font-size:11px; color:var(--dsw-alias-label-secondary); }
[data-mc] .mc-stat strong { font-size:15px; font-weight:800; color:var(--dsw-alias-label-primary); font-variant-numeric:tabular-nums; line-height:1.2; }
[data-mc] .mc-stat-good strong { color:var(--dsw-alias-state-success-primary); }
[data-mc] .mc-stat-bad strong { color:var(--dsw-alias-state-error-primary); }
[data-mc] .mc-stat-warn strong { color:var(--dsw-alias-state-warn-primary); }
[data-mc] .mc-pb { display:flex; align-items:center; gap:3px; min-width:0; }
[data-mc] .mc-pb-cell { flex:1 1 0; min-width:3px; max-width:12px; height:8px; border-radius:1.5px; background:var(--dsw-alias-bg-layer-2); box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-border-l2) 55%, transparent); }
[data-mc] .mc-pb-big .mc-pb-cell { height:13px; max-width:16px; border-radius:2px; }
[data-mc] .mc-pb-cell.mc-pb-on { background:var(--mc-pal, var(--dsw-alias-brand-primary)); box-shadow:none; }
[data-mc] .mc-pb-cell.mc-pb-bad { background:var(--dsw-alias-state-error-primary); box-shadow:none; }
[data-mc] .mc-pb-running .mc-pb-cell.mc-pb-scan { animation:mc-pb-scan 1.5s linear infinite; }
[data-mc] .mc-screen { flex:0 0 auto; display:inline-flex; align-items:center; justify-content:center; width:42px; height:42px; padding:6px; border-radius:11px; background:color-mix(in srgb, var(--mc-pal, var(--dsw-alias-brand-primary)) 13%, var(--dsw-alias-bg-base)); border:1px solid color-mix(in srgb, var(--mc-pal, var(--dsw-alias-brand-primary)) 34%, transparent); color:var(--mc-pal, var(--dsw-alias-brand-primary)); }
[data-mc] .mc-screen svg { width:100%; height:100%; fill:currentColor; }
[data-mc] .mc-task-running .mc-screen svg { animation:mc-bob 1.1s steps(2, end) infinite; }
[data-mc] .mc-list-head { display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin:2px 0 8px; }
[data-mc] .mc-list-heading { margin:0; font-size:13px; font-weight:750; letter-spacing:.2px; }
[data-mc] .mc-list-count { color:var(--dsw-alias-label-secondary); font-size:11px; }
[data-mc] .mc-task-list { display:flex; flex-direction:column; gap:10px; }
[data-mc] .mc-task { border:1px solid var(--dsw-alias-border-l1); border-radius:14px; padding:12px 14px; background:var(--dsw-alias-bg-layer-1); transition:border-color .15s, box-shadow .15s; }
[data-mc] .mc-task:hover { border-color:var(--dsw-alias-border-l2); }
[data-mc] .mc-task-running { border-color:color-mix(in srgb, var(--mc-pal, var(--dsw-alias-state-warn-primary)) 52%, var(--dsw-alias-border-l1)); box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--mc-pal, var(--dsw-alias-state-warn-primary)) 16%, transparent); }
[data-mc] .mc-task-done { border-color:color-mix(in srgb, var(--dsw-alias-state-success-primary) 28%, var(--dsw-alias-border-l1)); }
[data-mc] .mc-task-failed { border-color:color-mix(in srgb, var(--dsw-alias-state-error-primary) 34%, var(--dsw-alias-border-l1)); }
[data-mc] .mc-task-head { display:flex; align-items:flex-start; gap:11px; }
[data-mc] .mc-task-info { flex:1 1 0; min-width:0; display:flex; flex-direction:column; gap:6px; }
[data-mc] .mc-task-line { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
[data-mc] .mc-task-title { font-size:13.5px; font-weight:700; margin:0; min-width:0; overflow-wrap:anywhere; line-height:1.4; }
[data-mc] .mc-task-id { color:var(--dsw-alias-label-secondary); font-size:10.5px; background:var(--dsw-alias-bg-layer-2); padding:1px 6px; border-radius:6px; font-family:ui-monospace,monospace; }
[data-mc] .mc-task-meta { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
[data-mc] .mc-route-chip { display:inline-flex; align-items:center; gap:6px; max-width:100%; font-size:11px; color:var(--dsw-alias-label-primary); background:color-mix(in srgb, var(--mc-pal, var(--dsw-alias-brand-primary)) 10%, transparent); border:1px solid color-mix(in srgb, var(--mc-pal, var(--dsw-alias-brand-primary)) 30%, transparent); padding:1px 8px; border-radius:999px; overflow-wrap:anywhere; }
[data-mc] .mc-route-dot { width:6px; height:6px; border-radius:2px; background:var(--mc-pal, var(--dsw-alias-brand-primary)); flex:0 0 auto; }
[data-mc] .mc-task-deps { color:var(--dsw-alias-label-secondary); font-size:11px; }
[data-mc] .mc-task-consults { color:var(--dsw-alias-state-warn-primary); font-size:11px; font-weight:650; }
[data-mc] .mc-task-side { display:flex; flex-direction:column; align-items:flex-end; gap:4px; flex:0 0 auto; }
[data-mc] .mc-task-pct { font-size:12px; font-weight:800; font-variant-numeric:tabular-nums; color:var(--dsw-alias-state-success-primary); }
[data-mc] .mc-task-error { color:var(--dsw-alias-state-error-primary); font-size:12px; margin:8px 0 0; }
[data-mc] .mc-task-result { margin-top:9px; }
[data-mc] .mc-task-result summary { cursor:pointer; color:var(--dsw-alias-brand-primary); font-size:12px; font-weight:650; }
[data-mc] .mc-task-result pre { white-space:pre-wrap; word-break:break-word; background:var(--dsw-alias-bg-layer-2); border:1px solid var(--dsw-alias-border-l1); border-radius:10px; padding:10px; font-size:11.5px; max-height:300px; overflow:auto; margin:7px 0 0; }
[data-mc] .mc-route-badge { color:var(--dsw-alias-label-secondary); font-size:11px; font-family:ui-monospace,monospace; background:var(--dsw-alias-bg-layer-2); border:1px solid var(--dsw-alias-border-l1); padding:1px 7px; border-radius:6px; max-width:100%; overflow-wrap:anywhere; }
[data-mc] .mc-profiles-bar { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; flex-wrap:wrap; margin-bottom:14px; }
[data-mc] .mc-profiles-bar h2 { font-size:15px; font-weight:750; margin:0; }
[data-mc] .mc-profiles-bar .mc-subtitle { margin:2px 0 0; }
[data-mc] .mc-profile-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(290px,1fr)); gap:12px; }
[data-mc] .mc-profile { border:1px solid var(--dsw-alias-border-l1); border-radius:14px; padding:15px; background:var(--dsw-alias-bg-layer-1); transition:border-color .15s; display:flex; flex-direction:column; gap:2px; }
[data-mc] .mc-profile:hover { border-color:var(--dsw-alias-border-l2); }
[data-mc] .mc-profile-head { display:flex; align-items:center; gap:11px; }
[data-mc] .mc-profile-screen { width:40px; height:40px; }
[data-mc] .mc-profile-id-block { display:flex; flex-direction:column; gap:3px; min-width:0; flex:1 1 auto; }
[data-mc] .mc-profile-id-block h3 { font-size:14px; font-weight:700; margin:0; }
[data-mc] .mc-profile-sub { display:flex; align-items:center; gap:7px; flex-wrap:wrap; }
[data-mc] .mc-profile-id { color:var(--dsw-alias-label-secondary); font-size:11px; background:var(--dsw-alias-bg-layer-2); padding:1px 6px; border-radius:6px; font-family:ui-monospace,monospace; overflow-wrap:anywhere; }
[data-mc] .mc-profile-actions { display:flex; gap:6px; flex:0 0 auto; align-items:center; flex-wrap:wrap; justify-content:flex-end; }
[data-mc] .mc-profile-block { margin-top:11px; }
[data-mc] .mc-profile-ref { margin:4px 0 0; font-size:12.5px; line-height:1.55; color:var(--dsw-alias-label-primary); }
[data-mc] .mc-editor { border:1px solid var(--dsw-alias-border-l2); border-radius:14px; padding:18px; background:var(--dsw-alias-bg-layer-1); margin-bottom:16px; display:flex; flex-direction:column; gap:11px; }
[data-mc] .mc-editor-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; }
[data-mc] .mc-editor-actions { display:flex; gap:9px; justify-content:flex-end; padding-top:9px; border-top:1px solid var(--dsw-alias-border-l1); margin-top:4px; }
[data-mc] .mc-card { border:1px solid var(--dsw-alias-border-l1); border-radius:14px; padding:18px; background:var(--dsw-alias-bg-layer-1); display:flex; flex-direction:column; gap:11px; margin-bottom:16px; }
[data-mc] .mc-crew-strip { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:8px; margin-bottom:14px; }
[data-mc] .mc-crew-item { display:flex; flex-direction:column; gap:4px; min-width:0; padding:9px 11px; border:1px solid var(--dsw-alias-border-l1); border-radius:11px; background:var(--dsw-alias-bg-layer-1); }
[data-mc] .mc-crew-item .mc-hint { margin:0; }
[data-mc] .mc-config-toggles { display:flex; flex-wrap:wrap; gap:14px; }
[data-mc] .mc-rounds { max-width:120px; }
[data-mc] .mc-toggle { display:inline-flex; align-items:center; gap:9px; cursor:pointer; position:relative; font-size:12.5px; color:var(--dsw-alias-label-primary); }
[data-mc] .mc-toggle input { position:absolute; opacity:0; width:1px; height:1px; margin:0; }
[data-mc] .mc-toggle-track { width:34px; height:20px; flex:0 0 auto; border-radius:999px; border:1px solid var(--dsw-alias-border-l2); background:var(--dsw-alias-bg-layer-2); position:relative; transition:background .15s, border-color .15s; }
[data-mc] .mc-toggle-thumb { position:absolute; top:2px; left:2px; width:14px; height:14px; border-radius:50%; background:var(--dsw-alias-label-secondary); transition:transform .15s, background .15s; }
[data-mc] .mc-toggle input:checked + .mc-toggle-track { background:color-mix(in srgb, var(--dsw-alias-brand-primary) 30%, var(--dsw-alias-bg-layer-2)); border-color:var(--dsw-alias-brand-primary); }
[data-mc] .mc-toggle input:checked + .mc-toggle-track .mc-toggle-thumb { transform:translateX(14px); background:var(--dsw-alias-brand-primary); }
[data-mc] .mc-toggle input:focus-visible + .mc-toggle-track { outline:2px solid var(--dsw-alias-brand-primary); outline-offset:2px; }
[data-mc] .mc-toggle input:disabled + .mc-toggle-track { opacity:.5; }
[data-mc] .mc-toggle-label { font-weight:550; }
[data-mc] .mc-model-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(300px,1fr)); gap:12px; }
[data-mc] .mc-model-card { border:1px solid var(--dsw-alias-border-l1); border-radius:14px; padding:15px; background:var(--dsw-alias-bg-layer-1); transition:border-color .15s; display:flex; flex-direction:column; gap:10px; }
[data-mc] .mc-model-card:hover { border-color:var(--dsw-alias-border-l2); }
[data-mc] .mc-model-head { display:flex; align-items:flex-start; justify-content:space-between; gap:11px; flex-wrap:wrap; }
[data-mc] .mc-model-id-block { display:flex; flex-direction:column; gap:3px; min-width:0; flex:1 1 auto; }
[data-mc] .mc-model-id-block h3 { font-size:14px; font-weight:700; margin:0; overflow-wrap:anywhere; }
[data-mc] .mc-model-meta { display:flex; align-items:center; gap:7px; flex-wrap:wrap; }
[data-mc] .mc-add-route { border-color:var(--dsw-alias-border-l2); }
[data-mc] .mc-review { border:1px solid var(--dsw-alias-border-l1); border-left:3px solid var(--dsw-alias-brand-primary); border-radius:14px; padding:14px 16px; background:var(--dsw-alias-bg-layer-1); margin-top:14px; display:flex; flex-direction:column; gap:8px; }
[data-mc] .mc-review-pass { border-left-color:var(--dsw-alias-state-success-primary); }
[data-mc] .mc-review-needs_revision { border-left-color:var(--dsw-alias-state-warn-primary); }
[data-mc] .mc-review-reject, [data-mc] .mc-review-error { border-left-color:var(--dsw-alias-state-error-primary); }
[data-mc] .mc-review-head { display:flex; align-items:center; gap:9px; flex-wrap:wrap; }
[data-mc] .mc-review-head h3 { font-size:13.5px; font-weight:700; margin:0; }
[data-mc] .mc-review-text summary { cursor:pointer; color:var(--dsw-alias-brand-primary); font-size:12px; font-weight:650; }
[data-mc] .mc-review-text pre, [data-mc] .mc-integration-text { white-space:pre-wrap; word-break:break-word; background:var(--dsw-alias-bg-layer-2); border:1px solid var(--dsw-alias-border-l1); border-radius:10px; padding:10px; font-size:11.5px; max-height:320px; overflow:auto; margin:7px 0 0; }
[data-mc] .mc-integration { border-left-color:var(--dsw-alias-state-success-primary); }
[data-mc] .mc-integration-text { margin-top:0; }
[data-mc] .mc-templates { margin-bottom:14px; }
[data-mc] .mc-templates-head { margin:0 0 8px; font-size:12px; font-weight:700; letter-spacing:.2px; color:var(--dsw-alias-label-primary); }
[data-mc] .mc-template-grid { display:flex; gap:10px; overflow-x:auto; padding-bottom:4px; }
[data-mc] .mc-template { display:flex; flex-direction:column; gap:7px; flex:0 0 auto; width:220px; border:1px solid var(--dsw-alias-border-l1); border-radius:14px; padding:12px 13px; background:var(--dsw-alias-bg-layer-1); transition:border-color .15s; }
[data-mc] .mc-template:hover { border-color:var(--dsw-alias-border-l2); }
[data-mc] .mc-template:focus-visible { outline:2px solid var(--dsw-alias-brand-primary); outline-offset:2px; }
[data-mc] .mc-template-head { display:flex; align-items:center; gap:9px; }
[data-mc] .mc-template-screen { width:30px; height:30px; padding:4px; border-radius:8px; }
[data-mc] .mc-template-title { display:flex; flex-direction:column; gap:1px; min-width:0; }
[data-mc] .mc-template-head h3 { font-size:12.5px; font-weight:700; margin:0; overflow-wrap:anywhere; }
[data-mc] .mc-template-desc { color:var(--dsw-alias-label-secondary); font-size:11.5px; margin:0; flex:1 1 auto; line-height:1.45; }
[data-mc] .mc-template-count { color:var(--dsw-alias-label-secondary); font-size:10.5px; white-space:nowrap; }
[data-mc] .mc-template-actions { display:flex; justify-content:flex-end; margin-top:2px; }
[data-mc] .mc-history { margin-top:16px; }
[data-mc] .mc-history-heading { margin:0 0 8px; font-size:12px; font-weight:700; }
[data-mc] .mc-history-list { display:flex; flex-direction:column; gap:8px; }
[data-mc] .mc-history-row { display:flex; align-items:center; gap:10px; flex-wrap:wrap; border:1px solid var(--dsw-alias-border-l1); border-radius:11px; padding:9px 12px; background:var(--dsw-alias-bg-layer-1); }
[data-mc] .mc-history-id { color:var(--dsw-alias-label-secondary); font-size:11px; background:var(--dsw-alias-bg-layer-2); padding:1px 7px; border-radius:6px; font-family:ui-monospace,monospace; }
[data-mc] .mc-history-goal { flex:1 1 180px; min-width:0; font-size:12.5px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
[data-mc] .mc-history-time { color:var(--dsw-alias-label-secondary); font-size:11px; font-family:ui-monospace,monospace; white-space:nowrap; }
[data-mc] .mc-history-empty { color:var(--dsw-alias-label-secondary); font-size:12px; margin:8px 0 0; }
[data-mc] button:focus-visible, [data-mc] input:focus-visible, [data-mc] select:focus-visible, [data-mc] textarea:focus-visible, [data-mc] summary:focus-visible { outline:2px solid var(--dsw-alias-brand-primary); outline-offset:2px; }
@container modelcrew (max-width: 680px) {
  [data-mc] .mc-editor-grid { grid-template-columns:minmax(0,1fr); }
  [data-mc] .mc-profile-grid, [data-mc] .mc-model-grid { grid-template-columns:minmax(0,1fr); }
  [data-mc] .mc-crew-strip { grid-template-columns:minmax(0,1fr); }
  [data-mc] .mc-hero-art { width:64px; height:64px; padding:9px; }
}
@container modelcrew (max-width: 480px) {
  [data-mc] .mc-inner { padding:14px 12px 22px; }
  [data-mc] .mc-header { align-items:flex-start; }
  [data-mc] .mc-header-actions { width:100%; justify-content:space-between; }
  [data-mc] .mc-hero { align-items:flex-start; }
  [data-mc] .mc-hero-art { display:none; }
  [data-mc] .mc-hero-actions { width:100%; }
  [data-mc] .mc-task-head { flex-wrap:wrap; }
  [data-mc] .mc-task-side { flex-direction:row; align-items:center; }
  [data-mc] .mc-config-toggles { flex-direction:column; align-items:flex-start; }
  [data-mc] .mc-tab { padding:6px 10px; }
}
@media (max-width: 480px) {
  [data-mc].mc-page { padding:0; }
}
@media (prefers-reduced-motion: reduce) {
  [data-mc] * { transition:none !important; animation:none !important; }
}
/* ---------- Personified pixel crew ---------- */
[data-mc] .mc-person { display:block; width:100%; height:100%; shape-rendering:crispEdges; }
[data-mc] .mc-avatar { flex:0 0 auto; display:inline-flex; align-items:center; justify-content:center; width:48px; height:54px; padding:3px 2px 1px; border-radius:14px; background:var(--mc-avatar-bg, var(--dsw-alias-bg-layer-2)); border:1px solid color-mix(in srgb, var(--mc-pal, var(--dsw-alias-brand-primary)) 38%, var(--dsw-alias-border-l1)); overflow:hidden; }
[data-mc] .mc-mini-avatar { flex:0 0 auto; display:inline-flex; align-items:center; justify-content:center; width:30px; height:34px; padding:1px 2px 0; border-radius:9px; background:var(--mc-avatar-bg, var(--dsw-alias-bg-layer-2)); border:1px solid color-mix(in srgb, var(--dsw-alias-border-l1) 70%, transparent); overflow:hidden; }
[data-mc] .mc-empty-avatar { display:inline-flex; align-items:center; justify-content:center; width:78px; height:88px; padding:4px 4px 0; border-radius:20px; background:var(--mc-avatar-bg, var(--dsw-alias-bg-layer-2)); border:1px solid color-mix(in srgb, var(--mc-pal, var(--dsw-alias-brand-primary)) 36%, var(--dsw-alias-border-l1)); margin-bottom:6px; }
[data-mc] .mc-logo { width:46px; height:46px; padding:2px 3px 0; border-radius:14px; background:var(--mc-avatar-bg, var(--dsw-alias-bg-layer-1)); color:var(--dsw-alias-label-primary); }
[data-mc] .mc-logo .mc-person { width:100%; height:100%; }
[data-mc] .mc-commander-row .mc-mini-bot { width:26px; height:30px; padding:1px 2px 0; border-radius:8px; background:var(--mc-avatar-bg, var(--dsw-alias-bg-layer-2)); }
[data-mc] .mc-bubble { display:inline-flex; align-items:center; align-self:flex-start; position:relative; max-width:100%; padding:4px 10px; border-radius:13px 13px 13px 4px; font-size:11.5px; font-weight:600; line-height:1.45; color:var(--dsw-alias-label-primary); background:var(--dsw-alias-bg-layer-2); border:1px solid var(--dsw-alias-border-l1); overflow-wrap:anywhere; }
[data-mc] .mc-bubble-done { background:color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, var(--dsw-alias-bg-layer-1)); border-color:color-mix(in srgb, var(--dsw-alias-state-success-primary) 36%, var(--dsw-alias-border-l1)); }
[data-mc] .mc-bubble-running { background:color-mix(in srgb, var(--dsw-alias-state-warn-primary) 12%, var(--dsw-alias-bg-layer-1)); border-color:color-mix(in srgb, var(--dsw-alias-state-warn-primary) 36%, var(--dsw-alias-border-l1)); animation:mc-say 1.2s steps(2, end) infinite; }
[data-mc] .mc-bubble-failed { background:color-mix(in srgb, var(--dsw-alias-state-error-primary) 11%, var(--dsw-alias-bg-layer-1)); border-color:color-mix(in srgb, var(--dsw-alias-state-error-primary) 34%, var(--dsw-alias-border-l1)); }
[data-mc] .mc-bubble-skipped { color:var(--dsw-alias-label-secondary); }
@keyframes mc-say { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-1.5px); } }
[data-mc] .mc-hero { align-items:center; gap:18px; padding:18px 20px; border-radius:22px; background:linear-gradient(135deg, color-mix(in srgb, var(--dsw-alias-brand-primary) 17%, var(--dsw-alias-bg-layer-1)), color-mix(in srgb, var(--dsw-alias-bg-layer-1) 90%, var(--dsw-alias-bg-base)) 62%); }
[data-mc] .mc-hero-art { position:relative; flex:0 0 auto; width:200px; height:auto; min-height:152px; padding:10px 10px 0; border-radius:20px; overflow:hidden; display:flex; flex-direction:column; align-items:center; justify-content:flex-end; gap:7px; background:radial-gradient(circle at 50% 82%, color-mix(in srgb, var(--dsw-alias-bg-base) 74%, transparent) 0%, transparent 62%), var(--mc-avatar-bg, var(--dsw-alias-bg-layer-1)); border:1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 30%, var(--dsw-alias-border-l1)); }
[data-mc] .mc-hero-art::before { content:''; position:absolute; inset:0; pointer-events:none; background-image:linear-gradient(color-mix(in srgb, var(--dsw-alias-brand-primary) 15%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--dsw-alias-brand-primary) 15%, transparent) 1px, transparent 1px); background-size:12px 12px; opacity:.25; }
[data-mc] .mc-hero-art .mc-person { position:relative; width:78px; height:96px; flex:0 0 auto; margin-bottom:-2px; }
[data-mc] .mc-hero-say { position:relative; align-self:center; text-align:center; max-width:100%; padding:4px 10px; border-radius:12px 12px 12px 4px; font-size:11.5px; box-shadow:0 1px 0 color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent); }
[data-mc] .mc-roster { margin-bottom:14px; }
[data-mc] .mc-roster-head { display:flex; align-items:baseline; gap:10px; flex-wrap:wrap; margin:0 0 8px; }
[data-mc] .mc-roster-head h2 { margin:0; font-size:13px; font-weight:750; letter-spacing:.2px; }
[data-mc] .mc-roster-head .mc-hint { margin:0; }
[data-mc] .mc-roster-strip { display:grid; grid-template-columns:repeat(auto-fit, minmax(148px, 1fr)); gap:8px; }
[data-mc] .mc-mate { display:flex; align-items:center; gap:9px; min-width:0; padding:7px 10px; border:1px solid var(--dsw-alias-border-l1); border-radius:14px; background:linear-gradient(150deg, color-mix(in srgb, var(--dsw-alias-bg-layer-1) 86%, var(--dsw-alias-brand-primary)), var(--dsw-alias-bg-layer-1) 62%); transition:transform .15s, border-color .15s; }
[data-mc] .mc-mate:hover { transform:translateY(-1px); border-color:color-mix(in srgb, var(--mc-pal, var(--dsw-alias-brand-primary)) 46%, var(--dsw-alias-border-l1)); }
[data-mc] .mc-avatar.mc-mate-avatar { width:42px; height:48px; padding:2px 2px 0; border-radius:12px; }
[data-mc] .mc-mate-info { display:flex; flex-direction:column; min-width:0; }
[data-mc] .mc-mate-info strong { font-size:12.5px; font-weight:750; }
[data-mc] .mc-mate-info span { color:var(--dsw-alias-label-secondary); font-size:10.5px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
[data-mc] .mc-avatar.mc-task-avatar { width:66px; height:74px; padding:3px 3px 0; border-radius:17px; }
[data-mc] .mc-task-person { display:flex; flex-direction:column; align-items:center; gap:4px; flex:0 0 auto; width:68px; }
[data-mc] .mc-person-name { display:block; max-width:100%; font-size:11px; font-weight:750; letter-spacing:.1px; line-height:1.3; color:var(--dsw-alias-label-primary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
[data-mc] .mc-task { border-radius:16px; padding:14px 16px; background:linear-gradient(180deg, color-mix(in srgb, var(--dsw-alias-bg-layer-1) 95%, var(--dsw-alias-brand-primary)), var(--dsw-alias-bg-layer-1) 46%); }
[data-mc] .mc-task-running .mc-task-person .mc-person { animation:mc-bob 1.1s steps(2, end) infinite; }
[data-mc] .mc-task-running .mc-bubble-running { border-color:color-mix(in srgb, var(--dsw-alias-state-warn-primary) 44%, var(--dsw-alias-border-l1)); }
[data-mc] .mc-task-info { gap:7px; }
[data-mc] .mc-task-head { gap:13px; }
[data-mc] .mc-avatar.mc-profile-avatar { width:56px; height:64px; padding:3px 3px 0; border-radius:15px; }
[data-mc] .mc-profile-title-row { display:flex; align-items:center; gap:7px; flex-wrap:wrap; }
[data-mc] .mc-profile-title-row h3 { font-size:14px; font-weight:700; margin:0; }
[data-mc] .mc-persona-chip { display:inline-flex; align-items:center; align-self:flex-start; max-width:100%; padding:1px 8px; border-radius:999px; font-size:10px; font-weight:650; letter-spacing:.1px; color:var(--dsw-alias-label-secondary); background:color-mix(in srgb, var(--mc-pal, var(--dsw-alias-brand-primary)) 10%, transparent); border:1px solid color-mix(in srgb, var(--mc-pal, var(--dsw-alias-brand-primary)) 28%, transparent); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
[data-mc] .mc-model-head { align-items:center; flex-wrap:nowrap; justify-content:flex-start; }
[data-mc] .mc-model-head .mc-profile-actions { margin-left:auto; flex:0 0 auto; }
[data-mc] .mc-avatar.mc-model-avatar { width:46px; height:53px; padding:2px 3px 0; border-radius:13px; }
[data-mc] .mc-model-card { background:linear-gradient(170deg, color-mix(in srgb, var(--dsw-alias-bg-layer-1) 94%, var(--dsw-alias-brand-primary)), var(--dsw-alias-bg-layer-1) 54%); }
[data-mc] .mc-review-body { display:flex; align-items:flex-start; gap:11px; }
[data-mc] .mc-avatar.mc-review-avatar { width:52px; height:60px; padding:2px 3px 0; border-radius:14px; }
[data-mc] .mc-review-main { flex:1 1 0; min-width:0; display:flex; flex-direction:column; gap:6px; }
[data-mc] .mc-review-title-row { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
[data-mc] .mc-review-title-row .mc-bubble { font-size:11px; padding:2px 9px; }
[data-mc] .mc-avatar.mc-template-avatar { width:42px; height:48px; padding:2px 2px 0; border-radius:12px; }
[data-mc] .mc-template { background:linear-gradient(165deg, color-mix(in srgb, var(--dsw-alias-bg-layer-1) 92%, var(--dsw-alias-brand-primary)), var(--dsw-alias-bg-layer-1) 56%); }
[data-mc] .mc-crew-item-head { display:flex; align-items:center; gap:7px; }
[data-mc] .mc-crew-item { background:linear-gradient(160deg, color-mix(in srgb, var(--dsw-alias-bg-layer-1) 90%, var(--dsw-alias-brand-primary)), var(--dsw-alias-bg-layer-1) 60%); }
[data-mc] .mc-empty-state { padding:38px 16px; }
[data-mc] .mc-deck { border-radius:18px; }
@container modelcrew (max-width: 680px) {
  [data-mc] .mc-hero-art { width:158px; min-height:126px; height:auto; padding:8px 8px 0; }
  [data-mc] .mc-hero-art .mc-person { width:60px; height:74px; }
  [data-mc] .mc-roster-strip { grid-template-columns:repeat(auto-fit, minmax(122px, 1fr)); }
}
@container modelcrew (max-width: 480px) {
  [data-mc] .mc-hero-art { display:none; }
  [data-mc] .mc-task-person { width:56px; }
  [data-mc] .mc-avatar.mc-task-avatar { width:54px; height:62px; }
  [data-mc] .mc-review-body { gap:8px; }
  [data-mc] .mc-model-head { flex-wrap:wrap; }
  [data-mc] .mc-model-head .mc-profile-actions { margin-left:0; }
}

/* ---------- Live crew theater: stage rail + model-call cards (panel & home dock) ---------- */
[data-mc].mc-live { --mc-brand:var(--dsw-alias-brand-primary); --mc-ok:var(--dsw-alias-state-success-primary); --mc-no:var(--dsw-alias-state-error-primary); --mc-warn:var(--dsw-alias-state-warn-primary); --mc-ink:var(--dsw-alias-label-primary); --mc-muted:var(--dsw-alias-label-secondary); --mc-line:var(--dsw-alias-border-l1); --mc-line2:var(--dsw-alias-border-l2); --mc-layer:var(--dsw-alias-bg-layer-1); --mc-layer2:var(--dsw-alias-bg-layer-2); --mc-bg:var(--dsw-alias-bg-base); display:block; width:100%; max-width:100%; margin:0 0 8px; color:var(--dsw-alias-label-primary); font-size:13px; line-height:1.5; container-type:inline-size; container-name:modellive; }
[data-mc].mc-live * { box-sizing:border-box; }
[data-mc] .mc-pal-0 { --mc-pal:var(--dsw-alias-brand-primary); }
[data-mc] .mc-pal-1 { --mc-pal:var(--dsw-alias-state-success-primary); }
[data-mc] .mc-pal-2 { --mc-pal:var(--dsw-alias-state-warn-primary); }
[data-mc] .mc-pal-3 { --mc-pal:color-mix(in srgb, var(--dsw-alias-state-success-primary) 55%, var(--dsw-alias-brand-primary)); }
[data-mc] .mc-pal-4 { --mc-pal:color-mix(in srgb, var(--dsw-alias-state-success-primary) 55%, var(--dsw-alias-state-warn-primary)); }
[data-mc] .mc-pal-5 { --mc-pal:color-mix(in srgb, var(--dsw-alias-state-error-primary) 55%, var(--dsw-alias-state-warn-primary)); }
[data-mc] .mc-live-shell { border:1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 26%, var(--dsw-alias-border-l1)); border-radius:18px; background:linear-gradient(158deg, color-mix(in srgb, var(--dsw-alias-brand-primary) 8%, var(--dsw-alias-bg-layer-1)), var(--dsw-alias-bg-layer-1) 42%); box-shadow:0 4px 16px color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent); overflow:hidden; }
[data-mc] .mc-live-head { appearance:none; display:flex; align-items:center; gap:10px; width:100%; margin:0; padding:9px 12px; border:0; border-radius:0; background:transparent; color:inherit; font:inherit; text-align:left; cursor:pointer; }
[data-mc] .mc-live-head:hover { background:color-mix(in srgb, var(--dsw-alias-brand-primary) 6%, transparent); }
[data-mc] .mc-live-head:focus-visible { outline:2px solid var(--dsw-alias-brand-primary); outline-offset:-2px; }
[data-mc] .mc-live-badge { width:36px; height:41px; flex:0 0 auto; display:inline-flex; align-items:center; justify-content:center; border-radius:11px; border:1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 30%, transparent); background:linear-gradient(150deg, color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, var(--dsw-alias-bg-layer-1)), var(--dsw-alias-bg-layer-2)); overflow:hidden; }
[data-mc] .mc-live-badge .mc-person { width:31px; height:38px; }
[data-mc] .mc-live-heading { flex:1 1 0; min-width:0; display:flex; flex-direction:column; gap:1px; }
[data-mc] .mc-live-heading strong { font-size:12.5px; font-weight:750; letter-spacing:.1px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
[data-mc] .mc-live-goal { font-size:10.5px; color:var(--dsw-alias-label-secondary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
[data-mc] .mc-live-summary { display:flex; align-items:center; gap:6px; flex:0 0 auto; }
[data-mc] .mc-live-summary .mc-chip { font-size:10px; padding:1px 7px; gap:4px; }
[data-mc] .mc-live-stat { font-size:10px; color:var(--dsw-alias-label-secondary); white-space:nowrap; }
[data-mc] .mc-live-hot { color:var(--dsw-alias-state-warn-primary); font-weight:700; }
[data-mc] .mc-live-pct { font-size:14px; font-weight:800; font-variant-numeric:tabular-nums; color:var(--dsw-alias-brand-primary); }
[data-mc] .mc-live-chev { width:19px; height:19px; display:inline-flex; align-items:center; justify-content:center; border-radius:6px; border:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-secondary); font-size:10px; flex:0 0 auto; }
[data-mc] .mc-live-body { display:flex; flex-direction:column; gap:7px; padding:10px 12px 12px; border-top:1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, var(--dsw-alias-border-l1)); }
[data-mc] .mc-live-stale { font-size:10.5px; color:var(--dsw-alias-state-warn-primary); }

[data-mc] .mc-theater { display:flex; flex-direction:column; gap:11px; border:1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 22%, var(--dsw-alias-border-l1)); border-radius:18px; padding:14px 16px; margin-bottom:14px; background:linear-gradient(155deg, color-mix(in srgb, var(--dsw-alias-brand-primary) 7%, var(--dsw-alias-bg-layer-1)), var(--dsw-alias-bg-layer-1) 46%); }
[data-mc] .mc-theater-compact { margin:0; padding:0; border:0; border-radius:0; background:transparent; gap:9px; }
[data-mc] .mc-theater-head { display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; }
[data-mc] .mc-theater-title { display:flex; align-items:center; gap:8px; min-width:0; flex-wrap:wrap; }
[data-mc] .mc-theater-title h2 { margin:0; font-size:13px; font-weight:750; letter-spacing:.2px; }
[data-mc] .mc-live-dot { width:9px; height:9px; border-radius:2px; background:var(--dsw-alias-label-secondary); opacity:.45; flex:0 0 auto; }
[data-mc] .mc-live-dot-on { background:var(--dsw-alias-state-success-primary); opacity:1; animation:mc-pulse-dot 1.4s ease-in-out infinite; }
@keyframes mc-pulse-dot { 0%, 100% { transform:scale(1); opacity:1; } 50% { transform:scale(.7); opacity:.45; } }
[data-mc] .mc-theater-meta { font-size:11px; color:var(--dsw-alias-label-secondary); }
[data-mc] .mc-theater-actions { display:flex; align-items:center; gap:7px; flex-wrap:wrap; }
[data-mc] .mc-theater-elapsed { font-size:11px; font-variant-numeric:tabular-nums; color:var(--dsw-alias-label-secondary); }
[data-mc] .mc-theater-meter { display:flex; align-items:center; gap:11px; }
[data-mc] .mc-theater-pct { font-size:24px; font-weight:800; letter-spacing:-.6px; font-variant-numeric:tabular-nums; color:var(--dsw-alias-brand-primary); line-height:1; flex:0 0 auto; }
[data-mc] .mc-theater-meter-mid { flex:1 1 0; min-width:0; display:flex; flex-direction:column; gap:5px; }
[data-mc] .mc-theater-goal { font-size:11px; color:var(--dsw-alias-label-secondary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
[data-mc] .mc-theater-counts { display:flex; align-items:center; gap:6px; flex-wrap:wrap; flex:0 0 auto; }
[data-mc] .mc-theater-count { font-size:10px; font-weight:650; padding:2px 7px; border-radius:7px; border:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-layer-1); white-space:nowrap; color:var(--dsw-alias-label-secondary); }
[data-mc] .mc-count-good { color:var(--dsw-alias-label-primary); border-color:color-mix(in srgb, var(--dsw-alias-state-success-primary) 36%, transparent); background:color-mix(in srgb, var(--dsw-alias-state-success-primary) 9%, transparent); }
[data-mc] .mc-count-run { color:var(--dsw-alias-label-primary); border-color:color-mix(in srgb, var(--dsw-alias-state-warn-primary) 42%, transparent); background:color-mix(in srgb, var(--dsw-alias-state-warn-primary) 10%, transparent); }
[data-mc] .mc-count-bad { color:var(--dsw-alias-label-primary); border-color:color-mix(in srgb, var(--dsw-alias-state-error-primary) 40%, transparent); background:color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent); }
[data-mc] .mc-count-muted { opacity:.85; }

[data-mc] .mc-stages { display:flex; align-items:stretch; gap:7px; list-style:none; margin:0; padding:0; overflow-x:auto; scrollbar-width:thin; }
[data-mc] .mc-stage { flex:1 1 0; min-width:162px; display:flex; align-items:center; gap:7px; padding:8px 9px; border-radius:12px; border:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-layer-1); position:relative; min-width:162px; }
[data-mc] .mc-stage-running { border-color:color-mix(in srgb, var(--mc-pal, var(--dsw-alias-state-warn-primary)) 44%, var(--dsw-alias-border-l1)); background:linear-gradient(160deg, color-mix(in srgb, var(--mc-pal, var(--dsw-alias-state-warn-primary)) 15%, var(--dsw-alias-bg-layer-1)), var(--dsw-alias-bg-layer-1)); }
[data-mc] .mc-stage-done { border-color:color-mix(in srgb, var(--dsw-alias-state-success-primary) 26%, var(--dsw-alias-border-l1)); }
[data-mc] .mc-stage-failed { border-color:color-mix(in srgb, var(--dsw-alias-state-error-primary) 42%, var(--dsw-alias-border-l1)); }
[data-mc] .mc-stage-off { opacity:.62; border-style:dashed; }
[data-mc] .mc-stage-tone-good { --mc-tone:var(--dsw-alias-state-success-primary); }
[data-mc] .mc-stage-tone-warn { --mc-tone:var(--dsw-alias-state-warn-primary); }
[data-mc] .mc-stage-tone-bad { --mc-tone:var(--dsw-alias-state-error-primary); }
[data-mc] .mc-stage-tone-muted { --mc-tone:var(--dsw-alias-label-secondary); }
[data-mc] .mc-stage-rail { width:18px; height:18px; flex:0 0 auto; border-radius:50%; display:inline-flex; align-items:center; justify-content:center; font-size:9px; font-weight:800; background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-secondary); border:1px solid var(--dsw-alias-border-l2); }
[data-mc] .mc-stage-running .mc-stage-rail { background:color-mix(in srgb, var(--dsw-alias-state-warn-primary) 18%, var(--dsw-alias-bg-layer-1)); color:var(--dsw-alias-label-primary); border-color:color-mix(in srgb, var(--dsw-alias-state-warn-primary) 42%, transparent); }
[data-mc] .mc-stage-done .mc-stage-rail { background:color-mix(in srgb, var(--dsw-alias-state-success-primary) 20%, var(--dsw-alias-bg-layer-1)); color:var(--dsw-alias-label-primary); border-color:color-mix(in srgb, var(--dsw-alias-state-success-primary) 40%, transparent); }
[data-mc] .mc-stage-failed .mc-stage-rail { background:color-mix(in srgb, var(--dsw-alias-state-error-primary) 18%, var(--dsw-alias-bg-layer-1)); color:var(--dsw-alias-label-primary); border-color:color-mix(in srgb, var(--dsw-alias-state-error-primary) 40%, transparent); }
[data-mc] .mc-stage-person { width:29px; height:34px; flex:0 0 auto; display:inline-flex; align-items:center; justify-content:center; border-radius:9px; background:linear-gradient(160deg, color-mix(in srgb, var(--mc-pal, var(--dsw-alias-brand-primary)) 15%, var(--dsw-alias-bg-layer-1)), var(--dsw-alias-bg-layer-2)); border:1px solid color-mix(in srgb, var(--mc-pal, var(--dsw-alias-brand-primary)) 26%, transparent); overflow:hidden; }
[data-mc] .mc-stage-person .mc-person { width:26px; height:32px; }
[data-mc] .mc-stage-info { min-width:0; display:flex; flex-direction:column; gap:1px; flex:1 1 auto; }
[data-mc] .mc-stage-line { display:flex; align-items:center; justify-content:space-between; gap:4px; }
[data-mc] .mc-stage-label { font-size:11px; font-weight:700; white-space:nowrap; }
[data-mc] .mc-stage-chip { font-size:9px; font-weight:650; padding:0 5px; border-radius:5px; color:var(--mc-tone, var(--dsw-alias-label-secondary)); background:color-mix(in srgb, var(--mc-tone, var(--dsw-alias-label-secondary)) 11%, transparent); white-space:nowrap; max-width:76px; overflow:hidden; text-overflow:ellipsis; }
[data-mc] .mc-stage-detail { font-size:9.5px; color:var(--dsw-alias-label-secondary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }

[data-mc] .mc-theater-calls { display:grid; grid-template-columns:repeat(auto-fill, minmax(218px, 1fr)); gap:10px; }
[data-mc] .mc-theater-calls-compact { display:flex; flex-wrap:nowrap; overflow-x:auto; gap:9px; padding:1px 1px 5px; scrollbar-width:thin; }
[data-mc] .mc-theater-calls-compact .mc-call { flex:0 0 212px; }
[data-mc] .mc-call { position:relative; display:flex; flex-direction:column; gap:7px; border:1px solid var(--dsw-alias-border-l1); border-radius:15px; padding:11px 11px 8px; background:var(--dsw-alias-bg-layer-1); overflow:hidden; min-width:0; transition:border-color .2s, box-shadow .2s; }
[data-mc] .mc-call:hover { border-color:color-mix(in srgb, var(--mc-pal, var(--dsw-alias-brand-primary)) 44%, var(--dsw-alias-border-l1)); box-shadow:0 4px 12px color-mix(in srgb, var(--mc-pal, var(--dsw-alias-brand-primary)) 10%, transparent); }
[data-mc] .mc-call-rule { position:absolute; top:0; left:0; right:0; height:3px; background:var(--mc-pal, var(--dsw-alias-brand-primary)); opacity:.82; }
[data-mc] .mc-call-running { border-color:color-mix(in srgb, var(--dsw-alias-state-warn-primary) 42%, var(--dsw-alias-border-l1)); background:linear-gradient(165deg, color-mix(in srgb, var(--mc-pal, var(--dsw-alias-brand-primary)) 12%, var(--dsw-alias-bg-layer-1)), var(--dsw-alias-bg-layer-1) 58%); }
[data-mc] .mc-call-failed { border-color:color-mix(in srgb, var(--dsw-alias-state-error-primary) 34%, var(--dsw-alias-border-l1)); }
[data-mc] .mc-call-pending { opacity:.86; }
[data-mc] .mc-call-skipped { opacity:.66; }
[data-mc] .mc-call-top { display:flex; align-items:center; justify-content:space-between; gap:6px; min-width:0; }
[data-mc] .mc-call-kind { font-size:9.5px; font-weight:750; letter-spacing:.2px; color:var(--mc-pal, var(--dsw-alias-brand-primary)); white-space:nowrap; }
[data-mc] .mc-call-status { flex:0 0 auto; }
[data-mc] .mc-call-status .mc-chip { padding:1px 7px; font-size:9px; gap:4px; }
[data-mc] .mc-call-main { display:flex; align-items:flex-start; gap:8px; min-width:0; }
[data-mc] .mc-call-avatar { width:38px; height:44px; flex:0 0 auto; display:inline-flex; align-items:center; justify-content:center; border-radius:11px; background:linear-gradient(160deg, color-mix(in srgb, var(--mc-pal, var(--dsw-alias-brand-primary)) 15%, var(--dsw-alias-bg-layer-1)), var(--dsw-alias-bg-layer-2)); border:1px solid color-mix(in srgb, var(--mc-pal, var(--dsw-alias-brand-primary)) 28%, transparent); overflow:hidden; }
[data-mc] .mc-call-avatar .mc-person { width:32px; height:40px; }
[data-mc] .mc-call-copy { min-width:0; flex:1 1 0; display:flex; flex-direction:column; gap:1px; }
[data-mc] .mc-call-title { margin:0; font-size:12px; font-weight:700; line-height:1.35; overflow:hidden; text-overflow:ellipsis; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; word-break:break-word; }
[data-mc] .mc-call-person { font-size:9.5px; color:var(--dsw-alias-label-secondary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
[data-mc] .mc-call-route { display:block; font-size:9px; font-family:ui-monospace, SFMono-Regular, Consolas, monospace; color:var(--dsw-alias-label-secondary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
[data-mc] .mc-call-say { margin:0; font-size:10.5px; color:var(--dsw-alias-label-secondary); line-height:1.35; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
[data-mc] .mc-call-bar { min-height:8px; }
[data-mc] .mc-call-foot { display:flex; align-items:center; gap:6px; flex-wrap:wrap; min-height:14px; font-size:9.5px; color:var(--dsw-alias-label-secondary); font-variant-numeric:tabular-nums; }
[data-mc] .mc-call-time { font-weight:650; }
[data-mc] .mc-call-consults, [data-mc] .mc-call-fallback { margin-left:auto; }
[data-mc] .mc-call-fallback { color:var(--dsw-alias-state-warn-primary); font-weight:650; }
[data-mc] .mc-call-detail { border-top:1px dashed var(--dsw-alias-border-l1); padding-top:6px; }
[data-mc] .mc-call-detail summary { cursor:pointer; font-size:10px; color:var(--dsw-alias-label-secondary); font-weight:650; }
[data-mc] .mc-call-detail summary:focus-visible { outline:2px solid var(--dsw-alias-brand-primary); outline-offset:2px; }
[data-mc] .mc-call-block { display:flex; flex-direction:column; gap:2px; margin-top:5px; }
[data-mc] .mc-call-block-title { font-size:9.5px; font-weight:700; color:var(--dsw-alias-label-secondary); }
[data-mc] .mc-call-block-error { color:var(--dsw-alias-state-error-primary); }
[data-mc] .mc-call-pre { margin:0; font:inherit; font-size:10px; line-height:1.45; white-space:pre-wrap; overflow-wrap:anywhere; max-height:150px; overflow:auto; background:color-mix(in srgb, var(--dsw-alias-bg-layer-2) 70%, transparent); border-radius:7px; padding:6px 7px; color:var(--dsw-alias-label-primary); }
[data-mc] .mc-call-tags { display:flex; flex-direction:column; gap:2px; margin-top:4px; }
[data-mc] .mc-call-tagline { font-size:9.5px; color:var(--dsw-alias-label-secondary); }
[data-mc] .mc-theater-empty { margin:0; font-size:11px; color:var(--dsw-alias-label-secondary); }

[data-mc] .mc-theater-compact .mc-stages { gap:6px; }
[data-mc] .mc-theater-compact .mc-stage { min-width:134px; padding:5px 7px; border-radius:10px; gap:6px; }
[data-mc] .mc-theater-compact .mc-stage-rail { display:none; }
[data-mc] .mc-theater-compact .mc-stage-person { width:23px; height:27px; border-radius:7px; }
[data-mc] .mc-theater-compact .mc-stage-person .mc-person { width:21px; height:25px; }
[data-mc] .mc-theater-compact .mc-stage-label { font-size:10px; }
[data-mc] .mc-theater-compact .mc-stage-detail { font-size:9px; }
[data-mc] .mc-theater-compact .mc-theater-pct { font-size:20px; }
[data-mc] .mc-theater-compact .mc-theater-head { gap:6px; }
[data-mc] .mc-theater-compact .mc-theater-counts { display:none; }
[data-mc] .mc-theater-compact .mc-theater-meter { flex-wrap:wrap; gap:8px; }

/* ---------- Ordered framework layers: commander → executor squad → review → delivery ---------- */
[data-mc] .mc-flow { display:flex; flex-direction:column; list-style:none; margin:2px 0 0; padding:0; }
[data-mc] .mc-layer { --mc-layer-accent:var(--dsw-alias-brand-primary); display:grid; grid-template-columns:30px minmax(0,1fr); column-gap:11px; align-items:stretch; }
[data-mc] .mc-layer-l2 { --mc-layer-accent:var(--dsw-alias-state-success-primary); }
[data-mc] .mc-layer-l3 { --mc-layer-accent:var(--dsw-alias-state-warn-primary); }
[data-mc] .mc-layer-l4 { --mc-layer-accent:var(--dsw-alias-brand-primary); }
[data-mc] .mc-layer-rail { display:flex; flex-direction:column; align-items:center; }
[data-mc] .mc-layer-num { width:30px; height:30px; flex:0 0 auto; display:inline-flex; align-items:center; justify-content:center; border-radius:10px; border:1px solid color-mix(in srgb, var(--mc-layer-accent) 42%, var(--dsw-alias-border-l1)); background:linear-gradient(160deg, color-mix(in srgb, var(--mc-layer-accent) 17%, var(--dsw-alias-bg-layer-1)), var(--dsw-alias-bg-layer-1)); color:var(--dsw-alias-label-primary); font-family:ui-monospace, SFMono-Regular, Consolas, monospace; font-size:10px; font-weight:800; letter-spacing:-.3px; box-shadow:0 1px 0 color-mix(in srgb, var(--dsw-alias-bg-base) 70%, transparent); }
[data-mc] .mc-layer-rail::after { content:''; flex:1 1 auto; width:2px; min-height:12px; margin:5px 0; border-radius:2px; background:linear-gradient(180deg, color-mix(in srgb, var(--mc-layer-accent) 50%, var(--dsw-alias-border-l1)), color-mix(in srgb, var(--dsw-alias-border-l1) 72%, transparent)); }
[data-mc] .mc-layer:last-child .mc-layer-rail::after { display:none; }
[data-mc] .mc-layer-content { min-width:0; padding-bottom:10px; display:flex; flex-direction:column; gap:8px; }
[data-mc] .mc-layer:last-child .mc-layer-content { padding-bottom:0; }
[data-mc] .mc-layer-head { display:flex; align-items:center; gap:8px; padding:6px 9px 6px 7px; border:1px solid color-mix(in srgb, var(--mc-layer-accent) 25%, var(--dsw-alias-border-l1)); border-radius:12px; background:linear-gradient(100deg, color-mix(in srgb, var(--mc-layer-accent) 10%, var(--dsw-alias-bg-layer-1)), var(--dsw-alias-bg-layer-1) 72%); }
[data-mc] .mc-layer-state-running .mc-layer-head { border-color:color-mix(in srgb, var(--dsw-alias-state-warn-primary) 44%, var(--dsw-alias-border-l1)); animation:mc-layer-breathe 2s ease-in-out infinite; }
[data-mc] .mc-layer-state-failed .mc-layer-head { border-color:color-mix(in srgb, var(--dsw-alias-state-error-primary) 42%, var(--dsw-alias-border-l1)); }
[data-mc] .mc-layer-state-pending .mc-layer-head, [data-mc] .mc-layer-state-off .mc-layer-head { opacity:.82; }
[data-mc] .mc-layer-state-off .mc-layer-head { border-style:dashed; }
@keyframes mc-layer-breathe { 0%, 100% { box-shadow:0 0 0 0 transparent; } 50% { box-shadow:0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-warn-primary) 18%, transparent); } }
[data-mc] .mc-layer-badge { width:28px; height:32px; flex:0 0 auto; display:inline-flex; align-items:center; justify-content:center; border-radius:9px; background:linear-gradient(160deg, color-mix(in srgb, var(--mc-layer-accent) 15%, var(--dsw-alias-bg-layer-1)), var(--dsw-alias-bg-layer-2)); border:1px solid color-mix(in srgb, var(--mc-layer-accent) 28%, transparent); overflow:hidden; }
[data-mc] .mc-layer-badge .mc-person { width:24px; height:29px; }
[data-mc] .mc-layer-titles { flex:1 1 150px; min-width:0; display:flex; flex-direction:column; gap:0; }
[data-mc] .mc-layer-title-row { display:flex; align-items:baseline; gap:6px; flex-wrap:wrap; }
[data-mc] .mc-layer-title-row h3 { margin:0; font-size:12.5px; font-weight:780; line-height:1.35; color:var(--dsw-alias-label-primary); }
[data-mc] .mc-layer-role { font-size:9.5px; font-weight:600; color:var(--dsw-alias-label-secondary); }
[data-mc] .mc-layer-detail { font-size:9.5px; color:var(--dsw-alias-label-secondary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
[data-mc] .mc-layer-state { flex:0 0 auto; }
[data-mc] .mc-layer-state .mc-chip { font-size:9px; padding:1px 7px; gap:4px; }
[data-mc] .mc-layer-body { min-width:0; }
[data-mc] .mc-layer-call-list { display:flex; flex-direction:column; gap:8px; }
[data-mc] .mc-layer-squad { display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:9px; align-items:stretch; }
[data-mc] .mc-layer-squad > .mc-call { height:100%; }
[data-mc] .mc-layer-empty { display:flex; align-items:center; gap:8px; min-height:46px; padding:8px 11px; border:1px dashed color-mix(in srgb, var(--mc-layer-accent) 30%, var(--dsw-alias-border-l1)); border-radius:12px; background:color-mix(in srgb, var(--dsw-alias-bg-layer-1) 68%, transparent); color:var(--dsw-alias-label-secondary); font-size:10.5px; line-height:1.45; }
[data-mc] .mc-layer-empty-avatar { width:28px; height:32px; flex:0 0 auto; opacity:.62; display:inline-flex; align-items:center; justify-content:center; }
[data-mc] .mc-layer-empty-avatar .mc-person { width:24px; height:29px; }
[data-mc] .mc-layer-empty-copy { min-width:0; overflow-wrap:anywhere; }
[data-mc] .mc-layer-handoff { display:flex; align-items:center; gap:6px; padding:0 0 1px 4px; color:var(--dsw-alias-label-secondary); font-size:9.5px; font-weight:650; letter-spacing:.1px; }
[data-mc] .mc-layer-arrow { width:19px; height:19px; flex:0 0 auto; border-radius:6px; display:inline-flex; align-items:center; justify-content:center; background:var(--dsw-alias-bg-layer-2); border:1px solid var(--dsw-alias-border-l1); color:var(--dsw-alias-brand-primary); font-size:10px; line-height:1; }
[data-mc] .mc-layer-l2 .mc-layer-call-list { display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:9px; }
[data-mc] .mc-theater-compact .mc-layer-handoff { padding-bottom:2px; }

/* Nested commander consultation inside an executor card (hierarchy: executor ↳ commander). */
[data-mc] .mc-call-thread { display:flex; flex-direction:column; gap:4px; border:1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, var(--dsw-alias-border-l1)); background:color-mix(in srgb, var(--dsw-alias-brand-primary) 5%, var(--dsw-alias-bg-layer-2)); border-radius:9px; padding:6px 7px; max-height:132px; overflow:auto; }
[data-mc] .mc-call-thread-title { display:flex; align-items:center; gap:4px; font-size:9px; font-weight:750; color:var(--dsw-alias-label-secondary); }
[data-mc] .mc-call-thread-arrow { color:var(--dsw-alias-brand-primary); font-size:11px; line-height:1; }
[data-mc] .mc-call-thread-count { margin-left:auto; font-variant-numeric:tabular-nums; }
[data-mc] .mc-consult-item { display:flex; flex-direction:column; gap:2px; padding-top:4px; border-top:1px dashed color-mix(in srgb, var(--dsw-alias-border-l1) 80%, transparent); }
[data-mc] .mc-consult-line { margin:0; display:flex; gap:4px; font-size:9.5px; line-height:1.4; color:var(--dsw-alias-label-primary); }
[data-mc] .mc-consult-line > span:last-child { min-width:0; overflow-wrap:anywhere; }
[data-mc] .mc-consult-tag { flex:0 0 auto; font-weight:750; color:var(--dsw-alias-label-secondary); }

@container modelcrew (max-width: 560px) {
  [data-mc] .mc-layer { grid-template-columns:24px minmax(0,1fr); column-gap:7px; }
  [data-mc] .mc-layer-num { width:24px; height:24px; border-radius:8px; font-size:9px; }
  [data-mc] .mc-layer-role { display:none; }
  [data-mc] .mc-layer-squad, [data-mc] .mc-layer-l2 .mc-layer-call-list { grid-template-columns:1fr; }
}

@container modellive (max-width: 620px) {
  [data-mc] .mc-live-summary .mc-live-stat { display:none; }
  [data-mc] .mc-live-head { gap:8px; padding:8px 10px; }
  [data-mc] .mc-theater-compact .mc-theater-goal { display:none; }
}
@container modellive (max-width: 420px) {
  [data-mc] .mc-live-goal { display:none; }
  [data-mc] .mc-live-body { padding:9px 9px 10px; }
}
@media (prefers-reduced-motion: reduce) {
  [data-mc] .mc-live-dot-on { animation:none; }
  [data-mc] .mc-layer-state-running .mc-layer-head { animation:none; }
}
`;
    function Styles() { return h('style', null, CSS); }

    return {
      inject: ['slots', 'locale', 'sessions'],
      apply(ctx) {
        hostCtx = ctx;
        ctx.effect(function () {
          let dispose;
          try { dispose = ctx.locale.register(NS, { en: EN, zh: ZH }); } catch (error) { console.warn('[model-crew] locale registration skipped:', error && error.message ? error.message : error); }
          return function () { if (typeof dispose === 'function') dispose(); };
        }, 'model-crew-locale');
        translate = function (key) {
          try { const value = ctx.locale.bind(NS)(key); if (typeof value === 'string' && value && value !== key) return value; } catch (_) { /* built-in labels remain */ }
          return EN[key] || ZH[key] || key;
        };
        ctx.effect(function () {
          const disposers = [];
          try { const dispose = ctx.slots.inject('sidebar.panellist', function () { return ctx.slots.register({ name: 'sidebar.panellist', id: 'model-crew', order: 10, label: () => translate('panel'), locale: NS }, Icon); }); if (typeof dispose === 'function') disposers.push(dispose); }
          catch (error) { console.error('[model-crew] sidebar registration failed:', error); }
          try { const dispose = ctx.slots.inject('main', function () { return ctx.slots.register({ name: 'main', key: 'model-crew', locale: NS }, CrewPage); }); if (typeof dispose === 'function') disposers.push(dispose); }
          catch (error) { console.error('[model-crew] main registration failed:', error); }
          return function () { for (let i = disposers.length - 1; i >= 0; i -= 1) { try { disposers[i](); } catch (error) { console.error('[model-crew] slot cleanup failed:', error); } } };
        }, 'model-crew-panel');
      },
      __test: { buildCrewView, formatDuration, elapsedText, routeTextOf, reviewerRouteOf, routeForTask, PixelBar },
    };
  },
});
