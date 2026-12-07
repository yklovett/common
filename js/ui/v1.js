/* 사내 서비스 공통 UI 헬퍼 v1 — css/ui/v1.css 와 함께 쓴다
 *
 * 날짜 표기(사내 표준)
 *   TwFmt.dateTime(v)  → 'YYYY-MM-DD HH:mm'      (표)
 *   TwFmt.dateTimeSec(v) → 'YYYY-MM-DD HH:mm:ss' (상세·이력)
 *   TwFmt.date(v)      → 'YYYY-MM-DD'
 *   TwFmt.number(v)    → '1,234'
 *   v: Date | ISO 문자열 | 'YYYY-MM-DD HH:MM:SS' 문자열 | epoch(ms). 해석 불가·빈 값이면 '-'.
 *   ★ 'YYYY-MM-DD HH:MM:SS' 처럼 시간대 없는 문자열은 로컬(KST) 시각으로 그대로 본다.
 *     'Z'·'+00:00'·'GMT' 가 붙은 값(jsonify 의 datetime 직렬화 등)은 KST 로 바꿔 표시한다.
 *
 * 표 상태 행(조회 중·0건·실패 구분)
 *   TwState.loading(tbody, colspan)          → 자리 잡힌 회색 줄 4행(skeleton). 문구를 넘기면 스피너 + 문구 한 줄
 *   TwState.empty(tbody, colspan, '조건에 맞는 빌드 이력이 없습니다')
 *   TwState.error(tbody, colspan, '조회에 실패했습니다. 잠시 후 다시 시도해 주세요')
 *   colspan 생략 시 tbody 가 속한 표의 thead 열 수를 쓴다.
 *
 * HTML 이스케이프
 *   TwFmt.esc(s) — innerHTML·템플릿 문자열에 사용자 값을 넣을 때
 *
 * 빈 값 표시 표준(css/ui/v1.css 참고)
 *   TwFmt.none(v)       → 값이 없으면(null·undefined·''·'-'·'N/A') '<span class="tw-none">-</span>', 있으면 esc(v)
 *   TwFmt.emptyIcon(t)  → 사용자가 채울 수 있는 빈 칸(비고 등)의 점 세 개 아이콘 HTML. t=마우스 오버 문구(기본 '없음')
 *   TwFmt.isNone(v)     → 위 '값 없음' 판정
 *   ★ 내용이 '-' 뿐인 td·dd 에는 자동으로 .tw-none(연한 회색)이 붙는다(나중에 그려진 행 포함)
 */
