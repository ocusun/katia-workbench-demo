(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Katia = api;
})(globalThis, function () {
  'use strict';

  const projects = [
    { id: 'ops', name: 'AI 조직 운영', short: '조직 운영', color: 'blue', output: '업무 대시보드 · 공통 지식베이스' },
    { id: 'expo', name: '2027 전시사업', short: '전시사업', color: 'purple', output: '전시 실행안 · 기업 유치 DB' },
    { id: 'exam', name: '민간자격·실기', short: '자격·실기', color: 'teal', output: '실기검정 운영안 · 평가표' },
    { id: 'market', name: '애프터마켓', short: '애프터마켓', color: 'orange', output: '플랫폼 개선안 · 운영 지표' },
    { id: 'pbv', name: 'PBV·미래차', short: 'PBV·미래차', color: 'blue', output: '협력기업 지도 · 사업 제안' },
    { id: 'global', name: '해외·탄소감축', short: '해외·탄소', color: 'teal', output: '타당성 검토 · MRV 설계안' },
    { id: 'standard', name: '표준·인증·통계', short: '표준·인증', color: 'purple', output: '업무 체크리스트 · 검증 도구' },
  ];
  const statuses = { todo: '할 일', doing: '진행 중', review: '검토 대기', done: '완료' };
  const priorities = { high: '높음', normal: '보통', low: '낮음' };
  const owners = ['사업 담당', '전시 담당', '자격·인증 담당', '운영 지원'];
  const phases = [
    { id: 'week', label: '첫 주', title: '업무와 자료 파악', detail: '긴급 업무, 접근권한, 자료를 확인하고 우선순위를 확정합니다.' },
    { id: 'month', label: '30일', title: '우선 사업 착수', detail: '전시, 실기검정, 플랫폼의 주요 과제와 공통 업무 체계를 시작합니다.' },
    { id: 'quarter', label: '60–90일', title: '자동화 실증과 성과 보고', detail: '반복업무 2~3건을 실증하고 절감 시간과 사업 진척을 보고합니다.' },
  ];
  const draftTypes = { report: '진척 보고', email: '제안 메일', meeting: '회의 안건', checklist: '검토 체크리스트' };

  function dateKey(date = new Date()) {
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
  }
  function dayFrom(today, offset) {
    const [year, month, day] = today.split('-').map(Number);
    return dateKey(new Date(year, month - 1, day + offset, 12));
  }
  function id() {
    return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }
  const projectName = project => projects.find(item => item.id === project)?.name || '미분류';
  const isOpen = task => task.status !== 'done';
  const isLate = (task, today) => isOpen(task) && Boolean(task.due) && task.due < today;
  const dueWithin = (task, today, days = 7) => isOpen(task) && task.due >= today && task.due <= dayFrom(today, days);
  const normalize = value => String(value ?? '').trim().toLocaleLowerCase('ko');
  function metrics(tasks, today) {
    const done = tasks.filter(task => !isOpen(task)).length;
    return { open: tasks.length - done, late: tasks.filter(task => isLate(task, today)).length,
      review: tasks.filter(task => task.status === 'review').length, done,
      progress: tasks.length ? Math.round(done / tasks.length * 100) : 0,
      saved: tasks.filter(task => !isOpen(task)).reduce((total, task) => total + (Number(task.minutes) || 0), 0) };
  }
  function taskOrder(a, b, today) {
    const priority = { high: 0, normal: 1, low: 2 };
    return Number(!isOpen(a)) - Number(!isOpen(b)) || Number(isLate(b, today)) - Number(isLate(a, today)) ||
      (a.due || '9999').localeCompare(b.due || '9999') || priority[a.priority] - priority[b.priority] || a.title.localeCompare(b.title, 'ko');
  }
  function selectTasks(tasks, { query = '', project = '', status = '', scope = '' } = {}, today) {
    const needle = normalize(query);
    return tasks.filter(task => {
      if (project && task.project !== project) return false;
      if (status && task.status !== status) return false;
      if (scope === 'late' && !isLate(task, today)) return false;
      if (scope === 'open' && !isOpen(task)) return false;
      if (scope === 'today' && (!isOpen(task) || task.due !== today)) return false;
      return !needle || normalize([task.title, task.owner, projectName(task.project), task.notes].join(' ')).includes(needle);
    }).sort((a, b) => taskOrder(a, b, today));
  }
  function sampleData(today) {
    const rows = [
      ['expo','전시 참가 후보군 1차 검토','전시 담당',-2,'review','high','후보군을 업종별로 분류하고 유치 사유를 검토합니다.'],
      ['ops','미처리 업무와 자료 접근권한 점검','운영 지원',0,'doing','high','업무 목록과 자료 위치를 정리합니다.'],
      ['exam','실기검정 평가 항목 초안 검토','자격·인증 담당',1,'review','high','평가 항목과 판정 기준을 분리합니다.'],
      ['market','K-TUNE 입점 절차 개선안 작성','사업 담당',2,'doing','normal','입점 흐름과 자주 묻는 문의를 정리합니다.'],
      ['pbv','PBV 국내외 협력 유형 분류','사업 담당',3,'todo','normal','특장, 공간 설계, 콘텐츠 기업 유형을 구분합니다.'],
      ['global','수출 국가별 확인 항목 정리','사업 담당',5,'todo','normal','현지 시험기관과 인증 확인 범위를 정리합니다.'],
      ['standard','인증 서류 누락 체크리스트 작성','자격·인증 담당',6,'doing','normal','서류 목록에 검증 담당과 확인 근거를 기록합니다.'],
      ['expo','전시 운영 지표 초안 정리','전시 담당',8,'todo','low','유치, 회신, 협상 단계의 집계 기준을 정합니다.'],
      ['ops','90일 실행 과제 분류','운영 지원',-4,'done','normal','첫 주, 30일, 60~90일 과제를 나누었습니다.',55,'week'],
      ['expo','전시 벤치마킹 항목 정리','전시 담당',-3,'done','normal','국내외 전시 비교 항목을 정리했습니다.',40,'month'],
      ['exam','실기 운영 자료 목록 초안','자격·인증 담당',-1,'done','low','평가·운영·교육 자료를 분류했습니다.',30,'month'],
    ];
    return { schema: 1, tasks: rows.map(([project, title, owner, due, status, priority, notes, minutes = 0, phase], index) => ({
      id: `sample-${index + 1}`, project, title, owner, due: dayFrom(today, due), status, priority, notes, minutes,
      phase: phase || (index === 1 ? 'week' : index >= 5 ? 'quarter' : 'month'), created: dayFrom(today, -7),
      completed: status === 'done' ? dayFrom(today, due) : null,
    })), drafts: [{ id: 'sample-draft', type: 'email', title: '2027 전시 참가 제안서 검토', project: 'expo', state: 'review',
      body: '2027 전시 참가를 검토할 후보군과 제안 범위를 논의합니다. 일정, 제공 조건과 담당자 검토가 필요합니다.', task: 'sample-1', created: today }] };
  }
  function makeDraft(type, task) {
    const context = `${projectName(task.project)} / ${task.title}`;
    const note = task.notes || '확인할 세부 내용을 입력해 주세요.';
    const due = task.due || '미정';
    const templates = {
      report: `■ 주요 과제\n${context}\n\n■ 진행 상황\n${statuses[task.status]} · 담당 ${task.owner || '미정'} · 기한 ${due}\n${note}\n\n■ 다음 조치\n결정 사항과 후속 일정 확인`,
      email: `안녕하세요.\n\n${context} 관련 협업을 제안드립니다.\n\n[제안 배경]\n${note}\n\n[협의 요청]\n가능한 일정과 협업 범위를 확인 부탁드립니다.\n\n감사합니다.\n${task.owner || '담당자'}`,
      meeting: `■ 회의 목적\n${context}\n\n■ 논의 사항\n${note}\n\n■ 결정 필요\n1. 담당과 기한 확정\n2. 보고·승인 범위 확인\n3. 후속 조치 정리`,
      checklist: `■ 검토 대상\n${context}\n\n□ 기초 자료와 출처 대조\n□ 누락 항목 검토\n□ 기한과 책임자 확인 (${due})\n□ 검토자 승인 기록\n\n참고\n${note}`,
    };
    return templates[type] || templates.report;
  }
  const transitions = { draft: ['review'], review: ['approved', 'returned'], returned: ['review'], approved: [] };
  function transitionDraft(draft, next) {
    if (!transitions[draft.state]?.includes(next)) return null;
    return { ...draft, state: next };
  }
  function weeklyReport(tasks, today) {
    const stats = metrics(tasks, today);
    const recent = tasks.filter(task => !isOpen(task) && task.completed && task.completed >= dayFrom(today, -6) && task.completed <= today);
    const soon = selectTasks(tasks, {}, today).filter(task => isLate(task, today) || dueWithin(task, today));
    const list = entries => entries.length ? entries.map(task => `- [${projectName(task.project)}] ${task.title} (${task.owner || '미배정'}, ${task.due || '기한 미정'})`).join('\n') : '- 해당 없음';
    return `KATIA 주간 업무 요약\n기준일 ${today}\n\n미완료 ${stats.open}건 / 기한 초과 ${stats.late}건 / 검토 대기 ${stats.review}건\n전체 완료율 ${stats.progress}% / 누적 기록 절감 ${stats.saved}분\n\n■ 최근 7일 완료\n${list(recent)}\n\n■ 기한 초과 및 향후 7일\n${list(soon)}\n\n■ 검토 요청\n${list(tasks.filter(task => task.status === 'review'))}`;
  }
  function csv(tasks) {
    const cell = value => {
      let safe = String(value ?? '');
      if (/^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/.test(safe)) safe = `'${safe}`;
      return `"${safe.replaceAll('"', '""')}"`;
    };
    const rows = [['업무','사업','담당','기한','상태','우선순위','절감 분','메모'], ...tasks.map(task => [task.title, projectName(task.project), task.owner, task.due, statuses[task.status], priorities[task.priority], task.minutes || 0, task.notes])];
    return '\uFEFF' + rows.map(row => row.map(cell).join(',')).join('\r\n');
  }
  return { projects, statuses, priorities, owners, phases, draftTypes, dateKey, dayFrom, id, projectName, isOpen, isLate, dueWithin, metrics, selectTasks, sampleData, makeDraft, transitionDraft, weeklyReport, csv };
});
