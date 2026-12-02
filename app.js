(() => {
  'use strict';
  const K = window.Katia;
  const today = K.dateKey();
  const main = document.getElementById('main');
  const dialog = document.getElementById('editor');
  const toast = document.getElementById('notification');
  const storageKey = 'katia-workbench-v1';
  const pages = {
    overview: ['업무 현황', 'grid'], tasks: ['업무 보드', 'list'], drafts: ['초안·검토', 'file'],
    knowledge: ['자료·인사이트', 'book'], roadmap: ['90일 로드맵', 'route'],
  };
  const glyphs = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    list: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/>',
    file: '<path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10zM13 3v7h7M8 14h8m-8 3h5"/>',
    book: '<path d="M12 6v15M3 4c4 0 7 .5 9 2 2-1.5 5-2 9-2v15c-4 0-7 .5-9 2-2-1.5-5-2-9-2z"/>',
    route: '<circle cx="5" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 6h8a4 4 0 0 1 0 8H9a2 2 0 0 0 0 4h8"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    check: '<path d="m5 12 5 5L20 7"/>', download: '<path d="M12 3v12m-4-4 4 4 4-4M5 16v4h14v-4"/>',
    calendar: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4m8-4v4M4 10h16"/>',
    bolt: '<path d="m13 2-8 12h6l-1 8 9-12h-6z"/>', flag: '<path d="M5 21V4m0 1c6-6 9 5 15 0v12c-6 5-9-6-15 0"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>', menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', shield: '<path d="m12 3 8 3v5c0 6-4 9-8 11-4-2-8-5-8-11V6z"/><path d="m9 12 2 2 4-4"/>',
    arrow: '<path d="m9 6 6 6-6 6"/>', spark: '<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>',
  };
  const icon = (name, size = 19) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyphs[name] || ''}</svg>`;
  const safe = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const dateLabel = date => date ? `${date.slice(5, 7)}.${date.slice(8, 10)}` : '미정';
  const todayLabel = new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric', weekday: 'long' }).format(new Date());
  const draftStates = { draft: '초안', review: '검토 대기', approved: '승인됨', returned: '수정 요청' };
  const knowledge = [
    ['ops','공통 업무 접수 기준','업무명, 책임 담당, 기한, 우선순위를 기록합니다. 자료의 열람 범위와 검토 담당도 함께 지정합니다.'],
    ['expo','기업 유치 실행 절차','후보군을 조사한 뒤 제안 초안을 작성합니다. 담당자가 후보와 조건을 검토하고 승인 여부를 기록합니다.'],
    ['exam','실기검정 운영 체크리스트','직무별 평가 기준, 평가위원 역할, 시행 일정, 검정 자료의 열람 권한을 구분하여 검토합니다.'],
    ['market','플랫폼 운영 지표 설계','회원사 입점, 상품 문의, 유입과 전환의 집계 기간 및 기준을 합의합니다.'],
    ['pbv','미래 모빌리티 협력 조사','특장, 공간, 콘텐츠 분야의 협업 유형과 전시 연계 가능성을 기록합니다. 아래 해외 사례는 참고 이미지에 제시된 비교 대상입니다.'],
    ['global','수출·감축 검토 기록','국가별 시험기관 및 인증 요건의 확인 경로를 남깁니다. 감축 산정에 필요한 자료와 검증 항목을 구분합니다.'],
    ['standard','인증 서류 누락 확인','필수 서류, 확인 근거와 검토 담당을 기록합니다. 통계는 원본 자료와 집계 결과를 교차 확인합니다.'],
  ];
  const caseStudies = [
    ['전기차 성능', 'Unplugged Performance'], ['특수목적 차량', 'UP.FIT'], ['고급 복원·전동화', 'Everrati'], ['레저·라이프스타일', 'QUQUQ'],
  ];
  let persistence = true;
  let data = K.sampleData(today);
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
    if (saved?.schema === 1 && Array.isArray(saved.tasks) && Array.isArray(saved.drafts)) data = saved;
  } catch { persistence = false; }
  let view = pageFromHash();
  let filters = { query: '', project: projectFromHash() ?? '', status: '', scope: '' };
  let resourceQuery = '';
  let modalTrigger;
  let noticeTimer;
  let menuOpen = false;
  let pendingView;

  function notify(message) {
    clearTimeout(noticeTimer);
    toast.textContent = message;
    toast.classList.add('visible');
    noticeTimer = setTimeout(() => toast.classList.remove('visible'), 2800);
  }
  function persist() {
    try { localStorage.setItem(storageKey, JSON.stringify(data)); }
    catch { persistence = false; }
  }
  function saveAndRender(message) {
    persist();
    render();
    notify(persistence ? message : `${message} 현재 탭에서만 유지됩니다.`);
  }
  function pageFromHash() {
    const [next] = location.hash.slice(1).split('?');
    return Object.hasOwn(pages, next) ? next : 'overview';
  }
  function projectFromHash(hash = location.hash) {
    const [page, query] = hash.slice(1).split('?');
    if (page !== 'tasks' || query === undefined) return null;
    const project = new URLSearchParams(query).get('project');
    return K.projects.some(item => item.id === project) ? project : '';
  }
  function navigate(page) {
    menuOpen = false;
    if (page === view) { renderNav(); main.focus(); return; }
    pendingView = page;
    location.hash = page;
  }
  function options(entries, selected) {
    return entries.map(([value, label]) => `<option value="${safe(value)}"${value === selected ? ' selected' : ''}>${safe(label)}</option>`).join('');
  }
  const projectOptions = () => K.projects.map(item => [item.id, item.name]);
  const tag = (text, type = '') => `<span class="tag ${type}">${safe(text)}</span>`;
  const cardHead = (title, sub, action = '') => `<div class="card-head"><div><h2>${title}</h2><p>${sub}</p></div>${action}</div>`;
  const action = (name, label, symbol = '', primary = false, attrs = '') => `<button class="button ${primary ? 'primary' : 'secondary'}" type="button" data-action="${name}" ${attrs}>${symbol ? icon(symbol, 17) : ''}${safe(label)}</button>`;
  const empty = (headline, detail) => `<div class="empty"><span class="empty-icon">${icon('list', 23)}</span><strong>${headline}</strong><p>${detail}</p></div>`;

  function renderNav() {
    document.getElementById('navigation').classList.toggle('is-open', menuOpen);
    document.getElementById('navigation').innerHTML = `<a href="#overview" class="brand" aria-label="KATIA 업무 현황"><span class="logo">K</span><span><strong>KATIA</strong><small>업무 워크벤치</small></span></a>
      <nav aria-label="주요 메뉴"><p class="rail-label">워크스페이스</p>${Object.entries(pages).map(([id, [name, image]]) => `<a href="#${id}"${id === view ? ' aria-current="page"' : ''}>${icon(image)}<span>${name}</span>${id === view ? '<i aria-hidden="true"></i>' : ''}</a>`).join('')}<a href="business.html">${icon('flag')}<span>사업별 실행 브리핑</span></a></nav>
      <div class="rail-bottom"><span class="rail-label">프로토타입</span><div class="workspace-pill"><span class="workspace-icon">${icon('shield', 17)}</span><span><b>샘플 워크스페이스</b><small>${persistence ? '이 브라우저에 저장' : '현재 탭에 저장'}</small></span></div></div>`;
    document.getElementById('topbar').innerHTML = `<div class="breadcrumbs"><button type="button" data-action="menu" class="icon-button mobile-menu" aria-label="메뉴" aria-expanded="${menuOpen}" aria-controls="navigation">${icon('menu')}</button><span>워크스페이스</span>${icon('arrow', 13)}<strong>${pages[view][0]}</strong></div><div class="bar-actions"><button type="button" class="search-trigger" data-action="search" aria-label="업무 검색">${icon('search', 17)}<span>업무 검색</span><kbd>/</kbd></button>${action('create', '새 업무', 'plus', true)}</div>`;
  }
  function summaryCard(label, value, unit, note, image, color, scope) {
    return `<button type="button" class="stat-card" data-action="metric" data-scope="${scope}"><span class="stat-top"><span>${label}</span><span class="stat-icon ${color}">${icon(image, 18)}</span></span><strong>${value}<small>${unit}</small></strong><span class="stat-note">${note}</span></button>`;
  }
  function statusTag(task) { return tag(K.statuses[task.status], `status-${task.status}`); }
  function taskRows(tasks) {
    if (!tasks.length) return empty('해당 업무가 없습니다', '다른 필터를 선택하거나 새 업무를 등록하세요.');
    return `<div class="table-wrap"><table><thead><tr><th scope="col">업무</th><th scope="col">담당</th><th scope="col">기한</th><th scope="col">상태</th></tr></thead><tbody>${tasks.map(task => `<tr><td><button class="task-link" type="button" data-action="edit" data-id="${safe(task.id)}">${safe(task.title)}</button><small>${safe(K.projectName(task.project))}${task.priority === 'high' ? ' <span class="priority">· 중요</span>' : ''}</small></td><td>${safe(task.owner || '미배정')}</td><td><time class="${K.isLate(task, today) ? 'late' : ''}"${task.due ? ` datetime="${safe(task.due)}"` : ''}>${dateLabel(task.due)}</time></td><td>${statusTag(task)}</td></tr>`).join('')}</tbody></table></div>`;
  }
  function projectCards() {
    return K.projects.map(project => {
      const tasks = data.tasks.filter(task => task.project === project.id);
      const m = K.metrics(tasks, today);
      return `<button type="button" class="project-row" data-action="project" data-project="${project.id}"><span class="project-icon ${project.color}">${icon('flag', 16)}</span><span class="project-copy"><b>${project.name}</b><small>${m.done} / ${tasks.length} 완료</small></span><span class="mini-progress" aria-hidden="true"><i style="--value:${m.progress}%"></i></span><span class="project-percent">${m.progress}%</span></button>`;
    }).join('');
  }
  function overview() {
    const m = K.metrics(data.tasks, today);
    const queue = K.selectTasks(data.tasks, { scope: 'open' }, today).slice(0, 5);
    return `<section class="intro"><div><div class="eyebrow">샘플 워크스페이스</div><h1>업무 현황</h1><p>처리할 일과 사업별 진척을 한눈에 확인하세요.</p></div><span class="date-pill">${icon('calendar', 17)}${safe(todayLabel)}</span></section>
      <section class="hero" aria-labelledby="hero-title"><div class="hero-copy"><span class="hero-label">${icon('bolt', 15)} 오늘의 운영 브리핑</span><h2 id="hero-title">${m.late ? `기한을 넘긴 업무 ${m.late}건` : '기한을 넘긴 업무가 없습니다'}</h2><p>${m.review ? `검토 대기 ${m.review}건을 확인하고 다음 조치를 정리하세요.` : '다음 기한과 우선순위를 확인하세요.'}</p><div class="hero-actions">${action('metric', '우선 업무 보기', 'list', false, 'data-scope="' + (m.late ? 'late' : 'open') + '"')}${action('report', '주간 보고 만들기', 'file')}</div></div><div class="hero-progress"><div class="ring" style="--value:${m.progress}%"><span>${m.progress}<small>%</small></span></div><div><strong>전체 완료율</strong><span>${m.done} / ${data.tasks.length}건 완료</span></div></div></section>
      <section class="stats" aria-label="업무 지표">${summaryCard('미완료 업무',m.open,'건','전체 사업 기준','list','blue','open')}${summaryCard('기한 초과',m.late,'건','즉시 확인이 필요한 업무','clock','orange','late')}${summaryCard('검토 대기',m.review,'건','담당자 확인이 필요한 업무','shield','purple','review')}${summaryCard('기록된 절감 시간',m.saved,'분','완료 업무의 입력값 합계','bolt','teal','done')}</section>
      <div class="overview-grid"><section class="panel">${cardHead('우선 업무', '미완료 업무를 기한과 우선순위로 정렬합니다.', '<a class="subtle-link" href="#tasks">전체 업무</a>')}${taskRows(queue)}</section><section class="panel">${cardHead('사업별 진척', '7개 사업의 완료 현황입니다.', '<a class="subtle-link" href="business.html">실행안 보기</a>')}${projectCards()}</section></div>`;
  }
  function heading(title, subtitle, controls = '') {
    return `<section class="intro"><div><h1>${title}</h1><p>${subtitle}</p></div><div class="section-actions">${controls}</div></section>`;
  }
  function tasksPage() {
    return `${heading('업무 보드', '접수부터 검토와 완료까지 업무를 관리합니다.', action('csv','CSV 내보내기','download') + action('report','주간 보고','file'))}
      <section class="panel"><div class="filters"><label class="input-icon">${icon('search', 17)}<span class="sr-only">업무 검색</span><input id="task-search" placeholder="업무명, 담당, 메모 검색" value="${safe(filters.query)}" autocomplete="off"></label>
      <label><span class="sr-only">사업 선택</span><select id="filter-project">${options([['','전체 사업'], ...projectOptions()], filters.project)}</select></label><label><span class="sr-only">상태 선택</span><select id="filter-status">${options([['','전체 상태'], ...Object.entries(K.statuses)], filters.status)}</select></label>
      <button type="button" data-action="clear" class="text-button">초기화</button></div><div class="filter-scope" aria-label="기한 필터">${[['','전체'],['open','미완료'],['today','오늘 마감'],['late','기한 초과']].map(([id,name])=>`<button type="button" data-action="scope" data-scope="${id}" aria-pressed="${filters.scope === id}">${name}</button>`).join('')}<span id="result-count" role="status"></span></div><div id="task-results"></div></section>`;
  }
  function renderTaskResults() {
    const result = K.selectTasks(data.tasks, filters, today);
    document.getElementById('result-count').textContent = `${result.length}건`;
    document.getElementById('task-results').innerHTML = taskRows(result);
  }
  function draftsPage() {
    const order = { review: 0, returned: 1, draft: 2, approved: 3 };
    const drafts = [...data.drafts].sort((a,b) => order[a.state] - order[b.state]);
    return `${heading('초안·검토', '업무 정보로 템플릿을 채우고, 검토자가 승인하거나 수정을 요청합니다.', action('new-draft','초안 만들기','spark',true))}
      <section class="panel">${cardHead('초안 문서', `검토 대기 ${drafts.filter(d => d.state === 'review').length}건 · 총 ${drafts.length}건`)}
      ${drafts.length ? `<div class="draft-list">${drafts.map(d => `<button type="button" class="draft-row" data-action="draft" data-id="${safe(d.id)}"><span class="project-icon blue">${icon('file')}</span><span><strong>${safe(d.title)}</strong><small>${safe(K.projectName(d.project))} · ${safe(K.draftTypes[d.type])}</small></span>${tag(draftStates[d.state], `draft-${d.state}`)}${icon('arrow', 16)}</button>`).join('')}</div>` : empty('작성된 초안이 없습니다', '등록된 업무를 선택해 초안 문서를 만드세요.')}</section>`;
  }
  function knowledgePage() {
    return `${heading('자료·인사이트', '사업별 운영 기준과 모빌리티 산업 참고 사례를 빠르게 찾습니다.')}
      <section class="panel"><div class="filters"><label class="input-icon">${icon('search', 17)}<span class="sr-only">자료 검색</span><input id="resource-search" placeholder="사업 이름, 자료, 사례 검색" value="${safe(resourceQuery)}" autocomplete="off"></label></div><div id="resource-results"></div></section>`;
  }
  function renderResources() {
    const term = resourceQuery.trim().toLowerCase();
    const matches = knowledge.filter(([project,title,body]) => `${K.projectName(project)} ${title} ${body}`.toLowerCase().includes(term));
    const showCases = !term || ['pbv','미래','해외','튜닝','모빌리티',...caseStudies.flat()].some(s => s.toLowerCase().includes(term));
    const guides = matches.length ? `<div class="resources">${matches.map(([project,title,body]) => `<details><summary>${icon('book',17)}<b>${title}</b><small>${K.projectName(project)}</small></summary><p>${body}</p></details>`).join('')}</div>` : '';
    const cases = showCases ? `<section class="insights"><h2>튜닝에서 모빌리티 커스터마이징으로</h2><p>참고 이미지의 네 가지 해외 사례입니다. 협력 후보를 조사할 때 분야별 비교 기준으로 활용하세요.</p><div class="case-grid">${caseStudies.map(([title,name])=>`<article><h3>${title}</h3><p>${name}</p></article>`).join('')}</div></section>` : '';
    document.getElementById('resource-results').innerHTML = guides + cases || empty('검색 결과가 없습니다','다른 키워드로 검색하세요.');
  }
  function roadmapPage() {
    return `${heading('90일 로드맵', '단계별 계획과 업무 완료 현황을 확인합니다.')}
      <div class="phase-grid">${K.phases.map(phase => {
        const tasks = K.selectTasks(data.tasks.filter(task => task.phase === phase.id), {}, today);
        const m = K.metrics(tasks,today);
        return `<section class="panel phase"><span class="phase-label">${phase.label}</span><h2>${phase.title}</h2><p>${phase.detail}</p><div class="phase-metric"><span>${m.done} / ${tasks.length}건 완료</span><b>${m.progress}%</b></div><div class="mini-progress" aria-hidden="true"><i style="--value:${m.progress}%"></i></div><ul>${tasks.map(task => `<li><span>${icon(task.status === 'done' ? 'check' : 'clock', 15)} <button type="button" class="task-link" data-action="edit" data-id="${safe(task.id)}">${safe(task.title)}</button></span>${statusTag(task)}</li>`).join('') || '<li>이 단계에 배정된 업무가 없습니다.</li>'}</ul></section>`;
      }).join('')}</div>`;
  }
  function render() {
    renderNav();
    main.innerHTML = { overview, tasks: tasksPage, drafts: draftsPage, knowledge: knowledgePage, roadmap: roadmapPage }[view]();
    if (view === 'tasks') renderTaskResults();
    if (view === 'knowledge') renderResources();
    document.title = `${pages[view][0]} | KATIA 업무 워크벤치`;
  }

  function modal(title, intro, content, actions) {
    if (!dialog.open) modalTrigger = document.activeElement;
    dialog.innerHTML = `<div class="dialog-top"><div><h2 id="dialog-title">${safe(title)}</h2>${intro ? `<p>${safe(intro)}</p>` : ''}</div><button type="button" class="icon-button" data-action="close" aria-label="닫기">${icon('close')}</button></div>${content}<div class="dialog-footer">${actions}</div>`;
    if (!dialog.open) dialog.showModal();
    (dialog.querySelector('[data-autofocus]') || dialog.querySelector('[data-action="close"]')).focus();
  }
  const submit = label => `<button class="button primary" type="submit" form="edit-form">${safe(label)}</button>`;
  function taskEditor(task) {
    const t = task || { project: filters.project || 'ops', status: 'todo', priority: 'normal', phase: 'week', minutes: 0 };
    modal(task ? '업무 편집' : '새 업무', '담당자와 기한을 기록하면 업무 현황에 바로 반영됩니다.', `<form id="edit-form" data-form="task" data-id="${safe(t.id)}" class="form-grid">
      <label class="wide">업무명<input name="title" required maxlength="100" value="${safe(t.title)}" data-autofocus></label>
      <label>사업<select name="project">${options(projectOptions(), t.project)}</select></label>
      <label>담당<select name="owner">${options([['','미배정'], ...K.owners.map(x=>[x,x])], t.owner || '')}</select></label>
      <label>기한<input type="date" name="due" value="${safe(t.due)}"></label>
      <label>상태<select name="status">${options(Object.entries(K.statuses),t.status)}</select></label>
      <label>우선순위<select name="priority">${options(Object.entries(K.priorities),t.priority)}</select></label>
      <label>로드맵 단계<select name="phase">${options(K.phases.map(x=>[x.id,x.label]),t.phase)}</select></label>
      <label class="wide">절감 시간 (분)<input type="number" min="0" max="99999" name="minutes" value="${safe(t.minutes || 0)}"></label>
      <label class="wide">메모<textarea name="notes" rows="3" maxlength="2000">${safe(t.notes)}</textarea></label>
      </form>`, `${task ? action('delete-task','업무 삭제','',false,`data-id="${safe(t.id)}"`) + action('new-draft','이 업무로 초안','spark',false,`data-id="${safe(t.id)}"`) : ''}${submit('저장')}`);
  }
  function draftEditor(draft) {
    const editable = ['draft','returned'].includes(draft.state);
    const body = `<form id="edit-form" data-form="draft" data-id="${safe(draft.id)}" class="form-grid"><label class="wide">제목<input name="title" maxlength="120" required value="${safe(draft.title)}"${editable ? '' : ' readonly'}></label><label class="wide">문서 내용<textarea name="body" rows="12" maxlength="12000" required${editable ? '' : ' readonly'}>${safe(draft.body)}</textarea></label></form>`;
    const attrs = `data-id="${safe(draft.id)}"`;
    const change = (value, label, primary) => action('transition',label,'',primary,`${attrs} data-state="${value}"`);
    const buttons = editable ? submit('초안 저장') + change('review','검토 요청',true) : draft.state === 'review' ? change('returned','수정 요청',false) + change('approved','승인',true) : action('copy-draft','승인 문구 복사','file',true,attrs);
    modal(`${K.draftTypes[draft.type]} · ${draftStates[draft.state]}`, '업무 정보로 채운 템플릿입니다. 이 화면에서 외부로 발송되는 메시지는 없습니다.', body, buttons);
  }
  function newDraft(taskId) {
    if (!data.tasks.length) { notify('먼저 업무를 등록하세요.'); return; }
    modal('초안 만들기','업무와 문서 유형을 고르면 초안이 열립니다.', `<form id="edit-form" data-form="new-draft" class="form-grid"><label class="wide">업무<select name="task" data-autofocus>${options(K.selectTasks(data.tasks,{},today).map(t=>[t.id,t.title]),taskId)}</select></label><label class="wide">문서 유형<select name="type">${options(Object.entries(K.draftTypes),'report')}</select></label></form>`, submit('템플릿 채우기'));
  }
  function reportDialog() {
    modal('주간 업무 보고','현재 업무 상태를 기준으로 집계했습니다. 내용을 검토한 후 복사하세요.', `<div class="form-grid"><label class="wide">보고 내용<textarea id="report-output" rows="15" readonly data-autofocus>${safe(K.weeklyReport(data.tasks,today))}</textarea></label></div>`, action('copy-report','보고 내용 복사','file',true));
  }
  function applyDraftEdits(draft) {
    const form = dialog.querySelector('form');
    if (!form.reportValidity()) return null;
    const values = new FormData(form);
    const title = String(values.get('title')).trim();
    const body = String(values.get('body')).trim();
    if (!title || !body) { notify('제목과 문서 내용을 입력하세요.'); return null; }
    return { ...draft, title, body };
  }
  async function copy(value) {
    try { await navigator.clipboard.writeText(value); notify('클립보드에 복사했습니다.'); }
    catch {
      const field = dialog.querySelector('textarea');
      field?.focus(); field?.select();
      if (document.execCommand('copy')) notify('클립보드에 복사했습니다.');
      else notify('선택한 내용을 Ctrl+C로 복사하세요.');
    }
  }
  function downloadCsv() {
    const url = URL.createObjectURL(new Blob([K.csv(K.selectTasks(data.tasks, filters, today))], { type:'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url; link.download = `katia-tasks-${today}.csv`; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify('현재 필터의 업무를 내보냈습니다.');
  }
  function setFilter(next) {
    filters = { query:'', project:'', status:'', scope:'', ...next };
    if (view === 'tasks') render();
    else navigate('tasks');
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const { action: key, id, scope, project, state } = button.dataset;
    if (key === 'menu') { menuOpen = !menuOpen; renderNav(); document.querySelector('.mobile-menu')?.focus(); }
    if (key === 'close') dialog.close();
    if (key === 'create') taskEditor();
    if (key === 'edit') { const task = data.tasks.find(t => t.id === id); if (task) taskEditor(task); }
    if (key === 'report') reportDialog();
    if (key === 'csv') downloadCsv();
    if (key === 'copy-report') copy(dialog.querySelector('#report-output').value);
    if (key === 'metric') setFilter(['review','done'].includes(scope) ? { status:scope } : { scope });
    if (key === 'project') setFilter({ project });
    if (key === 'clear') setFilter({});
    if (key === 'scope') {
      filters.scope = scope;
      document.querySelectorAll('[data-action="scope"]').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.scope === scope)));
      renderTaskResults();
    }
    if (key === 'search') focusSearch();
    if (key === 'new-draft') newDraft(id);
    if (key === 'draft') { const draft = data.drafts.find(d => d.id === id); if (draft) draftEditor(draft); }
    if (key === 'copy-draft') { const draft = data.drafts.find(d => d.id === id); if (draft?.state === 'approved') copy(draft.body); }
    if (key === 'transition') {
      let draft = data.drafts.find(d => d.id === id);
      if (!draft) return;
      if (state === 'review') draft = applyDraftEdits(draft);
      const updated = draft && K.transitionDraft(draft, state);
      if (!updated) return;
      data.drafts = data.drafts.map(d => d.id === id ? updated : d);
      saveAndRender(`문서 상태가 ‘${draftStates[state]}’으로 변경되었습니다.`);
      draftEditor(updated);
    }
    if (key === 'delete-task') modal('업무 삭제','업무를 삭제하면 지표와 주간 보고에도 반영됩니다.', '<div class="form-grid"><p class="wide">연결된 초안의 내용은 보관됩니다.</p></div>', action('edit','취소','',false,`data-id="${safe(id)}"`) + action('confirm-delete','삭제','',true,`data-id="${safe(id)}"`));
    if (key === 'confirm-delete') {
      data.tasks = data.tasks.filter(t => t.id !== id);
      data.drafts = data.drafts.map(d => d.task === id ? {...d,task:null} : d);
      dialog.close(); saveAndRender('업무를 삭제했습니다.');
    }
  });
  dialog.addEventListener('submit', event => {
    event.preventDefault();
    const form = event.target;
    const values = Object.fromEntries(new FormData(form));
    const currentId = form.dataset.id;
    if (form.dataset.form === 'task') {
      const previous = data.tasks.find(t => t.id === currentId);
      const title = values.title.trim();
      if (!title) { notify('업무명을 입력하세요.'); return; }
      const task = { ...values, title, id: previous?.id || K.id(), created: previous?.created || today,
        minutes: Number(values.minutes) || 0, completed: values.status === 'done' ? (previous?.completed || today) : null };
      data.tasks = previous ? data.tasks.map(t => t.id === currentId ? task : t) : [...data.tasks,task];
      dialog.close(); saveAndRender(previous ? '업무를 수정했습니다.' : '새 업무를 등록했습니다.');
    }
    if (form.dataset.form === 'new-draft') {
      const task = data.tasks.find(t=>t.id === values.task);
      if (!task || !Object.hasOwn(K.draftTypes,values.type)) return;
      const draft = { id: K.id(), type:values.type, title:task.title, project:task.project, body:K.makeDraft(values.type,task), task:task.id, state:'draft', created:today };
      data.drafts.push(draft);
      saveAndRender('템플릿 초안을 만들었습니다.'); draftEditor(draft);
    }
    if (form.dataset.form === 'draft') {
      const draft = data.drafts.find(d=>d.id === currentId);
      if (!draft || !['draft','returned'].includes(draft.state)) return;
      const updated = applyDraftEdits(draft);
      if (!updated) return;
      data.drafts = data.drafts.map(d=>d.id === currentId ? updated : d);
      saveAndRender('초안을 저장했습니다.');
    }
  });
  dialog.addEventListener('close', () => (modalTrigger?.isConnected ? modalTrigger : main).focus());
  document.addEventListener('input', event => {
    if (event.target.id === 'task-search') { filters.query = event.target.value; renderTaskResults(); }
    if (event.target.id === 'resource-search') { resourceQuery = event.target.value; renderResources(); }
  });
  document.addEventListener('change', event => {
    if (event.target.id === 'filter-project') { filters.project = event.target.value; renderTaskResults(); }
    if (event.target.id === 'filter-status') { filters.status = event.target.value; renderTaskResults(); }
  });
  function focusSearch() {
    if (view === 'tasks') document.getElementById('task-search').focus();
    else { navigate('tasks'); pendingView = 'search'; }
  }
  document.addEventListener('keydown', event => {
    if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !dialog.open && !event.target.matches('input,select,textarea,[contenteditable]')) { event.preventDefault(); focusSearch(); }
    if (event.key === 'Escape' && menuOpen && !dialog.open) { menuOpen = false; renderNav(); document.querySelector('.mobile-menu')?.focus(); }
  });
  document.querySelector('.skip').addEventListener('click', event => {
    event.preventDefault();
    main.focus();
  });
  window.addEventListener('hashchange', event => {
    const next = pageFromHash();
    const routeProject = projectFromHash();
    const previousProject = projectFromHash(new URL(event.oldURL).hash);
    if (next === view && !pendingView && routeProject === previousProject) return;
    if (routeProject !== null || (next === 'tasks' && previousProject !== null && !pendingView)) {
      filters = { query: '', project: routeProject ?? '', status: '', scope: '' };
    }
    if (dialog.open) dialog.close();
    menuOpen = false; view = next; render(); window.scrollTo(0,0);
    if (pendingView === 'search' && view === 'tasks') document.getElementById('task-search').focus();
    else main.focus({ preventScroll:true });
    pendingView = undefined;
  });
  if (!localStorageAvailable()) persistence = false;
  function localStorageAvailable() {
    try { void localStorage.length; return true; } catch { return false; }
  }
  render();
})();