(function (global) {
    'use strict';

    if (global.TwFmt) return;

    function pad(n) { return n < 10 ? '0' + n : '' + n; }

    function toDate(v) {
        if (v == null || v === '') return null;
        if (v instanceof Date) return isNaN(v) ? null : v;
        if (typeof v === 'number') return new Date(v);
        var s = String(v).trim();
        // 시간대 없는 'YYYY-MM-DD[ T]HH:MM[:SS]' → 로컬 시각
        var m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?)?$/);
        if (m) return new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
        var d = new Date(s);                                  // ISO+시간대, RFC 1123(GMT) 등
        return isNaN(d) ? null : d;
    }

    function fmt(v, withTime, withSec) {
        var d = toDate(v);
        if (!d) return '-';
        var out = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
        if (withTime) out += ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
        if (withSec) out += ':' + pad(d.getSeconds());
        return out;
    }

    var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    function esc(s) { return s == null ? '' : String(s).replace(/[&<>"']/g, function (c) { return ESC[c]; }); }
    function isNone(v) {
        if (v == null) return true;
        var s = String(v).trim();
        return s === '' || s === '-' || s === 'N/A';
    }

    global.TwFmt = {
        date: function (v) { return fmt(v, false, false); },
        dateTime: function (v) { return fmt(v, true, false); },
        dateTimeSec: function (v) { return fmt(v, true, true); },
        number: function (v) {
            if (v == null || v === '' || isNaN(v)) return v == null || v === '' ? '-' : String(v);
            return Number(v).toLocaleString('ko-KR');
        },
        esc: esc,
        isNone: isNone,
        none: function (v) { return isNone(v) ? '<span class="tw-none">-</span>' : esc(v); },
        emptyIcon: function (title) {
            var t = esc(title || '없음');
            return '<span class="tw-empty-icon" title="' + t + '"><i class="bi bi-three-dots" aria-label="' + t + '"></i></span>';
        },
        toDate: toDate
    };

    // 내용이 '-' 뿐인 td·dd 를 연한 회색(.tw-none)으로 — 값이 바뀌면 다시 판정
    var NONE_SEL = 'td, dd';
    function markNone(el) {
        var on = el.textContent.trim() === '-';
        if (on !== el.classList.contains('tw-none')) el.classList.toggle('tw-none', on);
    }
    function scan(node) {
        if (!node || node.nodeType !== 1) return;
        if (node.matches(NONE_SEL)) markNone(node);
        var list = node.querySelectorAll(NONE_SEL);
        for (var i = 0; i < list.length; i++) markNone(list[i]);
    }
    function startNoneMarker() {
        scan(document.body);
        if (!global.MutationObserver) return;
        new MutationObserver(function (muts) {
            var seen = new Set();
            muts.forEach(function (m) {
                var t = m.target.nodeType === 1 ? m.target : m.target.parentElement;
                var cell = t && t.closest ? t.closest(NONE_SEL) : null;
                if (cell && !seen.has(cell)) { seen.add(cell); markNone(cell); }
                if (m.type === 'childList') m.addedNodes.forEach(function (n) { if (n.nodeType === 1) scan(n); });
            });
        }).observe(document.body, { childList: true, subtree: true, characterData: true });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startNoneMarker);
    else startNoneMarker();

    function cols(tbody, colspan) {
        if (colspan) return colspan;
        var table = tbody.closest ? tbody.closest('table') : null;
        var tr = table && table.tHead && table.tHead.rows[table.tHead.rows.length - 1];
        if (!tr) return 1;
        var n = 0;
        Array.prototype.forEach.call(tr.cells, function (c) { n += c.colSpan || 1; });
        return n || 1;
    }

    function row(tbody, colspan, kind, text) {
        if (!tbody) return;
        tbody.innerHTML = '';
        var tr = document.createElement('tr');
        tr.className = 'tw-state-row tw-state-' + kind;
        var td = document.createElement('td');
        td.colSpan = cols(tbody, colspan);
        if (kind === 'loading' && text) {
            var sp = document.createElement('span');
            sp.className = 'tw-spinner';
            sp.setAttribute('aria-hidden', 'true');
            td.appendChild(sp);
        }
        if (kind === 'loading' && !text) {
            skeleton(tbody, td.colSpan);
            return;
        }
        td.appendChild(document.createTextNode(text));
        tr.appendChild(td);
        tbody.appendChild(tr);
    }

    // 불러오는 중 기본 모양 = 자리 잡힌 회색 줄 4행(skeleton). 행마다 tw-state-row tw-state-loading 을 달아
    // 기존 선택자(.tw-state-loading 등)가 그대로 맞게 한다. 문구를 넘기면 예전처럼 스피너 + 문구 한 줄.
    function skeleton(tbody, n) {
        var html = '';
        for (var r = 0; r < 4; r++) {
            html += '<tr class="tw-state-row tw-state-loading tw-sk-row" aria-hidden="' + (r ? 'true' : 'false') + '">';
            for (var c = 0; c < n; c++) {
                html += '<td>' + (r === 0 && c === 0 ? '<span class="tw-sr-only">불러오는 중…</span>' : '') + '<span class="tw-sk"></span></td>';
            }
            html += '</tr>';
        }
        tbody.innerHTML = html;
    }

    global.TwState = {
        loading: function (tbody, colspan, text) { row(tbody, colspan, 'loading', text || ''); },
        empty: function (tbody, colspan, text) { row(tbody, colspan, 'empty', text || '조회 결과가 없습니다'); },
        error: function (tbody, colspan, text) { row(tbody, colspan, 'error', text || '조회에 실패했습니다. 잠시 후 다시 시도해 주세요'); }
    };
})(window);

/* 처리 중 버튼·바뀐 행 강조·입력 모달 닫기 보호 (2026-12-06)
 *
 *   await TwBusy(btn, async () => { ... fetch ... })
 *     처리 중에는 버튼 비활성 + 아이콘 자리에 스피너(문구 유지). 이미 처리 중이면 아무것도 안 함(중복 클릭 방지)
 *     fn 의 결과를 그대로 돌려주고, 예외도 그대로 던진다(끝나면 버튼은 항상 원래대로)
 *
 *   TwFlash(tr)  — 저장·수정 직후 바뀐 행(또는 요소)을 연한 파랑으로 1.4초 강조
 *
 *   <div class="modal fade" data-tw-guard ...>
 *     입력 모달에 붙이면, 열린 뒤 입력값이 바뀐 상태에서 사용자가 Esc·바깥 클릭·닫기(X·취소) 로 닫으려 할 때
 *     '저장하지 않은 변경' 확인창을 띄운다. 코드가 modal.hide() 로 닫는 경우(저장 성공 후)는 묻지 않는다.
 *     열릴 때 첫 입력칸에 커서를 둔다(이미 포커스가 안에 있으면 그대로)
 *     변경으로 보지 않을 칸(보기 전환 select 등)은 data-tw-guard-skip. confirm v1 을 안 부르는 화면에서는 묻지 않고 닫는다
 */
(function (global) {
    'use strict';
    if (global.TwBusy) return;

    global.TwBusy = async function (btn, fn) {
        if (!btn) return fn();
        if (btn.getAttribute('aria-busy') === 'true') return;
        var icon = btn.querySelector('i.bi, i[class*="bi-"], i.fa, i.fas, i.far');
        var spin = document.createElement('span');
        spin.className = 'tw-busy-spin';
        spin.setAttribute('aria-hidden', 'true');
        var wasDisabled = btn.disabled;
        btn.setAttribute('aria-busy', 'true');
        btn.disabled = true;
        if (icon) {
            icon.replaceWith(spin);
        } else {
            spin.style.marginRight = '.35em';
            btn.insertBefore(spin, btn.firstChild);
        }
        try {
            return await fn();
        } finally {
            if (icon) spin.replaceWith(icon); else spin.remove();
            btn.disabled = wasDisabled;
            btn.removeAttribute('aria-busy');
        }
    };

    global.TwFlash = function (el) {
        if (!el) return;
        el.classList.remove('tw-flash');
        void el.offsetWidth;
        el.classList.add('tw-flash');
        setTimeout(function () { el.classList.remove('tw-flash'); }, 1500);
    };

    // ── 입력 모달 닫기 보호 ──
    function snapshot(modal) {
        return Array.prototype.map.call(
            modal.querySelectorAll('input:not([data-tw-guard-skip]), textarea:not([data-tw-guard-skip]), select:not([data-tw-guard-skip]), [contenteditable="true"]:not([data-tw-guard-skip])'),
            function (el) {
                if (el.isContentEditable) return el.innerHTML;
                if (el.type === 'checkbox' || el.type === 'radio') return el.checked ? '1' : '0';
                if (el.type === 'file') return el.files ? el.files.length : 0;
                return el.value;
            }).join('\u0001');
    }
    // 사용자가 닫으려 한 순간(바깥 클릭·닫기 버튼 mousedown, Esc)을 기록 — 1초 안의 hide 만 '사용자 닫기'로 본다
    var userCloseAt = 0;
    document.addEventListener('mousedown', function (e) {
        var m = e.target.closest && e.target.closest('.modal[data-tw-guard]');
        if (m && (e.target === m || e.target.closest('[data-bs-dismiss="modal"]'))) userCloseAt = Date.now();
    }, true);
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && document.querySelector('.modal.show[data-tw-guard]')) userCloseAt = Date.now();
    }, true);
    document.addEventListener('shown.bs.modal', function (e) {
        var m = e.target;
        if (!m.hasAttribute || !m.hasAttribute('data-tw-guard')) return;
        m._twSnap = snapshot(m);
        if (!m.contains(document.activeElement) || document.activeElement === m) {
            var f = m.querySelector('.modal-body input:not([type=hidden]):not([disabled]):not([readonly]), .modal-body textarea:not([disabled]):not([readonly]), .modal-body select:not([disabled])');
            if (f) f.focus();
        }
    });
    document.addEventListener('hide.bs.modal', function (e) {
        var m = e.target;
        var byUser = Date.now() - userCloseAt < 1000;
        userCloseAt = 0;
        if (!m.hasAttribute || !m.hasAttribute('data-tw-guard') || m._twForce || !byUser) return;
        if (m._twSnap === undefined || snapshot(m) === m._twSnap) return;
        if (!global.TwConfirm) return;      // 확인창(confirm v1)을 안 부르는 화면은 묻지 않고 닫는다(못 닫히는 일 방지)
        e.preventDefault();
        global.TwConfirm({ type: 'warning', title: '저장하지 않은 변경', message: '입력한 내용이 사라집니다. 닫을까요?', confirmText: '닫기' })
            .then(function (ok) {
                if (!ok) return;
                m._twForce = true;
                global.bootstrap.Modal.getOrCreateInstance(m).hide();
                m._twForce = false;
            });
    });
})(window);


