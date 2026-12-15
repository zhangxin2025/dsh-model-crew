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
      reviewerCommander: 'Same as commander', reviewerCustom: 'Custom route', selectProvider: 'Select a provider',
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
      reviewerCommander: '与总指挥相同', reviewerCustom: '自定义路由', selectProvider: '选择提供方',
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

    function Icon(props) {
      const size = (props && props.size) || 24;
      return h('svg', { viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true', focusable: 'false' },
        h('circle', { cx: 12, cy: 5, r: 2 }),
        h('circle', { cx: 5, cy: 19, r: 2 }), h('circle', { cx: 12, cy: 19, r: 2 }), h('circle', { cx: 19, cy: 19, r: 2 }),
        h('path', { d: 'M12 7 5 17M12 7v10M12 7 19 17' }));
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
    function ProgressBar(props) {
      const pct = Math.max(0, Math.min(100, props.value || 0));
      return h('div', { className: 'mc-progress', role: 'progressbar', 'aria-valuenow': pct, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': translate('progress') },
        h('div', { className: 'mc-progress-fill', style: { width: pct + '%' } }));
    }
    function Avatar(props) {
      const ch = (String(props.name || '?').trim().charAt(0) || '?').toUpperCase();
      return h('span', { className: 'mc-avatar', 'aria-hidden': 'true' }, ch);
    }
    function EmptyState(props) {
      return h('div', { className: 'mc-empty-state' },
        h('span', { className: 'mc-empty-icon', 'aria-hidden': 'true' }, h(Icon, { size: 26 })),
        h('h3', null, props.title), h('p', null, props.body), props.action || null);
    }
    function SectionTitle(props) {
      return h('div', { className: 'mc-section-title' }, props.children);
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

    function TaskRow(props) {
      const t = props.task;
      const meta = statusMeta(TASK_STATUS, t.status);
      const routeText = t.route && t.route !== 'inherit-planner' ? t.route : (t.profile ? 'profile:' + t.profile : translate('inherit'));
      return h('article', { className: 'mc-task mc-task-' + (t.status || 'pending') },
        h('div', { className: 'mc-task-head' },
          h(Chip, { tone: meta[1] }, meta[0]),
          h('h3', { className: 'mc-task-title' }, display(t.title)),
          h('code', { className: 'mc-task-id' }, t.id)),
        h('div', { className: 'mc-task-meta' },
          h('span', { className: 'mc-route-badge', title: translate('route') }, routeText),
          t.dependsOn && t.dependsOn.length ? h('span', { className: 'mc-task-deps' }, translate('deps') + ': ' + t.dependsOn.join(', ')) : null,
          t.consults ? h('span', { className: 'mc-task-consults', title: translate('consults') }, translate('consults') + ': ' + t.consults) : null),
        t.error ? h('p', { className: 'mc-task-error' }, t.error) : null,
        t.consultLog && t.consultLog.length ? h('details', { className: 'mc-task-result' }, h('summary', null, translate('consultLog')), h('pre', null, t.consultLog.map((c) => '#' + c.round + ' Q: ' + c.question + '\nA: ' + c.guidance).join('\n\n'))) : null,
        t.result ? h('details', { className: 'mc-task-result' }, h('summary', null, translate('result')), h('pre', null, t.result)) : null,
      );
    }

    function ProfileCard(props) {
      const p = props.profile;
      const routeText = p.provider && p.model ? p.provider + '/' + p.model : translate('inherit');
      return h('article', { className: 'mc-profile' },
        h('div', { className: 'mc-profile-head' },
          h(Avatar, { name: p.name }),
          h('div', { className: 'mc-profile-id-block' },
            h('h3', null, display(p.name)),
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
      return h('section', { className: 'mc-config' },
        h('p', { className: 'mc-subtitle' }, translate('configSubtitle')),
        h('p', { className: 'mc-hint' }, translate('currentCrew') + ': ' + routeLabel(c.commander) + ' · ' + revText + ' · ' + (rev.enabled ? translate('reviewOn') : translate('reviewOff'))),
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
      return h('article', { className: 'mc-model-card' },
        h('div', { className: 'mc-model-head' },
          h('div', { className: 'mc-model-id-block' },
            h('h3', null, display(p.displayName || p.provider)),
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
        h('div', { className: 'mc-profiles-bar' },
          h('div', null, h('h2', null, translate('models')), h('p', { className: 'mc-subtitle' }, translate('modelsSubtitle'))),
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
      const meta = VERDICT_META[r.verdict] || [null, 'muted'];
      const label = meta[0] ? translate(meta[0]) : display(r.verdict);
      return h('article', { className: 'mc-review' },
        h('div', { className: 'mc-review-head' },
          h('h3', null, translate('reviewTitle')),
          h(Chip, { tone: meta[1] }, label),
          r.round != null ? h('span', { className: 'mc-route-badge' }, translate('round') + ' ' + r.round) : null,
          r.route ? h('span', { className: 'mc-route-badge', title: translate('route') }, String(r.route)) : null),
        r.reviewedAt ? h('p', { className: 'mc-hint' }, translate('reviewedAt') + ': ' + r.reviewedAt) : null,
        r.text ? h('details', { className: 'mc-review-text' }, h('summary', null, translate('reviewNotes')), h('pre', null, r.text)) : null);
    }

    function IntegrationCard(props) {
      return h('article', { className: 'mc-review mc-integration' },
        h('div', { className: 'mc-review-head' }, h('h3', null, translate('integrationTitle'))),
        h('pre', { className: 'mc-integration-text' }, props.text));
    }

    function TemplateCard(props) {
      const t = props.template || {};
      const tasks = safeArray(t.tasks);
      const apply = () => { if (props.busy) return; props.onApply(); };
      const onKeyDown = (e) => { if (e.key === 'Enter') { e.preventDefault(); apply(); } };
      return h('article', {
        className: 'mc-template', tabIndex: 0, role: 'group', onKeyDown,
        'aria-label': display(t.nameZh || t.name),
      },
        h('div', { className: 'mc-template-head' },
          h('h3', null, display(t.nameZh || t.name)),
          h('span', { className: 'mc-template-count' }, tasks.length + ' ' + translate('taskCount'))),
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
      const summary = (run && run.summary) || { done: 0, failed: 0, skipped: 0 };
      const totalCount = runTasks.length;
      const finishedCount = (summary.done || 0) + (summary.failed || 0) + (summary.skipped || 0);
      const pct = totalCount ? Math.round((finishedCount / totalCount) * 100) : 0;

      const header = h('header', { className: 'mc-header' },
        h('div', { className: 'mc-header-title' },
          h('span', { className: 'mc-logo', 'aria-hidden': 'true' }, h(Icon, { size: 20 })),
          h('div', { className: 'mc-header-text' },
            h('h1', null, translate('panel')),
            h('span', { className: 'mc-workspace', title: display(data && data.workspace) }, display(data && data.workspace)))),
        h('div', { className: 'mc-header-actions' },
          h('span', { className: 'mc-notice', role: 'status', 'aria-live': 'polite' }, notice),
          h(Button, { disabled: loading, onClick: () => { load(false); loadModels(); loadTemplates(); } }, translate('refresh'))));

      const TAB_ORDER = ['run', 'config', 'models', 'profiles'];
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
        [['run', translate('run')], ['config', translate('config')], ['models', translate('models')], ['profiles', translate('profiles')]].map(([key, label]) =>
          h('button', {
            key, type: 'button', role: 'tab', id: 'mc-tab-' + key, 'aria-controls': tab === key ? 'mc-panel-' + key : undefined,
            'aria-selected': tab === key, tabIndex: tab === key ? 0 : -1,
            className: 'mc-tab' + (tab === key ? ' mc-tab-active' : ''), onClick: () => setTab(key),
          }, label)));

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
        body = h('section', { className: 'mc-run' },
          h('p', { className: 'mc-subtitle' }, translate('runSubtitle')),
          h('div', { className: 'mc-run-hero' },
            h('div', { className: 'mc-run-goal' },
              h('span', { className: 'mc-field-label' }, translate('goal')),
              h('strong', null, display((run && run.goal) || (plan && plan.goal))),
              h(Field, { label: translate('goalInputLabel') }, h('input', { className: 'mc-input mc-goal-input', value: goalText, onChange: e => setGoalText(e.target.value), placeholder: translate('phGoal'), disabled: busy })),
              hasCommander && !running ? h('p', { className: 'mc-hint mc-hint-accent' }, translate('autoPlanHint')) : null),
            h('div', { className: 'mc-run-actions' },
              runMeta ? h(Chip, { tone: runMeta[1] }, runMeta[0]) : null,
              running ? h(Button, { kind: 'danger', disabled: busy, onClick: doStop }, translate('stop'))
                : h(React.Fragment, null,
                  hasCommander ? h(Button, { kind: 'primary', disabled: busy || !goalText.trim(), onClick: doAutoPlan, title: translate('autoPlanHint') }, translate('autoPlan')) : null,
                  h(Button, { kind: hasCommander ? 'default' : 'primary', disabled: busy || !plan, onClick: doRun }, translate('start'))))),
          templates.length ? h('section', { className: 'mc-templates' },
            h(SectionTitle, null, translate('templatesTitle')),
            h('div', { className: 'mc-template-grid' }, templates.map(t => h(TemplateCard, { key: t.id, template: t, busy, onApply: () => doApplyTemplate(t.id) })))) : null,
          totalCount ? h('div', { className: 'mc-run-progress' },
            h('div', { className: 'mc-run-stats' },
              h(StatPill, { tone: 'good', value: summary.done, label: translate('tDone') }),
              h(StatPill, { tone: 'bad', value: summary.failed, label: translate('tFailed') }),
              h(StatPill, { tone: 'muted', value: summary.skipped, label: translate('tSkipped') }),
              h(StatPill, { tone: 'neutral', value: totalCount, label: translate('total') })),
            h(ProgressBar, { value: pct })) : null,
          !plan && !run ? h(EmptyState, { title: translate('emptyRunTitle'), body: translate('emptyRunBody') })
            : h(React.Fragment, null,
              !run && plan ? h('p', { className: 'mc-hint' }, translate('noRun')) : null,
              h('h2', { className: 'mc-sr-only' }, translate('tasksHeading')),
              h('div', { className: 'mc-task-list' }, runTasks.map(t => h(TaskRow, { key: t.id, task: t })))),
          run && run.review ? h(ReviewPanel, { review: run.review }) : null,
          run && run.integration ? h(IntegrationCard, { text: run.integration }) : null,
          h('section', { className: 'mc-history', 'aria-label': translate('historyTitle') },
            h(SectionTitle, null, translate('historyTitle')),
            history.length === 0
              ? h('p', { className: 'mc-history-empty' }, translate('historyEmpty'))
              : h('div', { className: 'mc-history-list' }, history.map((item, i) => h(HistoryRow, { key: (item && item.runId) || i, item, canRetry: i === 0, busy, running, onRetry: doRetryFailed })))));
      } else if (tab === 'config') {
        body = h(ConfigTab, { crew, models, modelsError, busy, onSave: saveCrew });
      } else if (tab === 'models') {
        body = h(ModelsTab, { manage, manageError, manageLoading, busy, onRefresh: loadManage, onDiscover: doDiscover, onAdd: doAdd, onRemove: doRemove });
      } else {
        body = h('section', { className: 'mc-profiles' },
          h('div', { className: 'mc-profiles-bar' },
            h('div', null, h('h2', null, translate('profiles')), h('p', { className: 'mc-subtitle' }, translate('profilesSubtitle'))),
            h(Button, { kind: 'primary', disabled: busy, onClick: () => { loadModels(); setEditing(draftFromProfile(null)); } }, '+ ' + translate('addProfile'))),
          editing ? h(ProfileEditor, { draft: editing, models, modelsError, busy, onChange: setEditing, onSave: saveProfile, onCancel: () => setEditing(null) }) : null,
          profiles.length === 0 && !editing ? h(EmptyState, { title: translate('emptyProfilesTitle'), body: translate('emptyProfilesBody'), action: h(Button, { kind: 'primary', onClick: () => { loadModels(); setEditing(draftFromProfile(null)); } }, '+ ' + translate('addProfile')) }) :
            h('div', { className: 'mc-profile-grid' }, profiles.map(p => h(ProfileCard, { key: p.id, profile: p, busy, onEdit: () => { loadModels(); setEditing(draftFromProfile(p)); }, onDelete: () => removeProfile(p.id) }))));
      }

      const staleBanner = data && loadError ? h('div', { className: 'mc-stale', role: 'status' }, h('span', null, translate('staleData')), h(Button, { small: true, onClick: () => load(false) }, translate('retry'))) : null;
      return h(React.Fragment, null, h(Styles),
        h('main', { className: 'mc-page', 'data-mc': '' }, header, tabs, h('div', { className: 'mc-body' }, staleBanner, h('section', { className: 'mc-panel', id: 'mc-panel-' + tab, role: 'tabpanel', 'aria-labelledby': 'mc-tab-' + tab }, body))));
    }

    const CSS = `
[data-mc].mc-page { height:100%; min-height:0; flex:1 1 auto; overflow:auto; container-type:inline-size; container-name:modelcrew; display:flex; flex-direction:column; gap:0; padding:18px 20px 24px; box-sizing:border-box; color:var(--dsw-alias-label-primary); background:var(--dsw-alias-bg-base); color-scheme:light dark; font-size:13px; line-height:1.5; }
[data-mc] * { box-sizing:border-box; }
[data-mc] .mc-sr-only { position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap; border:0; }
[data-mc] .mc-header { display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; padding-bottom:14px; }
[data-mc] .mc-header-title { display:flex; align-items:center; gap:11px; min-width:0; }
[data-mc] .mc-logo { display:inline-flex; align-items:center; justify-content:center; width:36px; height:36px; flex:0 0 auto; border-radius:11px; color:var(--dsw-alias-brand-primary); background:color-mix(in srgb, var(--dsw-alias-brand-primary) 13%, transparent); border:1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 28%, transparent); }
[data-mc] .mc-header-text { display:flex; flex-direction:column; gap:1px; min-width:0; }
[data-mc] .mc-header-text h1 { font-size:16px; font-weight:650; margin:0; letter-spacing:.2px; }
[data-mc] .mc-workspace { color:var(--dsw-alias-label-secondary); font-size:11px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:360px; }
[data-mc] .mc-header-actions { display:flex; align-items:center; gap:10px; }
[data-mc] .mc-notice { color:var(--dsw-alias-label-secondary); font-size:12px; }
[data-mc] .mc-tabs { display:inline-flex; gap:3px; padding:3px; align-self:flex-start; position:sticky; top:0; z-index:5; background:var(--dsw-alias-bg-layer-1); border:1px solid var(--dsw-alias-border-l1); border-radius:11px; }
[data-mc] .mc-tab { border:1px solid transparent; background:transparent; color:var(--dsw-alias-label-secondary); padding:6px 16px; border-radius:8px; cursor:pointer; font-size:13px; font-weight:500; transition:background .15s, color .15s; }
[data-mc] .mc-tab:hover { color:var(--dsw-alias-label-primary); }
[data-mc] .mc-tab-active { background:var(--dsw-alias-bg-base); border-color:var(--dsw-alias-border-l1); color:var(--dsw-alias-label-primary); font-weight:600; }
[data-mc] .mc-body { padding-top:16px; min-height:0; }
[data-mc] .mc-subtitle { color:var(--dsw-alias-label-secondary); font-size:12px; margin:0 0 12px; }
[data-mc] .mc-btn { border:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-layer-1); color:var(--dsw-alias-label-primary); padding:7px 14px; border-radius:9px; cursor:pointer; font-size:12.5px; font-weight:500; font-family:inherit; transition:background .15s, border-color .15s; }
[data-mc] .mc-btn:hover:not(:disabled) { border-color:var(--dsw-alias-border-l2); background:var(--dsw-alias-bg-layer-2); }
[data-mc] .mc-btn:disabled { opacity:.5; cursor:default; }
[data-mc] .mc-btn-sm { padding:4px 10px; font-size:12px; border-radius:8px; }
[data-mc] .mc-btn-primary { background:color-mix(in srgb, var(--dsw-alias-brand-primary) 20%, var(--dsw-alias-bg-layer-1)); border-color:var(--dsw-alias-brand-primary); color:var(--dsw-alias-label-primary); font-weight:650; }
[data-mc] .mc-btn-primary:hover:not(:disabled) { background:color-mix(in srgb, var(--dsw-alias-brand-primary) 30%, var(--dsw-alias-bg-layer-1)); border-color:var(--dsw-alias-brand-primary); }
[data-mc] .mc-btn-danger { color:var(--dsw-alias-state-error); border-color:color-mix(in srgb, var(--dsw-alias-state-error) 40%, var(--dsw-alias-border-l1)); }
[data-mc] .mc-btn-danger:hover:not(:disabled) { background:color-mix(in srgb, var(--dsw-alias-state-error) 10%, var(--dsw-alias-bg-layer-1)); }
[data-mc] .mc-chip { display:inline-flex; align-items:center; gap:6px; padding:3px 10px; border-radius:999px; font-size:11.5px; font-weight:600; border:1px solid var(--dsw-alias-border-l1); white-space:nowrap; }
[data-mc] .mc-chip-dot { width:6px; height:6px; border-radius:50%; background:var(--dsw-alias-label-secondary); flex:0 0 auto; }
[data-mc] .mc-chip-good { color:var(--dsw-alias-label-primary); background:color-mix(in srgb, var(--dsw-alias-state-success) 11%, transparent); border-color:color-mix(in srgb, var(--dsw-alias-state-success) 30%, transparent); }
[data-mc] .mc-chip-good .mc-chip-dot { background:var(--dsw-alias-state-success); }
[data-mc] .mc-chip-warn { color:var(--dsw-alias-label-primary); background:color-mix(in srgb, var(--dsw-alias-state-warn-primary) 12%, transparent); border-color:color-mix(in srgb, var(--dsw-alias-state-warn-primary) 32%, transparent); }
[data-mc] .mc-chip-warn .mc-chip-dot { background:var(--dsw-alias-state-warn-primary); }
[data-mc] .mc-chip-bad { color:var(--dsw-alias-label-primary); background:color-mix(in srgb, var(--dsw-alias-state-error) 11%, transparent); border-color:color-mix(in srgb, var(--dsw-alias-state-error) 30%, transparent); }
[data-mc] .mc-chip-bad .mc-chip-dot { background:var(--dsw-alias-state-error); }
[data-mc] .mc-chip-muted { color:var(--dsw-alias-label-secondary); background:var(--dsw-alias-bg-layer-2); }
[data-mc] .mc-tag { display:inline-flex; align-items:center; padding:2px 9px; border-radius:7px; font-size:11.5px; border:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-primary); }
[data-mc] .mc-tag-good { color:var(--dsw-alias-label-primary); background:color-mix(in srgb, var(--dsw-alias-state-success) 10%, transparent); border-color:color-mix(in srgb, var(--dsw-alias-state-success) 42%, transparent); }
[data-mc] .mc-tag-bad { color:var(--dsw-alias-label-primary); background:color-mix(in srgb, var(--dsw-alias-state-error) 9%, transparent); border-color:color-mix(in srgb, var(--dsw-alias-state-error) 42%, transparent); }
[data-mc] .mc-tag-brand { color:var(--dsw-alias-label-primary); background:color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent); border-color:color-mix(in srgb, var(--dsw-alias-brand-primary) 42%, transparent); }
[data-mc] .mc-tags { display:flex; flex-wrap:wrap; gap:6px; margin-top:5px; }
[data-mc] .mc-loading { display:flex; align-items:center; justify-content:center; gap:10px; color:var(--dsw-alias-label-secondary); padding:40px 8px; }
[data-mc] .mc-spinner { width:16px; height:16px; border-radius:50%; border:2px solid var(--dsw-alias-border-l2); border-top-color:var(--dsw-alias-brand-primary); animation:mc-spin .8s linear infinite; }
@keyframes mc-spin { to { transform:rotate(360deg); } }
[data-mc] .mc-empty-state { display:flex; flex-direction:column; align-items:center; text-align:center; gap:8px; padding:44px 16px; }
[data-mc] .mc-empty-icon { display:inline-flex; align-items:center; justify-content:center; width:56px; height:56px; border-radius:16px; color:var(--dsw-alias-brand-primary); background:color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent); border:1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 22%, transparent); margin-bottom:4px; }
[data-mc] .mc-empty-state h3 { font-size:14.5px; font-weight:650; margin:0; }
[data-mc] .mc-empty-state p { color:var(--dsw-alias-label-secondary); font-size:12.5px; margin:0; max-width:380px; }
[data-mc] .mc-empty-state .mc-btn { margin-top:8px; }
[data-mc] .mc-unavailable { padding:18px; border:1px solid var(--dsw-alias-border-l1); border-radius:12px; background:var(--dsw-alias-bg-layer-1); }
[data-mc] .mc-stale { display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; padding:9px 13px; border:1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 45%, transparent); border-radius:11px; color:var(--dsw-alias-label-primary); background:color-mix(in srgb, var(--dsw-alias-state-warn-primary) 9%, transparent); font-size:12px; margin-bottom:12px; }
[data-mc] .mc-hint { color:var(--dsw-alias-label-secondary); font-size:11.5px; margin:5px 0; }
[data-mc] .mc-hint-accent { color:var(--dsw-alias-brand-primary); }
[data-mc] .mc-field { display:flex; flex-direction:column; gap:5px; min-width:0; }
[data-mc] .mc-field-label { color:var(--dsw-alias-label-secondary); font-size:11px; font-weight:600; letter-spacing:.3px; }
[data-mc] .mc-input { border:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-primary); border-radius:9px; padding:8px 10px; font-size:12.5px; font-family:inherit; width:100%; transition:border-color .15s; }
[data-mc] .mc-input:hover { border-color:var(--dsw-alias-border-l2); }
[data-mc] .mc-textarea { resize:vertical; min-height:44px; line-height:1.55; }
[data-mc] .mc-section-title { font-size:11px; font-weight:700; letter-spacing:.6px; text-transform:uppercase; color:var(--dsw-alias-label-secondary); margin:4px 0 2px; padding-top:8px; border-top:1px solid var(--dsw-alias-border-l1); }
[data-mc] .mc-section-title:first-child { border-top:0; padding-top:0; margin-top:0; }
[data-mc] .mc-run-hero { display:flex; align-items:center; justify-content:space-between; gap:14px; flex-wrap:wrap; padding:16px 18px; border:1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 24%, var(--dsw-alias-border-l1)); border-radius:14px; background:color-mix(in srgb, var(--dsw-alias-brand-primary) 6%, var(--dsw-alias-bg-layer-1)); margin-bottom:14px; }
[data-mc] .mc-run-goal { display:flex; flex-direction:column; gap:3px; min-width:0; flex:1 1 240px; }
[data-mc] .mc-run-goal strong { font-size:14.5px; font-weight:650; line-height:1.4; overflow-wrap:anywhere; }
[data-mc] .mc-run-actions { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
[data-mc] .mc-run-progress { display:flex; flex-direction:column; gap:9px; margin-bottom:16px; }
[data-mc] .mc-run-stats { display:flex; flex-wrap:wrap; gap:8px; }
[data-mc] .mc-stat { display:inline-flex; align-items:baseline; gap:6px; padding:5px 12px; border-radius:10px; border:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-layer-1); font-size:11.5px; color:var(--dsw-alias-label-secondary); }
[data-mc] .mc-stat strong { font-size:15px; font-weight:700; color:var(--dsw-alias-label-primary); }
[data-mc] .mc-stat-good strong { color:var(--dsw-alias-state-success); }
[data-mc] .mc-stat-bad strong { color:var(--dsw-alias-state-error); }
[data-mc] .mc-progress { height:7px; border-radius:999px; background:var(--dsw-alias-bg-layer-2); overflow:hidden; }
[data-mc] .mc-progress-fill { height:100%; border-radius:999px; background:var(--dsw-alias-brand-primary); transition:width .4s ease; }
[data-mc] .mc-task-list { display:flex; flex-direction:column; gap:10px; }
[data-mc] .mc-task { border:1px solid var(--dsw-alias-border-l1); border-left:3px solid var(--dsw-alias-border-l2); border-radius:12px; padding:12px 14px; background:var(--dsw-alias-bg-layer-1); transition:border-color .15s; }
[data-mc] .mc-task:hover { border-color:var(--dsw-alias-border-l2); }
[data-mc] .mc-task-running { border-left-color:var(--dsw-alias-state-warn-primary); }
[data-mc] .mc-task-done { border-left-color:var(--dsw-alias-state-success); }
[data-mc] .mc-task-failed { border-left-color:var(--dsw-alias-state-error); }
[data-mc] .mc-task-head { display:flex; align-items:center; gap:9px; flex-wrap:wrap; }
[data-mc] .mc-task-title { font-size:13.5px; font-weight:600; margin:0; flex:1 1 auto; min-width:0; overflow-wrap:anywhere; }
[data-mc] .mc-task-id { color:var(--dsw-alias-label-secondary); font-size:11px; background:var(--dsw-alias-bg-layer-2); padding:1px 7px; border-radius:6px; font-family:ui-monospace,monospace; }
[data-mc] .mc-task-meta { display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-top:8px; }
[data-mc] .mc-route-badge { color:var(--dsw-alias-label-secondary); font-size:11px; font-family:ui-monospace,monospace; background:var(--dsw-alias-bg-layer-2); border:1px solid var(--dsw-alias-border-l1); padding:2px 8px; border-radius:7px; max-width:100%; overflow-wrap:anywhere; }
[data-mc] .mc-task-deps { color:var(--dsw-alias-label-secondary); font-size:11px; }
[data-mc] .mc-task-consults { color:var(--dsw-alias-state-warn-primary); font-size:11px; font-weight:600; }
[data-mc] .mc-task-error { color:var(--dsw-alias-state-error); font-size:12px; margin:8px 0 0; }
[data-mc] .mc-task-result { margin-top:9px; }
[data-mc] .mc-task-result summary { cursor:pointer; color:var(--dsw-alias-brand-primary); font-size:12px; font-weight:600; }
[data-mc] .mc-task-result pre { white-space:pre-wrap; word-break:break-word; background:var(--dsw-alias-bg-layer-2); border:1px solid var(--dsw-alias-border-l1); border-radius:9px; padding:10px; font-size:11.5px; max-height:300px; overflow:auto; margin:7px 0 0; }
[data-mc] .mc-profiles-bar { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; flex-wrap:wrap; margin-bottom:14px; }
[data-mc] .mc-profiles-bar h2 { font-size:15px; font-weight:650; margin:0; }
[data-mc] .mc-profiles-bar .mc-subtitle { margin:2px 0 0; }
[data-mc] .mc-profile-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(290px,1fr)); gap:12px; }
[data-mc] .mc-profile { border:1px solid var(--dsw-alias-border-l1); border-radius:13px; padding:15px; background:var(--dsw-alias-bg-layer-1); transition:border-color .15s; display:flex; flex-direction:column; gap:2px; }
[data-mc] .mc-profile:hover { border-color:var(--dsw-alias-border-l2); }
[data-mc] .mc-profile-head { display:flex; align-items:center; gap:11px; }
[data-mc] .mc-avatar { display:inline-flex; align-items:center; justify-content:center; width:38px; height:38px; flex:0 0 auto; border-radius:11px; font-size:16px; font-weight:700; color:var(--dsw-alias-brand-primary); background:color-mix(in srgb, var(--dsw-alias-brand-primary) 13%, transparent); border:1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 26%, transparent); }
[data-mc] .mc-profile-id-block { display:flex; flex-direction:column; gap:3px; min-width:0; flex:1 1 auto; }
[data-mc] .mc-profile-id-block h3 { font-size:14px; font-weight:650; margin:0; }
[data-mc] .mc-profile-sub { display:flex; align-items:center; gap:7px; flex-wrap:wrap; }
[data-mc] .mc-profile-id { color:var(--dsw-alias-label-secondary); font-size:11px; background:var(--dsw-alias-bg-layer-2); padding:1px 6px; border-radius:6px; font-family:ui-monospace,monospace; overflow-wrap:anywhere; }
[data-mc] .mc-profile-actions { display:flex; gap:6px; flex:0 0 auto; }
[data-mc] .mc-profile-block { margin-top:11px; }
[data-mc] .mc-profile-ref { margin:4px 0 0; font-size:12.5px; line-height:1.55; color:var(--dsw-alias-label-primary); }
[data-mc] .mc-editor { border:1px solid var(--dsw-alias-border-l2); border-radius:13px; padding:18px; background:var(--dsw-alias-bg-layer-1); margin-bottom:16px; display:flex; flex-direction:column; gap:11px; }
[data-mc] .mc-editor-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; }
[data-mc] .mc-editor-actions { display:flex; gap:9px; justify-content:flex-end; padding-top:6px; border-top:1px solid var(--dsw-alias-border-l1); margin-top:4px; }
[data-mc] .mc-card { border:1px solid var(--dsw-alias-border-l1); border-radius:13px; padding:18px; background:var(--dsw-alias-bg-layer-1); display:flex; flex-direction:column; gap:11px; margin-bottom:16px; }
[data-mc] .mc-config .mc-subtitle { margin-bottom:4px; }
[data-mc] .mc-config-toggles { display:flex; flex-wrap:wrap; gap:14px; }
[data-mc] .mc-rounds { max-width:120px; }
[data-mc] .mc-toggle { display:inline-flex; align-items:center; gap:9px; cursor:pointer; position:relative; font-size:12.5px; color:var(--dsw-alias-label-primary); }
[data-mc] .mc-toggle input { position:absolute; opacity:0; width:1px; height:1px; margin:0; }
[data-mc] .mc-toggle-track { width:34px; height:20px; flex:0 0 auto; border-radius:999px; border:1px solid var(--dsw-alias-border-l2); background:var(--dsw-alias-bg-layer-2); position:relative; transition:background .15s, border-color .15s; }
[data-mc] .mc-toggle-thumb { position:absolute; top:2px; left:2px; width:14px; height:14px; border-radius:50%; background:var(--dsw-alias-label-secondary); transition:transform .15s, background .15s; }
[data-mc] .mc-toggle input:checked + .mc-toggle-track { background:color-mix(in srgb, var(--dsw-alias-brand-primary) 28%, var(--dsw-alias-bg-layer-2)); border-color:var(--dsw-alias-brand-primary); }
[data-mc] .mc-toggle input:checked + .mc-toggle-track .mc-toggle-thumb { transform:translateX(14px); background:var(--dsw-alias-brand-primary); }
[data-mc] .mc-toggle input:focus-visible + .mc-toggle-track { outline:2px solid var(--dsw-alias-brand-primary); outline-offset:2px; }
[data-mc] .mc-toggle input:disabled + .mc-toggle-track { opacity:.5; }
[data-mc] .mc-toggle-label { font-weight:500; }
[data-mc] .mc-model-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(300px,1fr)); gap:12px; }
[data-mc] .mc-model-card { border:1px solid var(--dsw-alias-border-l1); border-radius:13px; padding:15px; background:var(--dsw-alias-bg-layer-1); transition:border-color .15s; display:flex; flex-direction:column; gap:10px; }
[data-mc] .mc-model-card:hover { border-color:var(--dsw-alias-border-l2); }
[data-mc] .mc-model-head { display:flex; align-items:flex-start; justify-content:space-between; gap:11px; flex-wrap:wrap; }
[data-mc] .mc-model-id-block { display:flex; flex-direction:column; gap:3px; min-width:0; flex:1 1 auto; }
[data-mc] .mc-model-id-block h3 { font-size:14px; font-weight:650; margin:0; overflow-wrap:anywhere; }
[data-mc] .mc-model-meta { display:flex; align-items:center; gap:7px; flex-wrap:wrap; }
[data-mc] .mc-add-route { border-color:var(--dsw-alias-border-l2); }
[data-mc] .mc-goal-input { margin-top:2px; }
[data-mc] .mc-review { border:1px solid var(--dsw-alias-border-l1); border-left:3px solid var(--dsw-alias-brand-primary); border-radius:12px; padding:14px 16px; background:var(--dsw-alias-bg-layer-1); margin-top:14px; display:flex; flex-direction:column; gap:8px; }
[data-mc] .mc-review-head { display:flex; align-items:center; gap:9px; flex-wrap:wrap; }
[data-mc] .mc-review-head h3 { font-size:13.5px; font-weight:650; margin:0; }
[data-mc] .mc-review-text summary { cursor:pointer; color:var(--dsw-alias-brand-primary); font-size:12px; font-weight:600; }
[data-mc] .mc-review-text pre, [data-mc] .mc-integration-text { white-space:pre-wrap; word-break:break-word; background:var(--dsw-alias-bg-layer-2); border:1px solid var(--dsw-alias-border-l1); border-radius:9px; padding:10px; font-size:11.5px; max-height:320px; overflow:auto; margin:7px 0 0; }
 [data-mc] .mc-integration { border-left-color:var(--dsw-alias-state-success); }
 [data-mc] .mc-integration-text { margin-top:0; }
[data-mc] .mc-templates { margin-bottom:14px; }
[data-mc] .mc-template-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(240px,1fr)); gap:12px; margin-top:8px; }
[data-mc] .mc-template { display:flex; flex-direction:column; gap:8px; border:1px solid var(--dsw-alias-border-l1); border-radius:13px; padding:14px; background:var(--dsw-alias-bg-layer-1); transition:border-color .15s; }
[data-mc] .mc-template:hover { border-color:var(--dsw-alias-border-l2); }
[data-mc] .mc-template:focus-visible { outline:2px solid var(--dsw-alias-brand-primary); outline-offset:2px; }
[data-mc] .mc-template-head { display:flex; align-items:center; justify-content:space-between; gap:8px; }
[data-mc] .mc-template-head h3 { font-size:13.5px; font-weight:650; margin:0; overflow-wrap:anywhere; }
[data-mc] .mc-template-desc { color:var(--dsw-alias-label-secondary); font-size:12px; margin:0; flex:1 1 auto; }
[data-mc] .mc-template-count { color:var(--dsw-alias-label-secondary); font-size:11px; white-space:nowrap; }
[data-mc] .mc-template-actions { display:flex; justify-content:flex-end; margin-top:2px; }
[data-mc] .mc-history { margin-top:16px; }
[data-mc] .mc-history-list { display:flex; flex-direction:column; gap:8px; margin-top:8px; }
[data-mc] .mc-history-row { display:flex; align-items:center; gap:10px; flex-wrap:wrap; border:1px solid var(--dsw-alias-border-l1); border-radius:11px; padding:9px 12px; background:var(--dsw-alias-bg-layer-1); }
[data-mc] .mc-history-id { color:var(--dsw-alias-label-secondary); font-size:11px; background:var(--dsw-alias-bg-layer-2); padding:1px 7px; border-radius:6px; font-family:ui-monospace,monospace; }
[data-mc] .mc-history-goal { flex:1 1 180px; min-width:0; font-size:12.5px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
[data-mc] .mc-history-time { color:var(--dsw-alias-label-secondary); font-size:11px; font-family:ui-monospace,monospace; white-space:nowrap; }
[data-mc] .mc-history-empty { color:var(--dsw-alias-label-secondary); font-size:12px; margin:8px 0 0; }
 [data-mc] button:focus-visible, [data-mc] input:focus-visible, [data-mc] select:focus-visible, [data-mc] textarea:focus-visible, [data-mc] summary:focus-visible { outline:2px solid var(--dsw-alias-brand-primary); outline-offset:2px; }
@container modelcrew (max-width: 680px) {
  [data-mc] .mc-editor-grid { grid-template-columns:minmax(0,1fr); }
  [data-mc] .mc-workspace { max-width:200px; }
  [data-mc] .mc-profile-grid { grid-template-columns:minmax(0,1fr); }
  [data-mc] .mc-model-grid { grid-template-columns:minmax(0,1fr); }
}
@container modelcrew (max-width: 480px) {
  [data-mc] .mc-header, [data-mc] .mc-run-hero, [data-mc] .mc-profiles-bar { align-items:flex-start; flex-direction:column; }
  [data-mc] .mc-header-actions, [data-mc] .mc-run-actions { width:100%; justify-content:space-between; }
  [data-mc] .mc-config-toggles { flex-direction:column; align-items:flex-start; }
}
@media (max-width: 480px) {
  [data-mc].mc-page { padding:12px 12px 18px; }
}
@media (prefers-reduced-motion: reduce) {
  [data-mc] * { transition:none !important; animation:none !important; }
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
    };
  },
});
