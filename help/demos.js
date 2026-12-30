/* 사내 서비스 공통 사용 팁 v1 — 시연 목록. stage.html(실제 공통 로더·부품) 안에서 진짜 공통 부품을 움직인다
 *   항목 id 를 바꾸거나 추가하면 js/help/v1.js 의 IDS 도 같이 고친다(사용 팁 버튼 'NEW' 표시 기준)
 *   html(id)  : stage.html 이 파싱 중에 본문으로 적는 마크업(실제 서비스와 같은 클래스)
 *   setup(W)  : stage 로드 뒤 화면 준비(공통 부품 생성 등). W = stage 의 window
 *   run(P)    : 부모(index.html)의 재생기 P 로 커서를 움직이며 실제 요소를 누름
 */
(function (global) {
    'use strict';

    var COLS = [
        { k: 'p', t: '프로젝트명' }, { k: 'v', t: '패키지 버전' }, { k: 'n', t: '호스트명' },
        { k: 'ip', t: '빌드 노드 IP' }, { k: 's', t: '상태' }, { k: 'd', t: '빌드 일시' }
    ];
    var ROWS = [
        { p: 'AMF', v: 'R2.18.12', n: 'build-rhel8-01', ip: '192.0.2.11', s: 'Active', d: '2026-12-20 09:12', m: 'SBI 라우팅 개선 및 N2 핸드오버 시 컨텍스트 해제 지연 수정' },
        { p: 'SMF', v: 'R1.7.18', n: 'build-rhel9-02', ip: '192.0.2.12', s: 'Active', d: '2026-12-20 08:40', m: 'PFCP 세션 재수립 로직 보강' },
        { p: 'UDM', v: 'R3.9.24', n: 'build-rhel8-03', ip: '192.0.2.13', s: 'Holding', d: '2026-12-19 18:02', m: 'Coverity 게이트 미통과 — 신규 결함 2건(NULL 역참조, 자원 누수) 확인 후 재빌드 예정' },
        { p: 'PCF', v: 'R1.4.5', n: 'build-rhel9-01', ip: '192.0.2.14', s: 'Active', d: '', m: '정책 규칙 캐시 만료 시각 설정값 추가' },
        { p: 'NRF', v: 'R2.3.1', n: 'build-rhel8-02', ip: '192.0.2.15', s: 'Wait', d: '2026-12-18 11:05', m: 'NF 프로필 갱신 주기 조정' },
        { p: 'AUSF', v: 'R1.2.9', n: 'build-rhel9-03', ip: '192.0.2.16', s: 'Active', d: '2026-12-17 16:48', m: '5G-AKA 재동기화 실패 시 오류 코드 매핑 수정 및 로그 보강' },
        { p: 'NSSF', v: 'R1.1.3', n: 'build-rhel8-04', ip: '192.0.2.17', s: 'Finish', d: '2026-12-16 10:20', m: '슬라이스 선택 정책 기본값 정리' },
        { p: 'SMSF', v: 'R1.0.8', n: 'build-rhel9-04', ip: '192.0.2.18', s: 'Active', d: '2026-12-15 14:33', m: 'MT SMS 재전송 간격 조정' }
    ];
    // 페이지 넘기기 시연용 128건
    var MANY = [];
    for (var i = 0; i < 128; i++) {
        var b = ROWS[i % ROWS.length];
        MANY.push({ p: b.p, v: b.v.replace(/\d+$/, function (x) { return +x + Math.floor(i / 8); }), n: b.n, ip: '192.0.2.' + (11 + i % 200), s: b.s, d: b.d, m: b.m });
    }

    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function td(r, c, o) {
        var v = r[c.k];
        if (c.k === 'refresh') return '<td class="text-center"><span class="tw-refresh" title="재수집" data-row="' + o.i + '"></span></td>';
        if (c.k === 'chk') return '<td class="text-center"><input type="checkbox" class="form-check-input"></td>';
        if (c.k === 'r') return '<td class="text-center remark-cell" data-row="' + o.i + '">' + (v ? esc(v) : '<span class="tw-none">-</span>') + '</td>';
        var attrs = '';
        if (o.copy && (c.k === 'ip' || c.k === 'v')) attrs += ' data-tw-copy';
        var bold = c.k === 'p' ? ' fw-bold' : '';   // 프로젝트명 열은 굵게(사용자 결정 2026-12-20)
        if (c.cls) attrs += ' class="' + c.cls + bold + '"';
        else attrs += ' class="text-center' + bold + '"';
        return '<td' + attrs + '>' + (v ? esc(v) : '-') + '</td>';
    }
    function rowsHtml(rows, cols, o) {
        o = o || {};
        return rows.map(function (r, i) {
            return '<tr data-i="' + i + '">' + cols.map(function (c) { return td(r, c, { i: i, copy: o.copy }); }).join('') + '</tr>';
        }).join('');
    }
    function tableHtml(o) {
        o = o || {};
        var cols = o.cols || COLS;
        var rows = (o.rows || ROWS).slice(0, o.n || 6);
        return '<div class="card"><div class="card-body p-0"><div class="table-container overflow-visible" id="tc">' +
            '<table class="table table-bordered table-hover" id="tbl">' +
            (o.colgroup ? '<colgroup>' + o.colgroup + '</colgroup>' : '') +
            '<thead><tr>' + cols.map(function (c, j) {
                return '<th class="text-center' + (c.nosort ? '' : ' sortable') + '" data-k="' + c.k + '">' + c.t + '</th>';
            }).join('') + '</tr></thead><tbody id="tb">' + rowsHtml(rows, cols, o) + '</tbody></table>' +
            (o.pager ? '<div id="pager" class="tw-pager"></div>' : '') +
            '</div></div></div>';
    }
    function field(label, inner, w) {
        return '<div class="col-auto"' + (w ? ' style="width:' + w + 'px"' : '') + '><label class="form-label">' + label + '</label>' + inner + '</div>';
    }
    function filterCard(fields, right) {
        // 실제 화면과 같은 필터 줄(areport 등) — 카드로 감싸지 않는다(카드는 overflow: clip 이라 드롭다운이 잘림)
        return '<div class="row g-2 align-items-end mb-3 filter-row">' + fields +
            (right ? '<div class="col-auto ms-auto d-flex gap-2 align-items-end">' + right + '</div>' : '') + '</div>';
    }
    var BTN_SEARCH = '<div class="col-auto"><button type="button" class="btn btn-primary btn-sm" id="searchBtn"><i class="bi bi-search"></i> 조회</button></div>';
    var BTN_RESET = '<div class="col-auto"><button type="button" class="btn btn-outline-secondary btn-sm" title="필터 초기화" data-tw-no-reload id="resetBtn"><i class="bi bi-arrow-counterclockwise"></i> 필터</button></div>';
    var BTN_EXCEL = '<button type="button" class="btn btn-outline-success btn-sm" title="엑셀 내보내기" id="excelBtn"><i class="bi bi-download"></i> 엑셀</button>';
    function page(title, body) {
        return '<main class="app-main"><h4 class="mb-3">' + title + '</h4>' + body + '</main>';
    }
    function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function kstNow() {
        var d = new Date(Date.now() + 9 * 3600e3);
        return d.toISOString().slice(0, 19).replace('T', ' ');
    }
    // 정렬 — 서비스 몫이라 시안이 직접(값 없음은 항상 아래)
    function sortRows(W, k, dir) {
        var tb = W.document.getElementById('tb'), trs = Array.prototype.slice.call(tb.rows);
        var idx = Array.prototype.indexOf.call(W.document.querySelectorAll('#tbl thead th'), W.document.querySelector('#tbl th[data-k="' + k + '"]'));
        var first = new Map(); trs.forEach(function (tr) { first.set(tr, tr.getBoundingClientRect().top); });
        trs.sort(function (a, b) {
            var x = a.cells[idx].textContent.trim(), y = b.cells[idx].textContent.trim();
            if (x === '-') return 1; if (y === '-') return -1;
            return dir * (x < y ? -1 : x > y ? 1 : 0);
        }).forEach(function (tr) { tb.appendChild(tr); });
        trs.forEach(function (tr) {
            var dy = first.get(tr) - tr.getBoundingClientRect().top;
            tr.style.transition = 'none'; tr.style.transform = 'translateY(' + dy + 'px)';
            W.requestAnimationFrame(function () { W.requestAnimationFrame(function () { tr.style.transition = 'transform .5s cubic-bezier(.2,.8,.2,1)'; tr.style.transform = ''; }); });
        });
    }

    var D = [];

    /* ── 표 ─────────────────────────────────────────── */
    D.push({
        g: '표', id: 'cols', ic: 'bi-layout-three-columns', t: '보고 싶은 열만 보기', d: '머리글 우클릭 → 열 체크 해제',
        where: '열이 5개 이상인 모든 표',
        steps: ['표 머리글에서 마우스 오른쪽 버튼', '숨길 열의 체크 해제', '화면마다 기억 — 다른 PC 에서도 그대로'],
        html: function () { return page('빌드 이력', tableHtml()); },
        run: async function (P) {
            P.step(0);
            var th = P.$('#tbl th[data-k="ip"]');
            await P.move(th); await P.rclick(th);
            await P.wait(700); P.step(1);
            for (var k of ['빌드 노드 IP', '호스트명']) {
                var it = P.find('.tw-colmenu-item', k);
                await P.move(it.querySelector('input')); await P.click(it.querySelector('input'));
                await P.wait(700);
            }
            await P.move(P.$('main h4'), .9); await P.mousedown(P.$('main h4'));
            P.step(2); P.note('<i class="bi bi-cloud-check"></i> 새로고침하거나 다른 PC 에서 열어도 유지 · 엑셀에는 숨긴 열도 포함');
            await P.wait(2800);
        }
    });

    D.push({
        g: '표', id: 'sort', ic: 'bi-sort-down', t: '머리글 눌러 정렬', d: '한 번 오름차순, 다시 내림차순',
        where: '정렬 가능한 열(머리글에 화살표)',
        steps: ['머리글을 누르면 오름차순', '한 번 더 누르면 내림차순', '값 없는 행은 항상 맨 아래 · 정렬도 기억'],
        html: function () { return page('빌드 이력', tableHtml({ n: 7 })); },
        setup: function (W) {
            var d = W.document;
            d.querySelector('#tbl thead').addEventListener('click', function (e) {
                var th = e.target.closest('th.sortable'); if (!th) return;
                var asc = !th.classList.contains('sort-asc');
                d.querySelectorAll('#tbl th').forEach(function (h) { h.classList.remove('sort-asc', 'sort-desc'); });
                th.classList.add(asc ? 'sort-asc' : 'sort-desc');
                sortRows(W, th.dataset.k, asc ? 1 : -1);
            });
        },
        run: async function (P) {
            P.step(0);
            var th = P.$('#tbl th[data-k="d"]');
            await P.move(th); await P.click(th);
            await P.wait(1500); P.step(1);
            await P.click(th);
            await P.wait(1300); P.step(2);
            P.note('<i class="bi bi-bookmark-check"></i> "-" 인 행은 항상 맨 아래 · 다음에 열어도 같은 정렬');
            await P.wait(2800);
        }
    });

    D.push({
        g: '표', id: 'ellip', ic: 'bi-three-dots', t: "'…' 로 잘린 글자 보기", d: '마우스를 올리면 전체 글자',
        where: '폭이 좁아 잘린 모든 표 칸',
        steps: ["칸이 좁으면 '…' 로 줄여 표시", '마우스를 올리면 전체 글자가 바로 보임'],
        html: function () {
            var cols = [{ k: 'p', t: '프로젝트명' }, { k: 'v', t: '패키지 버전' }, { k: 'm', t: '변경 내용', cls: 'text-start text-truncate' }, { k: 's', t: '상태' }, { k: 'd', t: '빌드 일시' }];
            return page('빌드 이력', tableHtml({ cols: cols, n: 6, colgroup: '<col style="width:16%"><col style="width:16%"><col style="width:26%"><col style="width:14%"><col style="width:28%">' })
                .replace('<table class="table', '<table style="table-layout:fixed" class="table'));
        },
        run: async function (P) {
            P.step(0); await P.wait(1000); P.step(1);
            for (var i of [0, 2]) {
                var c = P.$('#tb tr[data-i="' + i + '"] td:nth-child(3)');
                await P.move(c, .75); P.hover(c);
                await P.wait(1900); P.unhover(c);
            }
            await P.wait(400);
        }
    });

    D.push({
        g: '표', id: 'copy', ic: 'bi-clipboard-check', t: '눌러서 바로 복사', d: 'IP·버전 같은 값은 클릭 한 번',
        where: '복사 아이콘이 뜨는 칸',
        steps: ['복사 가능한 칸에 마우스를 올리면 아이콘', '누르면 클립보드로 복사 + 체크 표시', '어디든 붙여넣기'],
        html: function () { return page('빌드 이력', filterCard(field('메모(예시)', '<input class="form-control form-control-sm" id="paste">', 260)) + tableHtml({ copy: true })); },
        run: async function (P) {
            P.step(0);
            var c = P.$('#tb tr[data-i="1"] td:nth-child(4)');
            await P.move(c, .4); P.hover(c);
            await P.wait(800); P.step(1);
            await P.click(c);
            await P.wait(1500); P.step(2);
            var inp = P.$('#paste'); await P.move(inp, .2); await P.click(inp);
            await P.key('⌘ V'); inp.value = '192.0.2.12';
            await P.wait(1800);
        }
    });

    D.push({
        g: '표', id: 'rowrefresh', ic: 'bi-arrow-clockwise', t: '한 행만 다시 수집', d: '행의 갱신 아이콘 = 그 행만 새로',
        where: 'PKG·Coverity·Bitbucket·견적-패키지 조회·Atlassian 보고서 표의 갱신 아이콘',
        steps: ['행 맨 앞(또는 오른쪽 위) 갱신 아이콘을 누르면', '그 행만 다시 수집 — 아이콘이 도는 동안 기다림', '끝나면 녹색 체크 후 그 행이 새 값으로'],
        html: function () {
            var cols = [{ k: 'refresh', t: '', nosort: true }].concat(COLS);
            return page('빌드 이력', tableHtml({ cols: cols, n: 6 }));
        },
        setup: function (W) {
            W.TwRefresh.set(W.document.querySelectorAll('.tw-refresh'), 'idle');
            W.document.getElementById('tb').addEventListener('click', async function (e) {
                var ic = e.target.closest('.tw-refresh'); if (!ic) return;
                var tr = ic.closest('tr');
                await W.TwRefresh.run(ic, function () { return sleep(2200); });
                tr.cells[2].textContent = 'R1.7.19'; tr.cells[6].textContent = '2026-12-20 10:31';
                W.TwFlash(tr);
            });
        },
        run: async function (P) {
            P.step(0);
            var ic = P.$('#tb tr[data-i="1"] .tw-refresh');
            await P.move(ic); await P.click(ic);
            P.step(1); await P.move(P.$('main h4'), .6, .5, 900);
            await P.wait(1500); P.step(2);
            await P.wait(2600);
        }
    });

    D.push({
        g: '표', id: 'pager', ic: 'bi-collection', t: '페이지 넘기기·행 수', d: '창 높이에 맞춰 자동, 직접 고르면 기억',
        where: '이력처럼 계속 쌓이는 화면',
        steps: ['행 수는 창 높이에 맞춰 자동', '페이지 번호로 이동', '행 수를 고르면 그 화면에 기억'],
        html: function () { return page('빌드 이력', tableHtml({ n: 1, pager: true })); },
        setup: pagerSetup,
        run: async function (P) {
            P.step(0); await P.move(P.$('#pager .tw-pager-size select'), .5); await P.wait(1200); P.step(1);
            var b2 = P.$('#pager button[data-p="2"]'); await P.move(b2); await P.click(b2);
            await P.wait(1200);
            var b3 = P.$('#pager button[data-p="3"]'); await P.move(b3); await P.click(b3);
            await P.wait(1200); P.step(2);
            var sel = P.$('#pager .tw-pager-size select'); await P.move(sel); await P.click(sel);
            await P.choose(sel, '20');
            P.W.scrollTo({ top: 99999, behavior: 'smooth' }); await P.wait(700);
            sel = P.$('#pager .tw-pager-size select'); await P.move(sel, .5, .5, 400); P.flash(sel);
            P.note('<i class="bi bi-bookmark-check"></i> 20행으로 — 이 화면의 행 수로 기억');
            await P.wait(2400);
        }
    });
    function pagerSetup(W) {
        var tb = W.document.getElementById('tb');
        var pager = W.TwPager.create({
            el: W.document.getElementById('pager'), table: W.document.getElementById('tbl'), size: 'auto',
            onChange: draw
        });
        function draw() {
            pager.setTotal(MANY.length);
            tb.innerHTML = rowsHtml(pager.slice(MANY), COLS);
        }
        draw();
        W.__pager = pager;
    }

    D.push({
        g: '표', id: 'pos', ic: 'bi-geo-alt', t: '보던 위치 기억', d: '새로고침·뒤로 가기 해도 보던 페이지 그대로',
        where: '페이지 넘기기가 있는 모든 화면',
        steps: ['3페이지를 보다가 다른 화면으로 이동', '뒤로 가기(또는 새로고침)를 하면', '1페이지가 아니라 보던 페이지로 돌아옴'],
        html: function () { return page('빌드 이력', tableHtml({ n: 1, pager: true })); },
        setup: pagerSetup,
        run: async function (P) {
            P.step(0);
            var b3 = P.$('#pager button[data-p="3"]'); await P.move(b3); await P.click(b3);
            await P.wait(1000);
            var link = P.$('nav .nav-link:not(.active):not(.navbar-brand)');
            await P.move(link); await P.click();
            await P.go('other');
            await P.wait(1200); P.step(1);
            await P.chromeBack();
            await P.wait(800); P.step(2);
            P.flash(P.$('#pager button.on'));
            P.note('<i class="bi bi-geo-alt"></i> 보던 3페이지 · 메뉴로 새로 들어오면 1페이지');
            await P.wait(2800);
        }
    });

    D.push({
        g: '표', id: 'excel', ic: 'bi-file-earmark-excel', t: '엑셀로 내려받기', d: '조회 결과를 엑셀 파일로',
        where: '엑셀 버튼이 있는 화면',
        steps: ['엑셀 버튼을 누르면', '조회 결과를 엑셀 파일로 내려받기', '연한 머리글·글자 폭에 맞춘 열 너비'],
        html: function () { return page('빌드 이력', filterCard(field('프로젝트명', '<input class="form-control form-control-sm" placeholder="프로젝트명">', 180) + BTN_SEARCH, BTN_EXCEL) + tableHtml({ n: 5 })); },
        setup: function (W) {
            W.document.getElementById('excelBtn').addEventListener('click', function () {
                W.TwBusy(this, function () { return sleep(900); });
            });
        },
        run: async function (P) {
            P.step(0);
            var b = P.$('#excelBtn'); await P.move(b); await P.click(b);
            await P.wait(1100); P.step(1);
            P.download('빌드이력_20261220.xlsx', '18KB');
            await P.wait(1300); P.step(2);
            P.sheet(['프로젝트명', '패키지 버전', '호스트명', '빌드 노드 IP'], ROWS.slice(0, 4).map(function (r) { return [r.p, r.v, r.n, r.ip]; }));
            await P.wait(2600);
        }
    });

    D.push({
        g: '표', id: 'remark', ic: 'bi-chat-left-text', t: '비고와 지난 비고 보기', d: '비고 칸을 누르면 작성·이력',
        where: 'Bitbucket·Coverity·견적-패키지 조회·PKG 빌드 이력의 비고 칸',
        steps: ['비고 칸을 누르면 비고 창', '지난 비고를 작성자·시각별로 골라 보기', '권한이 있으면 바로 고쳐 저장'],
        html: function () {
            var cols = COLS.slice(0, 2).concat([{ k: 'r', t: '비고' }, { k: 's', t: '상태' }, { k: 'd', t: '빌드 일시' }]);
            var rows = ROWS.map(function (r, i) { var o = Object.assign({}, r); o.r = i === 1 ? '고객사 적용 일정 확인' : ''; return o; });
            return page('Bitbucket 커밋', tableHtml({ cols: cols, rows: rows, n: 6 }));
        },
        setup: function (W) {
            W.document.getElementById('tb').addEventListener('click', function (e) {
                var c = e.target.closest('.remark-cell'); if (!c) return;
                W.TwRemark.open({
                    subject: 'SMF', subjectLabel: '프로젝트명', canWrite: true,
                    load: async function () {
                        return [
                            { author: '강○○', created: '2026-12-19 14:02:00', content: '고객사 적용 일정 확인' },
                            { author: '김○○', created: '2026-12-11 09:30:00', content: 'R1.7.17 상용 적용 보류 — 고객사 요청' },
                            { author: '이○○', created: '2026-11-28 17:45:00', content: '정기 점검 대상' }
                        ];
                    },
                    save: async function () { await sleep(300); }
                });
            });
        },
        run: async function (P) {
            P.step(0);
            var c = P.$('#tb tr[data-i="1"] .remark-cell'); await P.move(c); await P.click(c);
            await P.wait(1300); P.step(1);
            var sel = P.$('#twRemarkHist'); await P.move(sel, .8); await P.click(sel);
            await P.choose(sel, '1');
            await P.wait(1700); P.step(2);
            var ta = P.$('#twRemarkText'); if (ta) { await P.move(ta, .3); }
            P.note('<i class="bi bi-clock-history"></i> 고칠 때마다 이력이 쌓여 누가 언제 바꿨는지 확인');
            await P.wait(2400);
        }
    });

    /* ── 조회 ─────────────────────────────────────────── */
    D.push({
        g: '조회', id: 'filter', ic: 'bi-funnel', t: '조회 조건 기억·초기화', d: '새로고침해도 유지, 초기화로 처음 상태',
        where: '필터가 있는 모든 화면',
        steps: ['조회 조건을 고르면', '새로고침·다시 접속해도 그대로', '필터 초기화를 누르면 처음 상태로'],
        html: function () {
            return page('빌드 이력', '<form id="ff" data-tw-js="#searchBtn">' + filterCard(
                field('프로젝트명', '<input class="form-control form-control-sm" id="fp" name="fp" placeholder="프로젝트명">', 180) +
                field('상태', '<select class="form-select form-select-sm" id="fs" name="fs"><option value="">전체</option><option>Active</option><option>Holding</option><option>Wait</option></select>', 140) +
                BTN_SEARCH + BTN_RESET) + '</form>' + tableHtml({ n: 6 }));
        },
        setup: function (W) {
            var d = W.document;
            function apply() {
                var p = d.getElementById('fp').value.trim().toUpperCase(), s = d.getElementById('fs').value;
                d.getElementById('tb').innerHTML = rowsHtml(ROWS.filter(function (r) { return (!p || r.p.indexOf(p) >= 0) && (!s || r.s === s); }).slice(0, 6), COLS);
            }
            // 시연 주소에는 ?d= 가 붙어 있어 '링크로 들어온 조건 우선' 규칙을 끈다(실제 화면 주소에는 없음)
            var fs = W.TwFilterStore.bind('#ff', { onRestore: apply, skipIfQuery: false });
            d.getElementById('searchBtn').addEventListener('click', apply);
            d.getElementById('fs').addEventListener('change', apply);
            d.getElementById('resetBtn').addEventListener('click', function () { fs.clear(); d.getElementById('ff').reset(); apply(); });
            apply();
        },
        run: async function (P) {
            P.step(0);
            var s = P.$('#fs'); await P.move(s); await P.click(s); await P.choose(s, 'Active');
            await P.wait(900); P.step(1);
            await P.chromeReload();
            await P.wait(400); P.flash(P.$('#fs'));
            await P.wait(1500); P.step(2);
            var r = P.$('#resetBtn'); await P.move(r); await P.click(r);
            await P.wait(2000);
        }
    });

    D.push({
        g: '조회', id: 'resetkey', ic: 'bi-arrow-counterclockwise', t: '필터 초기화 단축키 `', d: '마우스 없이 처음 상태로',
        where: '필터 초기화 버튼이 있는 모든 화면',
        steps: ['조회 조건을 여러 개 고른 상태에서', '키보드 ` 키를 누르면 (Tab 위, 숫자 1 왼쪽)', '필터 초기화 버튼을 누른 것과 똑같이 처음 상태로'],
        html: function () {
            return page('빌드 이력', '<form id="ff" data-tw-js="#searchBtn">' + filterCard(
                field('프로젝트명', '<input class="form-control form-control-sm" id="fp" name="fp" placeholder="프로젝트명">', 180) +
                field('상태', '<select class="form-select form-select-sm" id="fs" name="fs"><option value="">전체</option><option>Active</option><option>Holding</option><option>Wait</option></select>', 140) +
                BTN_SEARCH + BTN_RESET) + '</form>' + tableHtml({ n: 6 }));
        },
        setup: function (W) {
            var d = W.document;
            function apply() {
                var p = d.getElementById('fp').value.trim().toUpperCase(), s = d.getElementById('fs').value;
                d.getElementById('tb').innerHTML = rowsHtml(ROWS.filter(function (r) { return (!p || r.p.indexOf(p) >= 0) && (!s || r.s === s); }).slice(0, 6), COLS);
            }
            // 시연 주소에는 ?d= 가 붙어 있어 '링크로 들어온 조건 우선' 규칙을 끈다(실제 화면 주소에는 없음)
            var fs = W.TwFilterStore.bind('#ff', { onRestore: apply, skipIfQuery: false });
            d.getElementById('searchBtn').addEventListener('click', apply);
            d.getElementById('fs').addEventListener('change', apply);
            d.getElementById('resetBtn').addEventListener('click', function () { fs.clear(); d.getElementById('ff').reset(); apply(); });
            apply();
        },
        run: async function (P) {
            P.step(0);
            var p = P.$('#fp'); await P.move(p, .3); await P.click(p); await P.type(p, 'SM', 160);
            var s = P.$('#fs'); p.blur(); await P.move(s); await P.choose(s, 'Active');
            P.W.document.activeElement.blur(); await P.wait(1000); P.step(1);
            await P.key('` ~', P.W.document.body, 'Backquote');
            P.step(2);
            P.note('<i class="bi bi-keyboard"></i> 검색칸에 커서가 있어도 동작 · 창이 열려 있거나 표를 고치는 중이면 동작하지 않음');
            await P.wait(3000);
        }
    });

    D.push({
        g: '조회', id: 'date', ic: 'bi-calendar3', t: '날짜는 숫자만으로 입력', d: '20261201 → 2026-12-01, 달력도 있음',
        where: '모든 날짜 칸',
        steps: ['날짜 칸에 숫자만 입력 (20261201·2026.12.1 모두 인식, 0101 은 올해 1월 1일)', '칸을 누르면 달력 — 일요일 빨강·오늘 테두리', "아래 '오늘'·'지우기'로 한 번에"],
        html: function () {
            return page('업무일지', filterCard(field('시작일', '<input type="date" class="form-control form-control-sm" id="d1">', 150) +
                field('종료일', '<input type="date" class="form-control form-control-sm" id="d2">', 150) + BTN_SEARCH) + tableHtml({ n: 4 }));
        },
        run: async function (P) {
            await P.wait(600); P.step(0);
            var d1 = P.$('#d1'); await P.move(d1, .3); await P.click(d1);
            await P.type(d1, '0101', 150);   // 월·일만 = 올해
            await P.key('Tab', d1); d1.blur(); P.flash(d1);
            await P.wait(900);
            var d2 = P.$('#d2'); await P.move(d2, .3); await P.click(d2);
            await P.type(d2, '20261220', 120);
            await P.key('Tab', d2); d2.blur(); P.flash(d2);
            await P.wait(1000); P.step(1);
            await P.move(d2, .3); await P.click(d2);
            await P.wait(1100);
            var day = P.find('.flatpickr-calendar.open .flatpickr-day:not(.prevMonthDay):not(.nextMonthDay)', '15');
            if (day) { await P.move(day); await P.click(day); }
            await P.wait(800); P.step(2);
            await P.move(d2, .3); await P.click(d2); await P.wait(800);
            var today = P.find('.flatpickr-calendar.open .tw-date-foot button, .flatpickr-calendar.open .tw-date-foot span', '오늘');
            if (today) { await P.move(today); await P.click(today); }
            await P.wait(2000);
        }
    });

    D.push({
        g: '조회', id: 'dd', ic: 'bi-menu-button-wide', t: '목록에서 글자로 찾기·여러 개 고르기', d: '글자로 찾아 Enter 로 선택, 체크로 여러 개 선택',
        where: '검색칸이나 체크 상자가 있는 필터 목록',
        steps: ['글자를 입력하면 목록이 바로 걸러짐 — ↑↓ 로 옮기고 Enter 로 고르기', '체크 상자가 있는 목록은 여러 개 선택 (항목이 5개를 넘으면 검색칸)', "버튼에 'N개 선택'으로 요약"],
        html: function () {
            var os = ['RHEL 7', 'RHEL 8', 'RHEL 9', 'Rocky 9', 'Ubuntu 22.04', 'Windows Server'];
            var menu = '<div class="dropdown tw-check-menu" data-empty="전체"><button class="btn btn-outline-secondary btn-sm dropdown-toggle w-100 form-control-sm" type="button" data-bs-toggle="dropdown" data-bs-auto-close="outside" id="ckBtn"><span class="tw-check-text">전체</span></button><ul class="dropdown-menu" id="ckMenu">' +
                os.map(function (o) { return '<li><label class="dropdown-item-text"><input type="checkbox" value="' + o + '"> ' + o + '</label></li>'; }).join('') + '</ul></div>';
            return page('빌드 이력', filterCard(
                field('프로젝트명', '<div class="position-relative"><input type="text" class="form-control form-control-sm" id="sp" placeholder="프로젝트명" autocomplete="off"><div class="searchable-dropdown" id="spd"></div></div>', 200) +
                field('OS 종류', menu, 160) + BTN_SEARCH) + tableHtml({ n: 4 }));
        },
        setup: function (W) {
            var items = ['AMF', 'AUSF', 'NRF', 'NSSF', 'PCF', 'SMF', 'SMSF', 'UDM', 'UDR'];
            W.setupSearchableDropdown(W.document.getElementById('sp'), W.document.getElementById('spd'), function () { return items; });
        },
        run: async function (P) {
            P.step(0);
            var q = P.$('#sp'); await P.move(q, .2); await P.click(q); q.focus(); q.dispatchEvent(new P.W.Event('focus'));
            await P.type(q, 'SM', 220);
            await P.wait(500);
            // 글자를 치면 첫 항목(SMF)이 이미 강조됨 → ↓ 한 번이면 다음 항목(SMSF), Enter 로 고름
            await P.key('↓', q, 'ArrowDown');
            await P.key('Enter ↵', q, 'Enter');
            await P.wait(600); P.step(1);
            var b = P.$('#ckBtn'); await P.move(b); await P.click(b);
            await P.wait(700);
            for (var v of ['RHEL 8', 'RHEL 9']) {
                var cb = P.$('#ckMenu input[value="' + v + '"]'); await P.move(cb); await P.click(cb);
                await P.wait(400);
            }
            P.step(2); await P.wait(800);
            await P.move(P.$('main h4'), .9); await P.click(P.$('main h4'));
            var dd = P.W.bootstrap.Dropdown.getInstance(b); if (dd) dd.hide();   // 바깥 클릭으로 닫힘
            P.flash(b);
            await P.wait(2000);
        }
    });

    D.push({
        g: '조회', id: 'dept', ic: 'bi-diagram-3', t: '부서 필터는 하위 부서까지', d: '조직도에서 고르면 아래 팀 포함',
        where: 'Atlassian 보고서·AI Gateway 의 부서 필터',
        steps: ['부서 칸을 누르면 조직도', '본부를 고르면 그 아래 팀까지 모두 포함', '부서 이름 검색 · × 로 전체 부서'],
        html: function () {
            return page('Atlassian 보고서', filterCard(field('부서', '<div id="dp"></div><input type="hidden" id="dpv">') + BTN_SEARCH) + tableHtml({ n: 5 }));
        },
        setup: function (W) {
            // 실시간 조직도(areport /api/department-hierarchy)를 먼저 받고, 못 받으면(교차 도메인 미허용·비로그인·로컬) 예시 조직도
            var SAMPLE = [
                { DeptSeq: 10, DeptName: '개발1본부', UppDeptSeq: 0, DispSeq: 1 },
                { DeptSeq: 11, DeptName: '코어망1팀', UppDeptSeq: 10, DispSeq: 1 },
                { DeptSeq: 12, DeptName: '코어망2팀', UppDeptSeq: 10, DispSeq: 2 },
                { DeptSeq: 13, DeptName: '플랫폼팀', UppDeptSeq: 10, DispSeq: 3 },
                { DeptSeq: 14, DeptName: '플랫폼파트', UppDeptSeq: 13, DispSeq: 1 },
                { DeptSeq: 20, DeptName: '개발2본부', UppDeptSeq: 0, DispSeq: 2 },
                { DeptSeq: 21, DeptName: 'IMS팀', UppDeptSeq: 20, DispSeq: 1 },
                { DeptSeq: 22, DeptName: '응용서비스팀', UppDeptSeq: 20, DispSeq: 2 },
                { DeptSeq: 30, DeptName: '기술지원본부', UppDeptSeq: 0, DispSeq: 3 },
                { DeptSeq: 31, DeptName: '기술지원1팀', UppDeptSeq: 30, DispSeq: 1 }
            ];
            // 1순위: 사용 팁을 연 서비스 화면(사내 도메인 — SSO 쿠키가 실림)이 받아 넘긴 조직도(help/index.html 의 window.__twHelpDept)
            var given = null;
            try { given = W.parent && W.parent.__twHelpDept; } catch (e) { given = null; }
            var LIVE = 'https://areport.telcoware.com/api/department-hierarchy';
            var load = (given && given.length ? Promise.resolve(given)
                : W.fetch(LIVE, { credentials: 'include' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }))
                .then(function (d) { var list = Array.isArray(d) ? d : (d.departments || d.hierarchy || []); if (!list.length) throw new Error('empty'); W.__deptLive = true; return list; })
                .catch(function () { W.__deptLive = false; return SAMPLE; });
            W.__deptData = load;
            W.__dp = W.TwDeptPicker.create({ el: 'dp', input: 'dpv', load: function () { return load; }, width: 220 });
        },
        run: async function (P) {
            var data = await P.W.__deptData;
            // 평면 목록·트리 모두 → 최상위 중 하위가 있는 첫 부서와 그 하위 이름
            var nodes = [];
            (function walk(list, up) { list.forEach(function (d) { nodes.push({ seq: d.DeptSeq, name: d.DeptName, up: d.UppDeptSeq != null ? d.UppDeptSeq : up }); if (d.children) walk(d.children, d.DeptSeq); }); })(data, null);
            var seqs = {}; nodes.forEach(function (n) { seqs[n.seq] = n; });
            var kids = function (seq) { return nodes.filter(function (n) { return n.up === seq; }); };
            // 하위가 하나뿐인 단계(회사 → 대표이사)는 건너뛰고, 하위가 둘 이상인 첫 부서(부문·본부)를 고른다
            var roots = nodes.filter(function (n) { return !seqs[n.up]; });
            var c = roots.length === 1 ? roots[0] : null;
            while (c && kids(c.seq).length === 1) c = kids(c.seq)[0];
            var pool = c ? kids(c.seq) : roots;
            var top = pool.filter(function (n) { return kids(n.seq).length >= 2; })[0] || pool.filter(function (n) { return kids(n.seq).length; })[0] || nodes[0];
            var sub = kids(top.seq).map(function (n) { return n.name; });
            var word = (sub[0] || top.name).slice(0, 2);
            await P.wait(300); P.step(0);
            var btn = P.$('#dp .tw-dp-btn'); await P.move(btn); await P.click(btn);
            await P.wait(1000); P.step(1);
            var n = P.find('.tw-dp-menu .tw-dp-nm', top.name);
            if (!n) {   // 트리에서 접혀 있으면 이름으로 찾아 고름
                var s0 = P.$('.tw-dp-menu .tw-dp-search input');
                if (s0) { await P.move(s0, .3); s0.focus(); await P.type(s0, top.name, 160); await P.wait(500); }
                n = P.find('.tw-dp-menu .tw-dp-hit', top.name) || P.find('.tw-dp-menu .tw-dp-nm', top.name);
            }
            if (n) { await P.move(n); await P.click(n); }
            await P.wait(1300);
            P.note('<i class="bi bi-diagram-3"></i> ' + (sub.slice(0, 3).join('·') + (sub.length > 3 ? ' 등 ' + sub.length + '개' : '')) + '(그 아래까지) 모두 포함' + (P.W.__deptLive ? '' : ' · 예시 조직도'));
            await P.wait(1800); P.clearNote(); P.step(2);
            await P.move(btn); await P.click(btn); await P.wait(600);
            var s = P.$('.tw-dp-menu .tw-dp-search input');
            if (s) { await P.move(s, .3); s.focus(); await P.type(s, word, 250); }
            await P.wait(1400);
            await P.move(P.$('main h4'), .9); await P.mousedown(P.$('main h4'));
            await P.wait(300);
            var x = P.$('#dp .tw-dp-x');
            if (x) { await P.move(x); await P.click(x); }
            await P.wait(1800);
        }
    });

    D.push({
        g: '조회', id: 'enter', ic: 'bi-keyboard', t: 'Enter 로 조회', d: '검색칸에서 Enter = 조회 버튼',
        where: '검색칸이 있는 화면',
        steps: ['검색칸에 입력하고 Enter', '조회 중에는 표에 회색 줄 표시', '바로 결과'],
        html: function () {
            return page('빌드 이력', '<form id="ff" data-tw-js="#searchBtn">' + filterCard(field('호스트명', '<input type="text" class="form-control form-control-sm" id="q" placeholder="호스트명">', 220) + BTN_SEARCH) + '</form>' + tableHtml({ n: 6 }));
        },
        setup: function (W) {
            var d = W.document;
            d.getElementById('searchBtn').addEventListener('click', function () {
                var q = d.getElementById('q').value.trim(), tb = d.getElementById('tb');
                W.TwBusy(this, async function () {
                    W.TwState.loading(tb);
                    await sleep(1100);
                    tb.innerHTML = rowsHtml(ROWS.filter(function (r) { return r.n.indexOf(q) >= 0; }), COLS);
                });
            });
        },
        run: async function (P) {
            P.step(0);
            var q = P.$('#q'); await P.move(q, .2); await P.click(q); q.focus();
            await P.type(q, 'rhel9', 140);
            await P.key('Enter ↵', q, 'Enter');
            P.step(1); await P.wait(1200); P.step(2);
            await P.wait(2200);
        }
    });

    D.push({
        g: '조회', id: 'collect', ic: 'bi-arrow-repeat', t: '데이터 수집 중 표시', d: '정기 수집 중이면 표 위에 알림, 끝나면 자동 반영',
        where: '정기 수집이 있는 화면(PKG·Coverity·서버 관리 등)',
        steps: ['정기 수집이 돌기 시작하면 표 위에 알림 — 따로 누를 것 없음', '수집 중에도 화면은 그대로 사용 가능 · 표 위쪽에 움직이는 파란 선 표시', '끝나면 목록이 저절로 새로 반영'],
        html: function () {
            return page('빌드 이력', filterCard(field('프로젝트명', '<input class="form-control form-control-sm" placeholder="프로젝트명">', 180) + BTN_SEARCH, BTN_EXCEL) + tableHtml({ n: 6 }));
        },
        setup: function (W) {
            var d = W.document;
            // 정기 수집(cron)이 시작·종료된 것처럼 — 화면이 주기 확인으로 알아채 표시(사용자 조작 없음)
            W.__collect = async function () {
                W.TwCollecting.show({ target: d.querySelector('#tc'), period: '30분', usual: '1~2분', startedAt: kstNow(), skew: 0 });
                await sleep(5000);
                W.TwCollecting.hide();
                var tb = d.getElementById('tb');
                tb.insertAdjacentHTML('afterbegin', rowsHtml([{ p: 'UDR', v: 'R1.3.2', n: 'build-rhel9-05', ip: '192.0.2.19', s: 'Active', d: '2026-12-20 10:31' }], COLS));
                W.TwFlash(tb.rows[0]);
            };
        },
        run: async function (P) {
            P.step(0);
            await P.move(P.$('#tb tr[data-i="3"]'), .3, .5, 600);
            await P.wait(600);
            var done = P.W.__collect();
            await P.wait(900); P.step(1);
            await P.move(P.$('#tb tr[data-i="1"]'), .6, .5, 1200);
            await done;
            // 맨 위에 새 행이 들어와 행이 한 칸씩 밀림 — 커서는 그대로이므로 hover 표시도 커서 아래 행(같은 자리)으로
            P.hoverState(P.$('#tb').rows[1].cells[0]);
            P.step(2);
            await P.wait(2600);
        }
    });

    /* ── 상세 창 ─────────────────────────────────────────── */
    D.push({
        g: '상세 창', id: 'link', ic: 'bi-link-45deg', t: '상세 창 링크 공유', d: '링크 아이콘이 있는 상세 창만',
        where: '제목 줄에 링크 아이콘이 있는 상세 창(일부 이력 화면)',
        steps: ['상세 창을 열면 브라우저 주소도 그 창의 주소로 바뀜', '링크 아이콘으로 주소 복사 → 메신저로 공유', '브라우저 뒤로 가기 = 상세 창만 닫힘'],
        html: function () {
            return page('빌드 이력', tableHtml({ n: 6 })) +
                '<div class="modal fade" id="detailModal" tabindex="-1"><div class="modal-dialog modal-dialog-centered"><div class="modal-content">' +
                '<div class="modal-header"><h5 class="modal-title" id="dmTitle">빌드 상세</h5><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="닫기"></button></div>' +
                '<div class="modal-body"><dl class="row mb-0" id="dmBody"></dl></div>' +
                '<div class="modal-footer"><button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">닫기</button></div></div></div></div>';
        },
        setup: function (W) {
            var d = W.document, mdl = d.getElementById('detailModal');
            function open(id) {
                var r = ROWS[+id]; if (!r) return Promise.resolve(false);
                d.getElementById('dmTitle').textContent = r.p + ' ' + r.v + ' 빌드 상세';
                d.getElementById('dmBody').innerHTML = [['호스트명', r.n], ['빌드 노드 IP', r.ip], ['상태', r.s], ['빌드 일시', r.d || '-']]
                    .map(function (x) { return '<dt class="col-4">' + x[0] + '</dt><dd class="col-8">' + esc(x[1]) + '</dd>'; }).join('');
                link.opened(id);
                W.bootstrap.Modal.getOrCreateInstance(mdl).show();
                return Promise.resolve(true);
            }
            var link = W.TwModalLink.bind({ modal: mdl, param: 'build', valid: /^\d+$/, open: open });
            d.getElementById('tb').addEventListener('click', function (e) { var tr = e.target.closest('tr'); if (tr) open(tr.dataset.i); });
        },
        run: async function (P) {
            P.step(0);
            var tr = P.$('#tb tr[data-i="2"]'); await P.move(tr.cells[1]); await P.click(tr.cells[1]);
            await P.wait(1500); P.step(1);
            var lk = P.$('#detailModal .modal-header button:not(.btn-close)');
            if (lk) { await P.move(lk); await P.click(lk); }
            await P.wait(1700); P.step(2);
            await P.chromeBack(true);
            await P.wait(700);
            P.note('<i class="bi bi-arrow-left-circle"></i> 목록 화면은 그대로 — 조회 조건·페이지 유지');
            await P.wait(2400);
        }
    });

    /* ── 화면 설정 ─────────────────────────────────────────── */
    D.push({
        g: '화면 설정', id: 'pref', ic: 'bi-circle-half', t: '테마·글꼴·글자 크기', d: '한 번 바꾸면 모든 TW 서비스에',
        where: '화면 오른쪽 위 내 이름 메뉴',
        steps: ['화면 오른쪽 위 내 이름을 누르면 설정 메뉴', '테마에서 어둡게를 고르면 바로 적용 (자동 = 낮에는 밝게, 밤에는 어둡게)', '글꼴·글자 크기도 같은 메뉴에서', '모든 TW 서비스에 같이 적용 ([기본값으로] = 처음 설정)'],
        html: function () { return page('빌드 이력', tableHtml({ n: 6 })); },
        run: async function (P) {
            P.step(0);
            var chip = await P.waitFor('nav .tw-user-chip');
            await P.move(chip); await P.click(chip);
            await P.waitFor('nav .tw-pref-panel');
            await P.wait(900); P.step(1);
            var pick = async function (kind, value, after) {
                var b = P.$('nav .tw-pref-opt[data-tw-pref="' + kind + '"][data-value="' + value + '"]');
                if (b) { await P.move(b); await P.click(b); }
                await P.wait(after);
            };
            await pick('mode', 'dark', 1400);
            P.step(2);
            await pick('font', 'fustat', 1100);
            await pick('zoom', '110', 1500);
            P.step(3);
            P.services(['pkg', 'ccommit', 'areport', 'edr', 'jhelper']);
            await P.wait(3000);
        }
    });

    D.push({
        g: '화면 설정', id: 'pet', ic: 'bi-stars',   // 목록 아이콘은 svg(고양이 발바닥 — bootstrap-icons 에 고양이 없음)
        svg: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><ellipse cx="3.3" cy="7.2" rx="1.5" ry="1.9"/><ellipse cx="6.2" cy="4.1" rx="1.5" ry="2"/><ellipse cx="9.8" cy="4.1" rx="1.5" ry="2"/><ellipse cx="12.7" cy="7.2" rx="1.5" ry="1.9"/><path d="M8 7.6c1.9 0 4 2.2 4 4.2 0 1.6-1.2 2.4-2.4 2.4-.6 0-1-.3-1.6-.3s-1 .3-1.6.3C5.2 14.2 4 13.4 4 11.8c0-2 2.1-4.2 4-4.2z"/></svg>', t: 'nav 고양이', d: '메뉴 옆 빈 칸에 픽셀 고양이',
        where: '화면 오른쪽 위 내 이름 메뉴의 고양이 줄',
        steps: ['내 이름을 누르고 고양이 줄에서 치즈 — nav 빈 칸에 고양이 등장', '샴·검정을 누르면 바로 그 털색으로 바뀜<br>(클릭 시 반응)', '끄려면 끔 (처음에는 꺼져 있음)'],
        html: function () { return page('빌드 이력', tableHtml({ n: 6 })); },
        run: async function (P) {
            var pick = async function (v, after) {
                var b = P.$('nav .tw-pref-opt[data-tw-pref="pet"][data-value="' + v + '"]');
                if (b) { await P.move(b); await P.click(b); }
                await P.wait(after);
            };
            P.step(0);
            var chip = await P.waitFor('nav .tw-user-chip');
            await P.wait(400);
            await P.zoom(1.7);   // 오른쪽 위(nav·내 이름 메뉴)를 크게
            await P.move(chip); await P.click(chip);
            await P.waitFor('nav .tw-pref-panel');
            await P.wait(600);
            await pick('orange', 0);
            await P.waitFor('nav .tw-pet-zone canvas', 8000);   // 처음 켤 때는 고양이 라이브러리를 받느라 늦게 나옴
            await P.wait(2500);
            P.step(1);
            await pick('siamese-seal', 2500);
            await pick('black', 2000);
            // 돌아다니는 고양이를 두 번 누르기 — 누를 때마다 지금 자리를 다시 재서 따라간다
            var tap = async function (dur) {
                var c = P.$('nav .tw-pet-zone .pp-pet');
                if (!c) return;
                await P.move(c, .5, .5, dur);
                c = P.$('nav .tw-pet-zone .pp-pet');
                if (c) {   // 가짜 pointerdown 은 고양이가 setPointerCapture 에서 오류 → 눌림(click)만 보냄(고양이는 click 에 반응)
                    await P.move(c, .5, .5, 90);
                    P.ripple(false); c.click();
                    await P.wait(260);
                }
            };
            await tap(600);
            await tap(120);
            await P.wait(1600);
            // 고양이를 누르면 메뉴 바깥을 누른 것이라 메뉴가 닫힘 → 다시 열고 끔
            if (!P.$('nav .tw-user-menu.show')) { await P.move(chip); await P.click(chip); await P.waitFor('nav .tw-pref-panel'); await P.wait(500); }
            P.step(2);
            await pick('off', 2500);
        }
    });

    D.push({ id: 'other', hidden: true, html: function () { return page('상용 버전', '<div class="card"><div class="card-body text-muted">다른 화면…</div></div>'); } });

    global.TwDemo = {
        list: D.filter(function (x) { return !x.hidden; }),
        get: function (id) { return D.filter(function (x) { return x.id === id; })[0]; },
        html: function (id) { var x = this.get(id); return x ? x.html() : ''; }
    };
})(window);