/* 열 숨기기·표시 후 열 폭 다시 맞추기 (2026-12-07)
 *
 *   TwTable.fitColumns(table, headers?)
 *     보이는 열의 내용 폭(머리글·본문 중 가장 긴 글자 폭)을 재서 표 묶음 폭을 꽉 채우도록 다시 나눈다
 *     - 내용 폭 합이 화면보다 좁으면: 남는 폭을 내용 폭에 비례해 나눔(글자가 많은 열이 더 많이 늘어남)
 *     - 넓으면: 짧은 열은 내용 폭 그대로 두고 긴 열만 같은 상한으로 깎아 화면 폭에 맞춤(… 로 줄임)
 *     - 그 상한이 72px 보다 작으면 긴 열을 72px 로 두고 표를 그만큼 넓힌다(가로 스크롤은 표 묶음 설정을 따름)
 *     폭은 % 로 colgroup 에 넣고 table-layout: fixed 로 고정한다(창 크기를 바꿔도 비율 유지, 페이지를 넘겨도 폭 고정)
 *     colgroup 이 없으면 만든다(숨긴 열의 col 은 display:none). 숨김 판정은 머리글 칸의 display
 *     headers: 열마다 하나씩인 머리글 칸 배열. 머리글이 여러 줄(묶음 머리글)인 표는 꼭 넘길 것. 생략 시 thead 마지막 줄
 *   열 표시·숨김을 바꾼 직후 부른다
 */
(function (global) {
    'use strict';
    if (global.TwTable) return;

    var MIN_COL = 72;

    function fitColumns(table, headers) {
        if (!table || !table.tHead || !table.tHead.rows.length) return;
        var box = table.parentElement;
        var W = box ? box.clientWidth : 0;
        if (!W) return;                     // 안 보이는 표(접힌 탭 등)는 건너뜀
        var ths = Array.prototype.slice.call(headers || table.tHead.rows[table.tHead.rows.length - 1].cells);
        var n = ths.length;

        var cg = table.querySelector(':scope > colgroup');
        var cols = cg ? Array.prototype.slice.call(cg.children) : [];
        if (cols.length !== n) {
            if (cg) return;                 // 열 수가 안 맞는 기존 colgroup 은 건드리지 않음
            cg = document.createElement('colgroup');
            for (var k = 0; k < n; k++) cg.appendChild(document.createElement('col'));
            cg.setAttribute('data-tw-fit', '');   // 이 함수가 만든 colgroup — 숨긴 열 col 은 매번 여기서 접는다
            table.insertBefore(cg, table.firstChild);
            cols = Array.prototype.slice.call(cg.children);
        }

        var vis = ths.map(function (th) { return getComputedStyle(th).display !== 'none'; });
        if (cg.hasAttribute('data-tw-fit')) cols.forEach(function (c, i) { c.style.display = vis[i] ? '' : 'none'; });

        // 내용 폭 재기: 잠깐 자동 배치 + max-content 로 펼쳐 머리글 칸 폭을 읽는다(그리기 전에 되돌려 화면에는 안 보임)
        var save = { layout: table.style.tableLayout, width: table.style.width, minWidth: table.style.minWidth };
        var colW = cols.map(function (c) { return c.style.width; });
        var thW = ths.map(function (th) { return [th.style.width, th.style.minWidth, th.style.maxWidth]; });
        table.style.tableLayout = 'auto';
        table.style.width = 'max-content';
        table.style.minWidth = '0';
        cols.forEach(function (c) { c.style.width = 'auto'; });
        ths.forEach(function (th) { th.style.width = 'auto'; th.style.minWidth = '0'; th.style.maxWidth = 'none'; });
        var nat = ths.map(function (th, i) { return vis[i] ? Math.ceil(th.getBoundingClientRect().width) : 0; });
        ths.forEach(function (th, i) { th.style.width = thW[i][0]; th.style.minWidth = thW[i][1]; th.style.maxWidth = thW[i][2]; });
        table.style.minWidth = save.minWidth;

        var sum = 0;
        nat.forEach(function (w, i) { if (vis[i]) sum += w; });
        if (!sum) {
            table.style.tableLayout = save.layout; table.style.width = save.width;
            cols.forEach(function (c, i) { c.style.width = colW[i]; });
            return;
        }

        var widths, unit = '%', tableWidth = '100%';
        if (sum <= W) {
            widths = nat.map(function (w) { return w / sum * 100; });
        } else {
            // 넘치면 짧은 열은 내용 폭 그대로 두고, 긴 열만 같은 상한(cap)으로 깎는다 — 긴 열이 여전히 가장 넓다
            var sorted = nat.filter(function (w, i) { return vis[i]; }).sort(function (a, b) { return a - b; });
            var rem = W, left = sorted.length, cap = Infinity;
            for (var j = 0; j < sorted.length; j++) {
                if (sorted[j] * left <= rem) { rem -= sorted[j]; left--; }
                else { cap = rem / left; break; }
            }
            if (cap >= MIN_COL) {
                widths = nat.map(function (w) { return Math.min(w, cap) / W * 100; });
            } else {                        // 상한이 너무 작으면 열마다 최소 폭을 주고 표를 넓힌다
                cap = MIN_COL;
                widths = nat.map(function (w) { return Math.min(w, cap); });
                unit = 'px';
                tableWidth = widths.reduce(function (a, w, i) { return a + (vis[i] ? w : 0); }, 0) + 'px';
            }
        }

        table.style.tableLayout = 'fixed';
        table.style.width = tableWidth;
        table.setAttribute('data-tw-fit', '');
        cols.forEach(function (c, i) { if (vis[i]) c.style.width = widths[i].toFixed(3) + unit; });
    }

    global.TwTable = { fitColumns: fitColumns };
})(window);
