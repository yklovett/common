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
 *   TwFmt.check(t)     → 완료·정상을 뜻하는 굵은 녹색 체크 HTML. t=마우스 오버 문구(기본 '완료')
 *   TwFmt.emptyIcon(t)  → 사용자가 채울 수 있는 빈 칸(비고 등)의 점 세 개 아이콘 HTML. t=마우스 오버 문구(기본 '없음')
 *   TwFmt.isNone(v)     → 위 '값 없음' 판정
 *   TwFmt.ip(v)         → IP 표시(.tw-ip 고정폭 청록). 값이 없으면 '-', 쉼표로 여러 개면 각각 감쌈
 *   TwFmt.serverLink(ip) → server 장비 관리에서 그 장비를 여는 아이콘 링크(.tw-jump). IP 하나가 아니거나 화면에 data-tw-server 가 없으면 ''
 *                         칸은 <td data-tw-copy>, server 권한이 있는 사용자에게만 <body data-tw-server> 를 적는다
 *   TwFmt.project(v)·TwFmt.person(v) → 프로젝트 이름(올리브)·사람 이름(갈색) 글자. 표는 셀 대신 머리글에 <th data-tw-type="project|person"> 만 적는다
 *   TwFmt.rate(v, o)    → 비율·진행률(.tw-rate 숫자+얇은 막대, 구간 색). v=숫자 또는 '45%'. o.invert=높을수록 나쁨, o.text=숫자 대신 표시 글자. 값 없으면 '-'
 *   ★ 내용이 '-' 뿐인 td·dd 에는 자동으로 .tw-none(연한 회색)이 붙는다(나중에 그려진 행 포함)
 *
 * OS 구분 표시(2026-12-18, 맨 아래 절)
 *   TwFmt.os(v)     → 아이콘 + 글자 색(.tw-os, 배경·테두리 없음). Linux·Windows·Unix·Solaris·HP-UX·AIX·기타, 별칭·대소문자 너그럽게. 값 없으면 '-'
 *   TwFmt.osName(v) → 같은 종류로 묶을 때 쓰는 표시 글자('LINUX' → 'Linux')
 *   TwFmt.osKind(v) → 색 클래스 꼬리('linux'·'windows'·'unix'·'solaris'·'hpux'·'aix'·'etc') — .tw-os-<꼬리>
 *   드롭다운(12-18): 체크 드롭다운 <div class="dropdown tw-check-menu" data-tw-os> → 항목·버튼 글자를 TwFmt.os 모양으로(TwCheckMenu 절)
 *                    <select data-tw-os> → option 글자색 + 고른 값의 select 글자색(아이콘은 option 에 못 넣음)
 *
 * 대상 고르기(2026-12-18, 맨 아래 절)
 *   TwPicker.create({root, rows, all, id, render, cartItem, summaryKey, summaryLabel, onChange})
 *   → [목록 표][끌기 막대][오른쪽 대상 칸]. 행 클릭 고르기·Shift 범위·보이는 행 전체·'선택한 것만'·폭 기억. 자세한 마크업은 절 머리 주석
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

    function typed(type, v) { return isNone(v) ? '<span class="tw-none">-</span>' : '<span data-tw-type="' + type + '">' + esc(v) + '</span>'; }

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
        ip: function (v) {
            if (isNone(v)) return '<span class="tw-none">-</span>';
            return String(v).split(',').map(function (x) { return '<span class="tw-ip">' + esc(x.trim()) + '</span>'; }).join(', ');
        },
        serverLink: function (v) {
            var ip = String(v == null ? '' : v).trim();
            if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(ip) || !document.querySelector('[data-tw-server]')) return '';
            return '<a class="tw-jump" href="https://server.telcoware.com/?ip=' + ip + '" target="_blank" rel="noopener" title="server 장비 정보 보기" aria-label="server 장비 정보 보기"><i class="bi bi-box-arrow-up-right"></i></a>';
        },
        project: function (v) { return typed('project', v); },
        person: function (v) { return typed('person', v); },
        rate: function (v, o) {
            o = o || {};
            if (isNone(v)) return '<span class="tw-none">-</span>';
            var n = parseFloat(String(v).replace('%', ''));
            if (isNaN(n)) return esc(v);
            var w = Math.max(0, Math.min(100, n));
            var band = w <= 25 ? 0 : w <= 50 ? 1 : w <= 75 ? 2 : 3;
            if (o.invert) band = 3 - band;
            var text = o.text != null ? o.text : (typeof v === 'number' ? (Math.round(n * 10) / 10) + '%' : String(v));
            return '<span class="tw-rate r' + band + '"><b>' + esc(text) + '</b><span class="tw-rate-bar"><i style="width:' + w + '%"></i></span></span>';
        },
        check: function (label) {
            var t = esc(label || '완료');
            return '<i class="bi bi-check-lg tw-check" role="img" title="' + t + '" aria-label="' + t + '"></i>';
        },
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

    // 타입별 글자색 — 머리글 <th data-tw-type> 의 열에 있는 칸(td)에 같은 속성을 붙인다(색은 ui v1.css)
    // 열 위치는 colspan·rowspan 을 풀어서 센다. 여러 열에 걸친 칸(안내 문구·합계)은 제외
    function eachCell(rows, fn) {
        var carry = [];
        Array.prototype.forEach.call(rows, function (tr) {
            var col = 0;
            Array.prototype.forEach.call(tr.cells, function (c) {
                while (carry[col] > 0) carry[col++]--;
                var span = c.colSpan || 1, rs = c.rowSpan || 1;
                fn(c, col, span);
                for (var k = 0; k < span; k++) carry[col + k] = rs - 1;
                col += span;
            });
            for (; col < carry.length; col++) if (carry[col] > 0) carry[col]--;
        });
    }
    function markTypes(table) {
        if (!table.tHead || (!table._twTyped && !table.tHead.querySelector('th[data-tw-type]'))) return;
        table._twTyped = true;
        var types = [];
        eachCell(table.tHead.rows, function (th, col, span) { if (span === 1) types[col] = th.getAttribute('data-tw-type'); });
        Array.prototype.forEach.call(table.tBodies, function (body) {
            eachCell(body.rows, function (td, col, span) {
                if (td.tagName !== 'TD') return;
                var type = span === 1 ? types[col] : null;
                if (type) {
                    if (td.getAttribute('data-tw-type') !== type) td.setAttribute('data-tw-type', type);
                    td._twTyped = true;
                } else if (td._twTyped) { td.removeAttribute('data-tw-type'); td._twTyped = false; }
            });
        });
    }

    function startNoneMarker() {
        scan(document.body);
        document.querySelectorAll('table').forEach(markTypes);
        if (!global.MutationObserver) return;
        new MutationObserver(function (muts) {
            var seen = new Set(), tables = new Set();
            muts.forEach(function (m) {
                var t = m.target.nodeType === 1 ? m.target : m.target.parentElement;
                var cell = t && t.closest ? t.closest(NONE_SEL) : null;
                if (cell && !seen.has(cell)) { seen.add(cell); markNone(cell); }
                if (m.type !== 'childList') return;
                var tb = t && t.closest ? t.closest('table') : null;
                if (tb && !cell) tables.add(tb);
                m.addedNodes.forEach(function (n) {
                    if (n.nodeType !== 1) return;
                    scan(n);
                    if (n.tagName === 'TABLE') tables.add(n);
                    else n.querySelectorAll('table').forEach(function (x) { tables.add(x); });
                });
            });
            tables.forEach(markTypes);
        }).observe(document.body, { childList: true, subtree: true, characterData: true });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startNoneMarker);
    else startNoneMarker();

    // 표 전체 열 수 — 머리글(thead)이 있으면 그 실제 폭을 우선한다(2026-12-11).
    // 예전에는 머리글 마지막 줄만 세어, 2단 머리글(rowspan·colspan 묶음)에서 아래 줄 칸 수만큼만 잡혀
    // 안내 문구가 표 왼쪽에 치우쳤다. 호출하는 쪽이 넘긴 colspan 숫자가 실제 열 수와 달라도 머리글 기준으로 맞춘다
    function headWidth(table) {
        var head = table && table.tHead;
        if (!head || !head.rows.length) return 0;
        var carry = [], width = 0;   // carry[i] = 위 줄 rowspan 으로 아직 차 있는 줄 수
        Array.prototype.forEach.call(head.rows, function (tr) {
            var col = 0;
            Array.prototype.forEach.call(tr.cells, function (c) {
                while (carry[col] > 0) col++;
                var span = c.colSpan || 1, rs = c.rowSpan || 1;
                for (var k = 0; k < span; k++) carry[col + k] = rs;   // 이 줄 포함
                col += span;
            });
            while (carry[col] > 0) col++;
            width = Math.max(width, col);
            for (var i = 0; i < carry.length; i++) if (carry[i] > 0) carry[i]--;
        });
        return width;
    }

    function cols(tbody, colspan) {
        var table = tbody.closest ? tbody.closest('table') : null;
        return headWidth(table) || colspan || 1;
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
        if (kind === 'empty') {
            // 빈 결과 아이콘(2026-12-26 공통 움직임 33) — 천천히 떠 있는 움직임은 css/motion/v1.css
            var ico = document.createElement('i');
            ico.className = 'bi bi-inbox tw-state-ico';
            ico.setAttribute('aria-hidden', 'true');
            td.appendChild(ico);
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

/* 잡지 않은 실패 알림 (2026-12-18) — 서버 요청 실패가 화면에 아무 표시 없이 끝나지 않게
 *   TwErrorToast(e)  : 실패를 TwToast.error 로 한 번 보여 준다. e.handled 가 참이면(이미 화면에 알림) 건너뛰고, 보여 준 뒤 e.handled = true
 *                      한글이 든 e.message 는 그대로, 그 밖(Failed to fetch·JSON 파싱 오류 등)은 공통 문구. 같은 문구는 10초 안에 한 번만
 *   window 'unhandledrejection' : .catch 없이 버려진 Promise 실패도 같은 방식으로 알림(AbortError 제외)
 *   TwBusy(btn, fn) : fn 이 던진 실패도 같은 방식으로 알림(예외는 그대로 다시 던짐)
 */
(function (global) {
    'use strict';
    if (global.TwErrorToast) return;
    var GENERIC = '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.';
    var last = {};
    // 화면 코드가 자기 catch 에서 이미 오류·경고 토스트를 띄우고 다시 던진 경우 두 번 뜨지 않게 — 마지막 오류·경고 토스트 시각 기록
    var lastWarnAt = 0;
    function wrapToast() {
        var t = global.TwToast;
        if (!t || t.__twErrWrapped) return;
        ['error', 'warning'].forEach(function (k) {
            var orig = t[k];
            if (typeof orig === 'function') t[k] = function () { lastWarnAt = Date.now(); return orig.apply(t, arguments); };
        });
        t.__twErrWrapped = true;
    }
    wrapToast();
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wrapToast);
    global.TwErrorToast = function (e) {
        if (e && typeof e === 'object') {
            if (e.handled || e.name === 'AbortError') return;
            try { e.handled = true; } catch (x) { /* 고정 객체 */ }
        }
        wrapToast();
        if (Date.now() - lastWarnAt < 1500) return;
        var raw = e && (e.message || (typeof e === 'string' ? e : ''));
        var msg = raw && /[가-힣]/.test(raw) ? raw : GENERIC;
        var now = Date.now();
        if (last[msg] && now - last[msg] < 10000) return;
        last[msg] = now;
        if (global.TwToast) global.TwToast.error(msg);
    };
    global.addEventListener('unhandledrejection', function (ev) {
        global.TwErrorToast(ev.reason);
    });
})(window);

/* 처리 중 버튼·바뀐 행 강조·입력 모달 닫기 보호 (2026-12-06)
 *
 *   await TwBusy(btn, async () => { ... fetch ... })
 *     처리 중에는 버튼 비활성 + 아이콘 자리에 스피너(문구 유지). 이미 처리 중이면 아무것도 안 함(중복 클릭 방지)
 *     fn 의 결과를 그대로 돌려주고, 예외도 그대로 던진다(끝나면 버튼은 항상 원래대로). fn 이 잡지 않은 실패는 TwErrorToast 로 알림(2026-12-18)
 *   TwBusy.track(btn, loadData())  — 첫 화면 로딩처럼 사용자가 누르지 않은 조회에도 같은 스피너. 건너뛰지 않고 항상 실행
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

    function isRefresh(i) { return i.classList.contains('bi-arrow-clockwise') || i.classList.contains('bi-arrow-repeat'); }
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
        if (icon && isRefresh(icon)) {
            spin = icon; icon.classList.add('tw-busy-rot');   // 새로고침 아이콘은 그 자리에서 계속 돎(공통 움직임 32)
        } else if (icon) {
            icon.replaceWith(spin);
        } else {
            spin.style.marginRight = '.35em';
            btn.insertBefore(spin, btn.firstChild);
        }
        try {
            return await fn();
        } catch (e) {
            // fn 안에서 잡지 않은 실패(네트워크 단절·502 HTML 등)는 조용히 끝나지 않게 토스트 — 예외는 그대로 던진다
            global.TwErrorToast(e);
            throw e;
        } finally {
            if (spin === icon) icon.classList.remove('tw-busy-rot'); else if (icon) spin.replaceWith(icon); else spin.remove();
            btn.disabled = wasDisabled;
            btn.removeAttribute('aria-busy');
        }
    };

    /* TwBusy.track(btn, promise 또는 함수) — 사용자가 누르지 않은 조회(첫 화면 로딩 등)에도 같은 스피너 (2026-12-13)
     *   TwBusy 와 달리 이미 처리 중이어도 건너뛰지 않음(조회는 항상 실행). 같은 버튼에 여러 개가 겹치면 모두 끝난 뒤 원복
     *   결과·예외는 그대로 돌려줌 */
    var tracks = new WeakMap();
    global.TwBusy.track = function (btn, work) {
        var p;
        try { p = Promise.resolve(typeof work === 'function' ? work() : work); } catch (e) { p = Promise.reject(e); }
        if (!btn) return p;
        var t = tracks.get(btn);
        if (!t) {
            if (btn.getAttribute('aria-busy') === 'true') return p;   // 사용자가 누른 TwBusy 가 이미 돌고 있음
            var icon = btn.querySelector('i.bi, i[class*="bi-"], i.fa, i.fas, i.far');
            var spin = document.createElement('span');
            spin.className = 'tw-busy-spin';
            spin.setAttribute('aria-hidden', 'true');
            t = { n: 0, icon: icon, spin: spin, wasDisabled: btn.disabled };
            tracks.set(btn, t);
            btn.setAttribute('aria-busy', 'true');
            btn.disabled = true;
            if (icon && isRefresh(icon)) { t.spin = icon; icon.classList.add('tw-busy-rot'); }
            else if (icon) icon.replaceWith(spin); else { spin.style.marginRight = '.35em'; btn.insertBefore(spin, btn.firstChild); }
        }
        t.n++;
        var done = function () {
            if (--t.n > 0) return;
            tracks.delete(btn);
            if (t.spin === t.icon) t.icon.classList.remove('tw-busy-rot'); else if (t.icon) t.spin.replaceWith(t.icon); else t.spin.remove();
            btn.disabled = t.wasDisabled;
            btn.removeAttribute('aria-busy');
        };
        p.then(done, done);
        return p;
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
        m._twShownAt = Date.now();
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

    // 새로고침·탭 닫기·다른 화면으로 이동할 때도 지킨다(2027-01-02)
    //   사용자가 창 안에서 직접 고쳤고, 그 뒤 저장에 성공하지 않았을 때만 — 저장 뒤 화면을 새로 여는 서비스에서 묻지 않게
    var typedAt = 0, savedAt = 0, savedPrev = 0;
    ['input', 'change'].forEach(function (t) {
        document.addEventListener(t, function (e) {
            if (e.isTrusted && e.target.closest && e.target.closest('.modal[data-tw-guard]') && !e.target.closest('[data-tw-guard-skip]')) typedAt = Date.now();
        }, true);
    });
    global.addEventListener('submit', function (e) { if (!e.defaultPrevented) savedAt = Date.now(); });
    function dirty() {
        if (savedAt >= typedAt) return false;
        return Array.prototype.some.call(document.querySelectorAll('.modal.show[data-tw-guard]'), function (m) {
            return m._twSnap !== undefined && typedAt >= m._twShownAt && snapshot(m) !== m._twSnap;
        });
    }
    global.addEventListener('beforeunload', function (e) {
        if (dirty()) { e.preventDefault(); e.returnValue = ''; }
    });
    // dirty() 저장하지 않은 입력이 있는지 · saved(ok) 저장 요청의 결과(아래 로그인 만료 절의 fetch 감싸기가 부름)
    global.TwGuard = {
        dirty: dirty,
        saved: function (ok) { if (ok) { savedPrev = savedAt; savedAt = Date.now(); } else savedAt = savedPrev; }
    };
})(window);


/* JS 로 처리하는 양식의 Enter 서버 제출 막기 (2026-12-19)
 *
 *   <form data-tw-js>                         ① 서버 제출(새로고침·입력 유실·주소에 ?칸=값)만 막는다. Enter 무반응
 *   <form data-tw-js="#saveBtn">              ② 막고, 칸에서 Enter 를 누르면 그 버튼을 누른다(선택자는 문서 전체 기준 — 모달 바닥 버튼 가능)
 *   <form data-tw-js> ... <button type="button" data-tw-submit>조회</button>
 *                                             ③ 값 대신 버튼 표시. 찾는 순서: 속성 값 선택자 → 폼 안 [data-tw-submit] → 폼이 든 모달의 .modal-footer [data-tw-submit]
 *
 *   - 버튼은 btn.click() 으로 누른다 → 서비스 클릭 처리(TwBusy·검증)가 그대로 돈다. disabled·aria-busy="true" 면 누르지 않음
 *   - 버튼을 누르는 것은 글자 칸(input text·search·number·date 등)의 Enter 뿐. 마우스 submit·requestSubmit() 은 막기만 한다
 *   - 칸·폼에 서비스 자체 Enter 처리가 있어 preventDefault 하면 공통은 손대지 않음(Shift·Ctrl·Alt·Cmd+Enter 도 제외)
 *   - 한글 조합을 확정하는 Enter 는 버튼을 누르지 않는다. textarea Enter 는 원래 제출하지 않음(줄바꿈)
 *   - preventDefault 만 하고 전파는 막지 않는다 → 서비스 자체 submit 리스너는 그대로 받는다.
 *     자체 submit 리스너가 저장까지 하는 폼은 ①(값 없이)만 붙일 것 — ②·③ 을 같이 쓰면 두 번 저장된다
 */
(function (global) {
    'use strict';
    if (global.__twFormJs) return;
    global.__twFormJs = true;

    var compEndAt = 0;
    var TEXTY = /^(text|search|email|number|password|tel|url|date|datetime-local|month|time|week)$/;

    function findButton(form) {
        var sel = form.getAttribute('data-tw-js');
        if (sel) { try { return document.querySelector(sel); } catch (x) { return null; } }
        var btn = form.querySelector('[data-tw-submit]');
        if (btn) return btn;
        var modal = form.closest('.modal');
        return modal ? modal.querySelector('.modal-footer [data-tw-submit]') : null;
    }

    // 버튼 누르기는 keydown 에서 — 칸이 2개 이상이고 submit 버튼이 없는 폼은 Enter 로 submit 이벤트가 아예 생기지 않으므로
    // 버블 단계라 칸·폼에 단 서비스 자체 Enter 처리(preventDefault)·검색 드롭다운 항목 선택이 먼저 돈다 → 그때는 손대지 않음
    document.addEventListener('compositionend', function () { compEndAt = Date.now(); }, true);
    document.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' || e.defaultPrevented || e.isComposing || e.keyCode === 229) return;
        if (e.shiftKey || e.ctrlKey || e.altKey || e.metaKey) return;
        var t = e.target, form = t && t.form;
        if (!form || t.tagName !== 'INPUT' || !TEXTY.test(t.type) || !form.hasAttribute('data-tw-js')) return;
        var btn = findButton(form);
        if (!btn) return;                  // 누를 버튼이 없으면 keydown 은 그대로(서비스 keypress Enter 처리 유지), 새로고침은 아래 submit 에서 막음
        e.preventDefault();                // 암묵적 제출도 여기서 막힘
        if (Date.now() - compEndAt < 50) return;                 // 조합 확정 직후 Enter(Safari)
        if (btn.disabled || btn.getAttribute('aria-busy') === 'true') return;
        btn.click();
    });

    // 그 밖의 제출(마우스로 submit 버튼·requestSubmit·서비스가 keydown 을 막지 않은 경우)은 막기만
    document.addEventListener('submit', function (e) {
        var form = e.target;
        if (form && form.hasAttribute && form.hasAttribute('data-tw-js')) e.preventDefault();
    }, true);
})(window);

/* 칸 옆 오류 표시 (2026-12-19) — 검증 오류를 토스트 대신 해당 칸에. 모양은 css/ui/v1.css '칸 오류' 절
 *
 *   TwField.error(el, '계정명을 입력해 주세요.')   el: 요소 또는 선택자. 빨간 테두리·연한 빨강 바탕 + 칸 아래 문구. 항상 false 를 돌려줌
 *   TwField.error(el, msg, { focus: false })      기본은 한 번에 여러 칸을 표시해도 첫 칸에만 포커스(모달 안이면 보이게 스크롤)
 *   TwField.clear(scope)                          scope(양식·모달·칸, 생략 시 문서 전체) 안 오류 지우기
 *   TwField.fromError(form, e)                    TwFetch 실패 e.data 의 field·fields 를 form 안 칸에 표시. 표시했으면 e.handled = true, true 반환
 *     서버 응답: 400 { success:false, error:'계정명이 이미 있습니다.', field:'account_name' }
 *               또는 { success:false, error:'입력값을 확인해 주세요.', fields:{ account_name:'…', home_dir:'…' } }
 *     칸 찾기: [data-tw-field="키"] → [name="키"] → #키 (요청 JSON 키 기준)
 *   <input ... data-tw-error="문구">               서버 렌더 양식: 로드 때 그 칸에 오류 표시
 *   required·type=email·pattern 등 브라우저 기본 검사도 말풍선 대신 이 모양으로(제출·reportValidity 때만, 2026-12-20)
 *   검색형 드롭다운(setupSearchableDropdown)은 칸 아래 문구가 있으면 그 아래에서 열림
 *
 *   사용 예
 *     TwField.clear(form);
 *     if (!name.value.trim()) return TwField.error(name, '계정명을 입력해 주세요.');
 *     TwFetch.json(url, opts).then(...).catch(e => { if (!TwField.fromError(form, e) && !e.handled) TwToast.error(e.message); });
 *
 *   - 그 칸에 입력·변경이 생기면 그 칸 오류는 저절로 지워짐, 모달이 닫히면 모달 안 오류 전체 지움(서비스 코드 불필요)
 *   - 문구 자리: 칸 바로 뒤. .input-group 안이면 그룹 뒤, select2 는 select2 상자 뒤, 체크 드롭다운(.tw-check-menu)은 그 뒤
 *     가로 flex 줄(입력칸 + 버튼) 안이면 그 줄 아래. 아래 정렬된 가로 줄의 열 안이면 열 아래에 띄움(다른 칸 높이 유지)
 *   - 표 셀 안 칸(모달 밖)은 문구 자리가 없어 테두리 + title(마우스 오버)
 *   - 클래스·속성만 바꾸므로 data-tw-guard(닫기 보호) 변경 판정에 걸리지 않음
 */
(function (global) {
    'use strict';
    if (global.TwField) return;

    var seq = 0, focusedThisTick = false;

    function resolve(el) {
        if (typeof el === 'string') { try { return document.querySelector(el); } catch (x) { return null; } }
        return el && el.nodeType === 1 ? el : null;
    }

    // 테두리를 그릴 요소와 문구를 붙일 기준 요소
    function parts(el) {
        var box = el, anchor = el, group = el.closest('.input-group');
        if (el.classList.contains('select2-hidden-accessible') && el.nextElementSibling &&
            el.nextElementSibling.classList.contains('select2-container')) {
            box = anchor = el.nextElementSibling;
        } else if (!el.classList.contains('tw-check-menu') && el.closest('.tw-check-menu')) {
            box = anchor = el.closest('.tw-check-menu');
        }
        if (group) anchor = group;
        // 칸이 가로 flex 줄(입력칸 + 버튼 등) 안이면 문구는 그 줄 아래로
        var par = anchor.parentElement, cs = par && getComputedStyle(par);
        if (cs && /flex/.test(cs.display) && !/column/.test(cs.flexDirection) && !par.classList.contains('input-group')) anchor = par;
        // 아래 정렬된 가로 줄(.row.align-items-end·필터 줄)의 열 안이면 문구를 띄워 다른 칸이 밀리지 않게
        var host = null, col = anchor.parentElement, row = col && col.parentElement, rs = row && getComputedStyle(row);
        if (rs && /flex/.test(rs.display) && !/column/.test(rs.flexDirection) && /end/.test(rs.alignItems)) host = col;
        return { box: box, anchor: anchor, group: group, host: host, inCell: !!el.closest('td') && !el.closest('.modal') };
    }

    function clearOne(el) {
        var st = el._twFieldErr;
        if (!st) return;
        el._twFieldErr = null;
        el.removeAttribute('data-tw-field-err');
        st.box.classList.remove(st.cls);
        el.removeAttribute('aria-invalid');
        if (st.fb && st.fb.parentNode) st.fb.parentNode.removeChild(st.fb);
        if (st.host && !st.host.querySelector('.tw-fe')) st.host.classList.remove('tw-fe-host');
        if (st.fb) {
            var ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(function (x) { return x && x !== st.fb.id; });
            if (ids.length) el.setAttribute('aria-describedby', ids.join(' ')); else el.removeAttribute('aria-describedby');
        }
        if (st.inCell) { if (st.title == null) el.removeAttribute('title'); else el.setAttribute('title', st.title); }
    }

    function error(target, msg, opts) {
        var el = resolve(target);
        if (!el) return false;
        clearOne(el);
        var p = parts(el);
        var st = { box: p.box, inCell: p.inCell, fb: null, title: null, host: null,
            cls: p.box === el && /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) ? 'is-invalid' : 'tw-field-invalid' };
        el._twFieldErr = st;
        el.setAttribute('data-tw-field-err', '');
        el.setAttribute('aria-invalid', 'true');
        p.box.classList.add(st.cls);
        if (p.inCell) {
            st.title = el.getAttribute('title');
            el.setAttribute('title', msg);
        } else {
            var fb = document.createElement('div');
            fb.className = 'invalid-feedback tw-fe' + (p.host ? ' tw-fe-float' : '');
            if (p.host) { p.host.classList.add('tw-fe-host'); st.host = p.host; }
            fb.id = 'tw-fe-' + (++seq);
            fb.setAttribute('aria-live', 'polite');
            fb.innerHTML = '<i class="bi bi-exclamation-circle" aria-hidden="true"></i>';
            fb.appendChild(document.createTextNode(msg));
            p.anchor.insertAdjacentElement('afterend', fb);
            if (p.group) p.group.classList.add('has-validation');
            el.setAttribute('aria-describedby', ((el.getAttribute('aria-describedby') || '') + ' ' + fb.id).trim());
            st.fb = fb;
        }
        if ((!opts || opts.focus !== false) && !focusedThisTick) {
            focusedThisTick = true;
            setTimeout(function () { focusedThisTick = false; }, 0);
            var f = st.cls === 'is-invalid' ? el : (p.box.querySelector('.select2-selection, .dropdown-toggle, button, input') || el);
            try { f.focus({ preventScroll: true }); } catch (x) { f.focus(); }
            if (f.scrollIntoView) f.scrollIntoView({ block: 'nearest' });
        }
        return false;
    }

    function clear(scope) {
        var root = resolve(scope) || document;
        if (root !== document && root._twFieldErr) clearOne(root);
        Array.prototype.forEach.call(root.querySelectorAll('[data-tw-field-err]'), clearOne);
    }

    function findField(form, key) {
        var root = resolve(form) || document, esc = global.CSS && CSS.escape ? CSS.escape : function (s) { return s; };
        return root.querySelector('[data-tw-field="' + esc(key) + '"]') || root.querySelector('[name="' + esc(key) + '"]') ||
            root.querySelector('#' + esc(key));
    }

    function fromError(form, e) {
        var d = e && e.data;
        if (!d || typeof d !== 'object') return false;
        var map = {};
        if (d.fields && typeof d.fields === 'object') Object.keys(d.fields).forEach(function (k) { map[k] = d.fields[k] || d.error || e.message; });
        else if (d.field) map[d.field] = d.error || d.message || e.message;
        var shown = 0;
        Object.keys(map).forEach(function (k) {
            var el = findField(form, k);
            if (el) { error(el, String(map[k])); shown++; }
        });
        if (shown) e.handled = true;
        return shown > 0;
    }

    function onEdit(e) {
        var t = e.target;
        if (!t || !t.closest) return;
        var el = t.closest('[data-tw-field-err]');
        if (el) { clearOne(el); return; }
        var box = t.closest('.tw-field-invalid');      // 체크 드롭다운 안 칸을 넘긴 경우: 테두리 상자 기준으로 찾기
        if (box) Array.prototype.forEach.call(document.querySelectorAll('[data-tw-field-err]'), function (x) {
            if (x._twFieldErr && x._twFieldErr.box === box) clearOne(x);
        });
    }
    document.addEventListener('input', onEdit, true);
    document.addEventListener('change', onEdit, true);
    if (global.jQuery) global.jQuery(document).on('change', 'select.select2-hidden-accessible[data-tw-field-err]', function () { clearOne(this); });
    document.addEventListener('hidden.bs.modal', function (e) { if (e.target && e.target.querySelectorAll) clear(e.target); });

    function initServerErrors() {
        Array.prototype.forEach.call(document.querySelectorAll('[data-tw-error]'), function (el) {
            var msg = el.getAttribute('data-tw-error');
            if (msg) error(el, msg);
        });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initServerErrors);
    else initServerErrors();

    // 브라우저 기본 검사(required·type=email·pattern 등) 말풍선 → 칸 아래 문구 (2026-12-20)
    //   제출 버튼·Enter·requestSubmit()·reportValidity() 로 검사할 때만 가로챔. checkValidity() 처럼 조용히 묻는 검사는 그대로
    //   문구: 비었으면 '{라벨}을 입력해 주세요.'(select·체크·검색 목록 칸은 '선택해 주세요.'), 형식 오류는 title 또는 브라우저 문구
    //   안 보이는 칸(숨은 select 등)이면 같은 칸 묶음의 보이는 입력칸에, 그것도 없으면 토스트
    var armed = false, armTimer = null;
    function arm() { armed = true; clearTimeout(armTimer); armTimer = setTimeout(function () { armed = false; }, 0); }
    document.addEventListener('click', function (e) {
        var b = e.target && e.target.closest && e.target.closest('button, input[type=submit], input[type=image]');
        if (b && b.form && (b.type === 'submit' || b.type === 'image')) arm();
    }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target && e.target.form) arm(); }, true);
    [global.HTMLFormElement, global.HTMLInputElement, global.HTMLSelectElement, global.HTMLTextAreaElement].forEach(function (C) {
        ['reportValidity', 'requestSubmit'].forEach(function (m) {
            var orig = C && C.prototype[m];
            if (!orig) return;
            C.prototype[m] = function () { arm(); return orig.apply(this, arguments); };
        });
    });

    function visible(x) { return !!(x && (x.offsetWidth || x.offsetHeight || x.getClientRects().length)); }
    function box(el) { return el.closest('.mb-3, .form-group, .filter-item, [class*="col-"], .col, td') || el.parentElement; }
    function labelOf(el) {
        var esc = global.CSS && CSS.escape ? CSS.escape : function (s) { return s; };
        var l = el.id && document.querySelector('label[for="' + esc(el.id) + '"]');
        if (!l && /^(checkbox|radio)$/.test(el.type)) { var b = box(el); l = b && b.querySelector('.form-label'); }
        if (!l) l = el.closest('label');
        if (!l) { var c = box(el); l = c && c.querySelector('label, .form-label'); }
        var t;
        if (l) {                                       // 라벨 안 버튼·링크·배지·도움말 글자는 빼고 이름만
            var cl = l.cloneNode(true);
            Array.prototype.forEach.call(cl.querySelectorAll('button, a, .btn, .badge, small, .form-text, .tw-fe, input, select, textarea'), function (x) { x.remove(); });
            t = cl.textContent;
        } else t = el.getAttribute('aria-label') || el.getAttribute('placeholder') || '';
        return t.replace(/[*:：]/g, ' ').replace(/\s+/g, ' ').trim()
            .replace(/\s*\([^()]*\)$/, '').replace(/\s*(선택|입력)$/, '').trim();
    }
    function josa(w) {
        var ch = w.charAt(w.length - 1), c = w.charCodeAt(w.length - 1);
        if (c >= 0xAC00 && c <= 0xD7A3) return (c - 0xAC00) % 28 ? '을' : '를';
        if (/[013678lmnrLMNR]/.test(ch)) return '을';     // 영·일·삼·육·칠·팔, 엘·엠·엔·알
        if (/[a-zA-Z2459]/.test(ch)) return '를';
        return '을(를)';
    }
    function nativeMsg(el) {
        var v = el.validity, name = labelOf(el);
        if (v.valueMissing) {
            var pick = el.tagName === 'SELECT' || /^(checkbox|radio)$/.test(el.type) ||
                el.getAttribute('aria-autocomplete') || (el.nextElementSibling && el.nextElementSibling.classList.contains('searchable-dropdown'));
            var verb = pick ? '선택해 주세요.' : '입력해 주세요.';
            return name ? name + josa(name) + ' ' + verb : (pick ? '항목을 ' : '이 칸을 ') + verb;
        }
        if (v.typeMismatch && el.type === 'email') return '메일 주소 형식을 확인해 주세요.';
        if (v.typeMismatch && el.type === 'url') return '주소 형식을 확인해 주세요.';
        if (v.patternMismatch && el.title) return el.title;
        return el.validationMessage;
    }
    document.addEventListener('invalid', function (e) {
        var el = e.target;
        if (!armed || !el || !el.validity) return;
        e.preventDefault();
        var msg = nativeMsg(el), target = el;
        if (!visible(el)) {
            var b = box(el);
            target = b && Array.prototype.filter.call(b.querySelectorAll('input:not([type=hidden]), select, textarea'), visible)[0];
        }
        if (target) error(target, msg);
        else if (global.TwToast) global.TwToast.warning(msg);
    }, true);

    global.TwField = { error: error, clear: clear, fromError: fromError };
})(window);


/* 열 숨기기·표시 후 열 폭 다시 맞추기 (2026-12-07)
 *
 *   TwTable.fitColumns(table, headers?)
 *     보이는 열의 내용 폭(머리글·본문 중 가장 긴 글자 폭)을 재서 표 묶음 폭을 꽉 채우도록 다시 나눈다
 *     - 내용 폭 합이 화면보다 좁으면: 남는 폭을 내용 폭에 비례해 나눔(글자가 많은 열이 더 많이 늘어남)
 *     - 넓으면: 머리글은 줄바꿈을 허용해(가장 긴 낱말 폭) 본문 내용 폭 기준으로 다시 재고,
 *       짧은 열은 내용 폭 그대로 두고 긴 열만 같은 상한으로 깎아 화면 폭에 맞춤(… 로 줄임)
 *     - 그 상한이 72px 보다 작으면 긴 열을 72px 로 두고 표를 그만큼 넓힌다(가로 스크롤은 표 묶음 설정을 따름)
 *     폭은 % 로 colgroup 에 넣고 table-layout: fixed 로 고정한다(창 크기를 바꿔도 비율 유지, 페이지를 넘겨도 폭 고정)
 *     colgroup 이 없으면 만든다(숨긴 열의 col 은 display:none). 숨김 판정은 머리글 칸의 display
 *     headers: 열마다 하나씩인 머리글 칸 배열. 머리글이 여러 줄(묶음 머리글)인 표는 꼭 넘길 것. 생략 시 thead 마지막 줄
 *   ★ 줄이는 순서(2027-01-02): <table data-tw-shrink="비밀번호,MGMT,비고"> — 좁을 때 덜 중요한 열부터 줄임. 새 표는 만들 때 반드시 적을 것
 *     - 값은 머리글 글자(묶음 머리글은 '묶음 › 칸'), 앞이 먼저 줄어듦. 보기마다 열이 다르면 '순서1|순서2' — 적은 열이 모두 있는 첫 순서를 씀
 *     - 다 들어가면 서비스가 정한 폭 그대로. 모자라면 ① 칸 여백·구분 아이콘 ② 적은 순서대로 최소 폭까지(머리글도 …) ③ 나머지 긴 글 열 ④ 가로 스크롤
 *     - 버튼·배지·숫자·IP 열은 ③에서 줄이지 않음(잘리면 다른 값으로 읽힘). 표 묶음 폭이 바뀌면(창·끌기 막대) 다시 맞춤. 휴대폰은 카드라 제외
 *     - data-tw-fit-self 보다 우선
 *   열 표시·숨김을 바꾼 직후 부른다. 폭을 맞췄으면 true(안 보이는 표 등으로 건너뛰면 false)
 */
(function (global) {
    'use strict';
    if (global.TwTable) return;

    var MIN_COL = 72;

    function fitColumns(table, headers, opts) {
        if (!table || !table.tHead || !table.tHead.rows.length) return;
        var box = table.parentElement;
        var W = box ? box.clientWidth : 0;
        if (!W) return false;               // 안 보이는 표(접힌 탭 등)는 건너뜀
        var ths = Array.prototype.slice.call(headers || table.tHead.rows[table.tHead.rows.length - 1].cells);
        var n = ths.length;

        var cg = table.querySelector(':scope > colgroup');
        var cols = cg ? Array.prototype.slice.call(cg.children) : [];
        if (cols.length !== n) {
            if (cg && !cg.hasAttribute('data-tw-fit')) return false;           // 열 수가 안 맞는 서비스 colgroup 은 건드리지 않음
            if (cg) cg.remove();      // 이 함수가 만든 것인데 열 수가 바뀜(보기마다 열이 다른 표) — 다시 만듦
            cg = document.createElement('colgroup');
            for (var k = 0; k < n; k++) cg.appendChild(document.createElement('col'));
            cg.setAttribute('data-tw-fit', '');   // 이 함수가 만든 colgroup — 숨긴 열 col 은 매번 여기서 접는다
            table.insertBefore(cg, table.firstChild);
            cols = Array.prototype.slice.call(cg.children);
        }

        // 처음 맞추기 전 원래 모양 기억(억지로 줄이지 않기로 할 때 완전히 되돌리려고)
        if (!table.hasAttribute('data-tw-orig')) {
            table.setAttribute('data-tw-orig', JSON.stringify([table.style.tableLayout, table.style.width, table.style.minWidth]));
            cols.forEach(function (c) { c.setAttribute('data-tw-orig', c.style.width || ''); });
        }
        var vis = ths.map(function (th) { return getComputedStyle(th).display !== 'none'; });
        if (cg.hasAttribute('data-tw-fit')) cols.forEach(function (c, i) { c.style.display = vis[i] ? '' : 'none'; });

        // 내용 폭 재기: 잠깐 자동 배치 + max-content 로 펼쳐 머리글 칸 폭을 읽는다(그리기 전에 되돌려 화면에는 안 보임)
        //   headMin=true 면 머리글은 가장 긴 낱말 폭만 차지하게(width:1px + 줄바꿈 허용) — 넘치는 표에서 긴 머리글이 열을 늘리지 않게
        var save = { layout: table.style.tableLayout, width: table.style.width, minWidth: table.style.minWidth };
        var colW = cols.map(function (c) { return c.style.width; });
        var thW = ths.map(function (th) { return [th.style.width, th.style.minWidth, th.style.maxWidth, th.style.whiteSpace, th.style.wordBreak]; });
        function measure(headMin) {
            table.style.tableLayout = 'auto';
            table.style.width = 'max-content';
            table.style.minWidth = '0';
            cols.forEach(function (c) { c.style.width = 'auto'; });
            ths.forEach(function (th) {
                th.style.width = headMin ? '1px' : 'auto'; th.style.minWidth = '0'; th.style.maxWidth = 'none';
                th.style.whiteSpace = headMin ? 'normal' : '';
                th.style.wordBreak = headMin ? 'keep-all' : '';   // 화면(CSS keep-all)과 같게 낱말 단위로 재야 한글 머리글이 잘리지 않음
            });
            return ths.map(function (th, i) { return vis[i] ? Math.ceil(th.getBoundingClientRect().width) : 0; });
        }
        function restoreHead() {
            ths.forEach(function (th, i) { th.style.width = thW[i][0]; th.style.minWidth = thW[i][1]; th.style.maxWidth = thW[i][2]; th.style.whiteSpace = thW[i][3]; th.style.wordBreak = thW[i][4]; });
        }
        if (table.hasAttribute('data-tw-shrink')) return byOrder();
        var nat = measure(false);
        var total = nat.reduce(function (a, w) { return a + w; }, 0);
        var wrapHead = false;
        if (total > W) { nat = measure(true); wrapHead = true; }
        restoreHead();
        table.style.minWidth = save.minWidth;
        if (wrapHead) table.setAttribute('data-tw-fit-wrap', ''); else table.removeAttribute('data-tw-fit-wrap');

        var sum = 0;
        nat.forEach(function (w, i) { if (vis[i]) sum += w; });
        function giveUp(cap) {          // 억지로 줄이지 않음 — 처음 모양으로 되돌리고 data-tw-wide 에 깎일 상한 폭(px)을 남김
            var orig = JSON.parse(table.getAttribute('data-tw-orig') || '["",""]');
            table.style.tableLayout = orig[0]; table.style.width = orig[1];
            cols.forEach(function (c) { c.style.width = c.getAttribute('data-tw-orig') || ''; });
            table.removeAttribute('data-tw-fit');
            table.removeAttribute('data-tw-fit-wrap');
            table.setAttribute('data-tw-wide', String(Math.round(cap)));
            return false;
        }
        table.removeAttribute('data-tw-wide');
        if (!sum) {
            table.style.tableLayout = save.layout; table.style.width = save.width;
            cols.forEach(function (c, i) { c.style.width = colW[i]; });
            return false;
        }

        var widths, unit = '%', tableWidth = '100%';
        if (sum <= W) {
            widths = nat.map(function (w) { return w / sum * 100; });
        } else {
            // 넘치면 짧은 열은 내용 폭 그대로 두고, 긴 열만 같은 상한(cap)으로 깎는다 — 긴 열이 여전히 가장 넓다
            //   버튼·입력칸이 든 열(관리·선택 등)은 깎지 않는다(버튼이 칸 밖으로 삐져나옴)
            var fixed = nat.map(function (w, i) { return vis[i] && hasControls(table, i); });
            var fixedSum = nat.reduce(function (a, w, i) { return a + (fixed[i] ? w : 0); }, 0);
            var sorted = nat.filter(function (w, i) { return vis[i] && !fixed[i]; }).sort(function (a, b) { return a - b; });
            var rem = W - fixedSum, left = sorted.length, cap = Infinity;
            for (var j = 0; j < sorted.length; j++) {
                if (sorted[j] * left <= rem) { rem -= sorted[j]; left--; }
                else { cap = rem / left; break; }
            }
            // 넘쳐서 맞추는 경우(opts.minCap): 긴 열이 minCap 보다 좁아지면(날짜·IP 같은 짧은 값까지 잘림) 맞추지 않는다
            //   조금만 넘치면(20% 이하) 잘림도 조금이라 그냥 맞춘다
            if (opts && opts.minCap && cap < opts.minCap && sum > W * 1.2) return giveUp(cap);
            if (cap >= MIN_COL) {
                widths = nat.map(function (w, i) { return (fixed[i] ? w : Math.min(w, cap)) / W * 100; });
            } else {                        // 상한이 너무 작으면 열마다 최소 폭을 주고 표를 넓힌다
                cap = MIN_COL;
                widths = nat.map(function (w, i) { return fixed[i] ? w : Math.min(w, cap); });
                unit = 'px';
                tableWidth = widths.reduce(function (a, w, i) { return a + (vis[i] ? w : 0); }, 0) + 'px';
                // 표가 표 묶음보다 넓어지므로 표 묶음에 가로 스크롤(overflow: visible 이면 표가 밖으로 삐져나오거나 잘림, 2026-12-25)
                //   (.overflow-visible 처럼 !important 클래스가 붙은 표 묶음도 있어 important 로 건다)
                if (getComputedStyle(box).overflowX === 'visible') box.style.setProperty('overflow-x', 'auto', 'important');
            }
        }

        table.style.tableLayout = 'fixed';
        table.style.width = tableWidth;
        table.setAttribute('data-tw-fit', '');
        cols.forEach(function (c, i) { if (vis[i]) c.style.width = widths[i].toFixed(3) + unit; });
        return true;

        // 줄이는 순서(data-tw-shrink)대로 맞춤
        function byOrder() {
            var add = function (a) { return a.reduce(function (x, w, i) { return x + (vis[i] ? w : 0); }, 0); };
            ['data-tw-tight', 'data-tw-fit', 'data-tw-fit-wrap', 'data-tw-wide'].forEach(function (k) { table.removeAttribute(k); });
            table.setAttribute('data-tw-measure', '');      // 서비스 CSS 의 칸 폭(%·최소·최대)을 빼고 내용만 잼
            var full = measure(false);
            restoreHead();
            table.removeAttribute('data-tw-measure');
            var orig = JSON.parse(table.getAttribute('data-tw-orig'));
            table.style.tableLayout = orig[0]; table.style.width = orig[1]; table.style.minWidth = orig[2] || '';
            cols.forEach(function (c) { c.style.width = c.getAttribute('data-tw-orig') || ''; });
            if (!add(full) || global.innerWidth < 768) return false;      // 휴대폰은 카드
            var room = headWords(ths, true);      // 화살표를 칸 구석에 띄우는 서비스는 내용 폭에 화살표 자리가 안 잡힘
            full = full.map(function (w, i) { return vis[i] ? Math.max(w, room[i]) : w; });
            if (add(full) <= W) {
                if (table.offsetWidth <= W + 1 && !clipped(table) && ths.every(function (th, i) { return !vis[i] || th.offsetWidth >= room[i] - 1; })) return true;      // 서비스가 정한 폭 그대로
                return set(full.map(function (w) { return w * W / add(full); }));
            }
            table.setAttribute('data-tw-tight', '');
            table.setAttribute('data-tw-fit-wrap', '');
            table.setAttribute('data-tw-measure', '');
            // 본문만의 폭(줄바꿈 없이) — 머리글을 잠깐 숨기고 열 수가 온전한 행에서 읽음. 머리글은 가장 긴 낱말까지만 차지
            var word = headWords(ths);
            var row = Array.prototype.filter.call(table.tBodies[0] ? table.tBodies[0].rows : [], function (r) { return r.cells.length === n && !r.classList.contains('tw-state-row') && r.getClientRects().length; })[0];
            full = measure(true);
            if (row) {
                table.tHead.style.display = 'none';
                full = full.map(function (w, i) { return vis[i] ? Math.max(word[i], Math.ceil(row.cells[i].getBoundingClientRect().width)) : 0; });
                table.tHead.style.display = '';
            }
            restoreHead();
            table.removeAttribute('data-tw-measure');
            var want = full.map(function (w) { return Math.min(w, LONG); });
            var over = add(want) - W;
            if (over <= 0) {      // 긴 글 열만 깎으면 들어감 — 남는 폭은 긴 글 열에
                var more = full.map(function (w, i) { return w - want[i]; }), sumMore = add(more);
                return set(want.map(function (w, i) { return w + (sumMore ? more[i] / sumMore : 1 / n) * -over; }));
            }
            var info = global.TwColumns && global.TwColumns.info(table), labels = (info ? info.labels : []).map(function (x, i) {      // 보기마다 다른 이름을 CSS 로 하나만 보이는 머리글은 보이는 이름으로
                return ths[i].childElementCount && vis[i] && x.indexOf(' › ') < 0 ? (ths[i].innerText || '').replace(/\s+/g, ' ').trim() || x : x;
            });
            var lists = table.getAttribute('data-tw-shrink').split('|').map(function (l) { return l.split(',').map(function (x) { return x.trim(); }).filter(Boolean); });
            var list = lists.filter(function (l) { return l.every(function (x) { return labels.indexOf(x) >= 0; }); })[0] || lists[0];
            var order = list.map(function (x) { return labels.indexOf(x); }).filter(function (i) { return i >= 0 && vis[i]; });
            var kind = ths.map(function (th, i) { return vis[i] ? cellKind(table, i) : ''; });
            var w = want.slice();
            order.forEach(function (i) {
                if (over <= 0 || kind[i] === 'control' || kind[i] === 'badge') return;      // 배지는 잘리면 … 만 남음
                var cut = Math.min(over, Math.max(0, w[i] - Math.max(word[i], 52)));
                w[i] -= cut; over -= cut;
            });
            order.forEach(function (i) {      // 모자라면 머리글까지 … 로 줄임
                if (over <= 0 || kind[i] === 'control' || kind[i] === 'badge') return;
                var cut = Math.min(over, Math.max(0, w[i] - 52));
                w[i] -= cut; over -= cut;
            });
            if (over > 0) {      // 나머지 긴 글 열 — 가장 넓은 열부터 같은 폭으로
                var rest = ths.map(function (th, i) { return i; }).filter(function (i) { return vis[i] && order.indexOf(i) < 0 && kind[i] === 'text' && w[i] > 64; });
                for (var cap = LONG; cap >= 64 && over > 0; cap--) {
                    rest.forEach(function (i) { if (over > 0 && w[i] > cap && w[i] > word[i]) { var d = Math.min(over, w[i] - Math.max(cap, word[i])); w[i] -= d; over -= d; } });
                }
            }
            return set(w);

            function set(a) {
                var total = add(a), px = total > W + 1;
                table.style.tableLayout = 'fixed';
                table.style.minWidth = '0';
                table.style.width = px ? Math.ceil(total) + 'px' : '100%';
                table.setAttribute('data-tw-fit', '');
                cols.forEach(function (c, i) { if (vis[i]) c.style.width = px ? a[i].toFixed(1) + 'px' : (a[i] / total * 100).toFixed(3) + '%'; });
                if (px && getComputedStyle(box).overflowX === 'visible') box.style.setProperty('overflow-x', 'auto', 'important');
                return true;
            }
        }
    }

    var LONG = 260;      // 이보다 긴 글은 폭이 모자랄 때 먼저 여기까지 깎음(비고 한 줄이 다른 열을 모두 밀어내지 않게)

    // 머리글의 가장 긴 낱말 폭 + 여백 + 화살표(정렬 중인 열만)·체크칸
    function headWords(ths, arrows) {      // arrows: 정렬할 수 있는 열 모두 화살표 자리를 둠(여백을 줄이기 전)
        var g = document.createElement('canvas').getContext('2d');
        var width = function (th) {
            var cs = getComputedStyle(th);
            g.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
            var m = Math.max.apply(null, (th.innerText || '').trim().split(cs.whiteSpace === 'nowrap' ? /\n/ : /\s+/).map(function (x) { return g.measureText(x).width; }).concat(0));
            return Math.ceil(m + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + (arrows ? (/sort/.test(th.className) ? (getComputedStyle(th, '::after').position === 'absolute' ? 28 : 16) : 0) : /sort-(asc|desc)/.test(th.className) ? 24 : 2) + (th.querySelector('input') ? 16 : 0));
        };
        var thead = ths[0].closest('thead'), solo = thead.rows.length > 1 ? Array.prototype.filter.call(thead.querySelectorAll('th, td'), function (c) { return c.colSpan === 1 && ths.indexOf(c) < 0 && c.offsetWidth; }) : [];
        return ths.map(function (th) {      // 열 하나만 덮는 묶음 머리글도 잘리지 않게
            var x = th.getBoundingClientRect().left;
            return solo.reduce(function (w, c) { return Math.abs(c.getBoundingClientRect().left - x) < 2 ? Math.max(w, width(c)) : w; }, width(th));
        });
    }

    // 열의 값 종류 — control(버튼·입력칸) · badge · number(숫자·날짜·IP) · text
    function cellKind(table, col) {
        if (hasControls(table, col)) return 'control';
        var body = table.tBodies[0], num = 0, text = 0;
        for (var r = 0, seen = 0; body && r < body.rows.length && seen < 40; r++) {
            var row = body.rows[r];
            if (row.classList.contains('tw-state-row') || row.cells.length < 2) continue;
            var cell = row.cells.length === table.tHead.rows[table.tHead.rows.length - 1].cells.length || table.tHead.rows.length > 1 ? row.cells[col] : null;
            if (!cell) continue;
            seen++;
            var pill = cell.firstElementChild;      // 배경색이 있는 표시는 서비스가 만든 배지
            if (cell.querySelector('.tw-badge, .badge') || (pill && !/^(rgba\(0, 0, 0, 0\)|transparent)$/.test(getComputedStyle(pill).backgroundColor) && parseFloat(getComputedStyle(pill).borderRadius) > 0)) return 'badge';
            var t = (cell.textContent || '').trim();
            if (!t || t === '-') continue;
            if (/^[\d\s.,:%+\-~()\/]+$/.test(t)) num++; else text++;
        }
        return text ? 'text' : num ? 'number' : 'text';
    }

    // 잘린 칸이 있는지(앞 60행)
    function clipped(table) {
        var body = table.tBodies[0];
        for (var r = 0; body && r < body.rows.length && r < 60; r++) {
            var cells = body.rows[r].cells;
            for (var c = 0; c < cells.length; c++) {
                var el = cells[c];
                if (el.offsetWidth && el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== 'visible') return true;
                var k = el.firstElementChild;
                if (k && k.scrollWidth > k.clientWidth + 1 && k.clientWidth && getComputedStyle(k).textOverflow === 'ellipsis') return true;
            }
        }
        return false;
    }

    // 본문 앞쪽 행(최대 30행)에서 그 열 칸에 버튼·입력칸이 있는지
    function hasControls(table, col) {
        var body = table.tBodies[0];
        if (!body) return false;
        var n = 0, carry = [];   // carry[열] = 위 행의 합친 칸(rowspan)이 아직 차지하는 행 수 — 빼먹으면 아래 행의 칸이 앞 열로 밀려 세어진다
        for (var r = 0; r < body.rows.length && n < 30; r++) {
            var row = body.rows[r];
            if (row.classList.contains('tw-state-row')) continue;
            if (row.cells.length < 2 && !carry.some(function (x) { return x > 0; })) continue;
            n++;
            var pos = 0;
            for (var c = 0; c < row.cells.length; c++) {
                var cell = row.cells[c];
                while (carry[pos] > 0) pos++;
                if (pos === col && cell.querySelector('button, input, select, .btn')) return true;
                for (var k = cell.colSpan || 1; k > 0; k--) carry[pos++] = cell.rowSpan || 1;
            }
            for (var i = 0; i < carry.length; i++) if (carry[i] > 0) carry[i]--;
        }
        return false;
    }

    global.TwTable = { fitColumns: fitColumns, clipped: clipped };
})(window);

/* 표 열 숨기기·표시 — 머리글 우클릭 메뉴 (2026-12-07, 전 서비스 공통)
 *
 *   따로 부를 것 없음. 화면의 Bootstrap 표(class="table", thead 있음) 중 열이 5개 이상인 표에 자동으로 붙는다
 *   - 대상 아님: 모달·드롭다운·오프캔버스 안 표, 다른 표 칸 안의 표, 편집기 본문 표, data-tw-columns="off" 를 붙인 표
 *   - 열이 5개보다 적은 표도 data-tw-columns="on" 을 붙이면 대상(2026-12-17)
 *   - 머리글을 우클릭하면 열 목록(체크) 메뉴. 모든 열을 숨길 수 있되, 머리글이 사라져 다시 못 여는 일을 막으려고 마지막 한 열은 남긴다
 *   - 숨긴 열은 화면(URL 경로)·표(id, 없으면 화면 안 순번)별로 머리글 글자로 저장(TwStore — localStorage + admin 서버 사본) → 새로고침·캐시 삭제해도 유지
 *   - 표가 표 묶음보다 넓어 가로 스크롤이 생기면 데이터가 처음 그려질 때·창을 줄일 때 열 폭을 표 묶음에 맞춘다(2026-12-08)
 *     스스로 열 폭을 맞추는 표는 table 에 data-tw-fit-self 를 붙이면 공통 폭 맞춤을 건너뛰고, 열을 숨기거나 보일 때 table 에 tw-columns-change 이벤트를 보낸다(2026-12-14)
 *     '…' 로 잘린 칸은 마우스를 올리면 전체 글자가 말풍선(title)으로 보인다
 *     단, 맞추면 긴 열이 110px 보다 좁아질 때(날짜·IP 까지 잘려 레이아웃이 망가짐)는 맞추지 않고 가로 스크롤을 둔다(data-tw-wide=그때 상한 px)
 *     버튼·입력칸이 든 열(관리·선택)은 줄이지 않는다
 *   - 열을 바꿀 때, 그리고 숨긴 열이 있는 표에 데이터가 처음 그려질 때(새로고침) TwTable.fitColumns 로
 *     보이는 열 내용 폭에 비례해 표 폭을 채운다. 페이지 넘김·정렬·다시 그리기 때는 폭을 그대로 둔다
 *   - 행을 다시 그려도(조회·정렬) 숨김을 다시 건다. 묶음 머리글·상태 행처럼 여러 열에 걸친 칸은 colspan 을 보이는 열 수로 줄인다
 *   - 숨김은 화면에서만이다. 엑셀 다운로드는 숨긴 열도 그대로 받는다(td 를 지우지 않고 class 로 가린다)
 *   ★ 화면에 예전 서비스 자체 메뉴(.column-context-menu)가 있으면 그 화면은 건드리지 않는다
 */
(function (global) {
    'use strict';
    if (global.TwColumns) return;

    // 저장소: TwStore(pref v1.js, 서버 사본) — 없으면 localStorage
    var store = global.TwStore || { get: function (k) { return localStorage.getItem(k); }, set: function (k, v) { localStorage.setItem(k, v); }, remove: function (k) { localStorage.removeItem(k); } };

    var MIN_COLS = 5;
    var HIDE = 'tw-col-hidden';
    var EXCLUDE = '.modal, .dropdown-menu, .offcanvas, [contenteditable="true"], .toastui-editor-defaultUI, .ProseMirror';
    var state = new Map();          // table → { leaves, labels, hidden:Set, key, touched }
    var menu = null, menuTable = null;

    // 머리글 격자: 열마다 맨 아래 칸(leaf)을 구한다. 맨 아래가 여러 열에 걸친 칸이면 null(대상 아님)
    function grid(rows) {
        var g = [];
        for (var r = 0; r < rows.length; r++) {
            g[r] = g[r] || [];
            var c = 0;
            for (var k = 0; k < rows[r].cells.length; k++) {
                var cell = rows[r].cells[k];
                while (g[r][c]) c++;
                var span = +(cell.getAttribute('data-tw-span') || cell.colSpan) || 1;
                for (var rr = 0; rr < (cell.rowSpan || 1); rr++) {
                    g[r + rr] = g[r + rr] || [];
                    for (var cc = 0; cc < span; cc++) g[r + rr][c + cc] = { cell: cell, start: c, span: span };
                }
                c += span;
            }
        }
        return g;
    }

    function leafInfo(table) {
        var rows = table.tHead ? table.tHead.rows : [];
        if (!rows.length) return null;
        var g = grid(rows), last = g[rows.length - 1] || [], leaves = [], labels = [], seen = {};
        for (var c = 0; c < last.length; c++) {
            var e = last[c];
            if (!e || e.span !== 1) return null;
            leaves.push(e.cell);
            var own = e.cell.getAttribute('data-label');   // 서비스가 정한 열 이름이 있으면 그대로
            var text = own || (e.cell.textContent || '').replace(/\s+/g, ' ').trim() || e.cell.getAttribute('title') || e.cell.getAttribute('aria-label') ||
                (e.cell.querySelector('input[type="checkbox"]') ? '선택' : '열 ' + (c + 1));
            // 묶음 머리글 아래 칸은 "묶음 › 칸"
            for (var r = rows.length - 2; r >= 0 && !own; r--) {
                var up = g[r] && g[r][c];
                if (up && up.span > 1) { text = (up.cell.textContent || '').replace(/\s+/g, ' ').trim() + ' › ' + text; break; }
            }
            seen[text] = (seen[text] || 0) + 1;
            labels.push(seen[text] > 1 ? text + ' #' + seen[text] : text);
        }
        return { leaves: leaves, labels: labels };
    }

    function eligible(table) {
        if (!table.classList || !table.classList.contains('table') || !table.tHead) return false;
        if (table.getAttribute('data-tw-columns') === 'off' && !table.hasAttribute('data-tw-shrink')) return false;      // 줄이는 순서를 적은 표는 폭만 맞춤(열 메뉴는 없음)
        if (table.closest(EXCLUDE) || (table.parentElement && table.parentElement.closest('td, th'))) return false;
        if (document.querySelector('.column-context-menu')) return false;
        return true;
    }

    function storeKey(table) {
        var id = table.id;
        if (!id) {
            var all = Array.prototype.filter.call(document.querySelectorAll('table.table'), function (t) { return !t.id; });
            id = 't' + all.indexOf(table);
        }
        return 'tw-cols:' + location.pathname + ':' + id;
    }

    function load(key) {
        try { var v = JSON.parse(store.get(key) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
    }
    function save(st) {
        try {
            var names = st.labels.filter(function (l, i) { return st.hidden.has(i); });
            if (names.length) store.set(st.key, JSON.stringify(names)); else if (store.get(st.key) !== null) store.remove(st.key);
        } catch (e) { }
    }

    function attach(table) {
        if (state.has(table) || !eligible(table)) return;
        var info = leafInfo(table);
        // 열이 5개보다 적어도 표에 data-tw-columns="on" 을 미리 붙이면 켠다(2026-12-17 registry 계정 현황 4열)
        if (!info || (info.leaves.length < MIN_COLS && table.getAttribute('data-tw-columns') !== 'on' && !table.hasAttribute('data-tw-shrink'))) return;
        var st = { leaves: info.leaves, labels: info.labels, hidden: new Set(), key: storeKey(table), touched: false };
        load(st.key).forEach(function (name) {
            var i = st.labels.indexOf(name);
            if (i >= 0) st.hidden.add(i);
        });
        if (st.hidden.size >= st.labels.length) st.hidden.clear();
        st.boxW0 = table.parentElement ? table.parentElement.clientWidth : 0;   // 처음 표 묶음 폭(창을 좁혔는지 판단용)
        state.set(table, st);
        if (table.getAttribute('data-tw-columns') !== 'off') table.setAttribute('data-tw-columns', 'on');
        if (st.hidden.size || overflows(table) || table.hasAttribute('data-tw-shrink')) apply(table);
        if (boxRo && table.hasAttribute('data-tw-shrink') && table.parentElement) boxRo.observe(table.parentElement);
    }

    // 줄이는 순서를 적은 표(data-tw-shrink) — 표 묶음 폭이 바뀌면(창·끌기 막대·접힌 탭이 열림) 다시 맞춤
    var boxTimer = 0;
    var boxRo = window.ResizeObserver ? new ResizeObserver(function () {
        clearTimeout(boxTimer);
        boxTimer = setTimeout(function () { state.forEach(function (st, t) { if (t.hasAttribute('data-tw-shrink')) shrink(st, t); }); }, 120);
    }) : null;
    // 처음 데이터가 그려질 때·보이는 열이 바뀔 때·폭이 바뀔 때만 맞춤(페이지를 넘길 때마다 열 폭이 흔들리지 않게)
    function shrink(st, t, refit) {
        var box = t.parentElement, W = box ? box.clientWidth : 0;
        if (!W || !global.TwTable) return;
        var loading = !!(t.tBodies[0] && t.tBodies[0].querySelector('.tw-sk'));      // 불러오는 중의 회색 줄은 데이터가 아님
        var data = hasData(t) && !loading;
        var sig = data + '|' + st.leaves.map(function (th) { return getComputedStyle(th).display === 'none' ? 0 : 1; }).join('') + st.labels.join('|');      // 같은 표에 다른 열을 그리는 화면은 머리글이 바뀌면 다시
        var same = st.sSig === sig && (Math.abs(st.sW - W) <= 1 || (Math.abs(st.sW0 - W) <= 1 && Date.now() - st.sAt < 600));      // 세로 스크롤바가 생겼다 사라지며 번갈아 바뀌는 폭은 무시
        // 행을 먼저 그리고 칸을 나중에 채우는 표 — 데이터가 처음 나온 뒤 2초 안에 바뀌면 다 채워진 다음 한 번 더 맞춤
        if (same && data && !refit && Date.now() - st.sData < 2000) { clearTimeout(st.sLate); st.sLate = setTimeout(function () { if (t.isConnected) shrink(st, t, true); }, 250); }
        if (data && st.sSig !== sig) st.sData = Date.now();
        if (same && !refit && (t.hasAttribute('data-tw-fit') || !(overflows(t) || global.TwTable.clipped(t)))) return;
        st.sSig = sig; st.sW0 = st.sW; st.sW = W; st.sAt = Date.now();
        global.TwTable.fitColumns(t, st.leaves);
    }


    // 숨김 적용: 한 열짜리 칸은 class 로 가리고, 여러 열에 걸친 칸은 colspan 을 보이는 열 수로 줄인다
    function apply(table, refit) {
        var st = state.get(table);
        if (!st) return;
        // 표가 표 묶음보다 넓으면(가로 스크롤) 폭을 맞춘다. 데이터가 없을 때(빈 표·불러오는 중) 맞췄으면
        // 머리글 기준이므로(headFit) 데이터가 처음 그려질 때 한 번 더 맞춘다
        var byOrder = table.hasAttribute('data-tw-shrink');
        if (byOrder && !st.hidden.size && !st.dirty) { shrink(st, table, refit); return; }
        var over = !st.fitted && (overflows(table) || (st.headFit && hasData(table)));
        if (!st.hidden.size && !st.dirty && !refit && !over) return;   // 숨긴 적 없고 넘치지 않는 표는 건드리지 않음
        st.dirty = st.hidden.size > 0;
        var g = grid(table.rows);
        var done = new Set();
        g.forEach(function (row) {
            (row || []).forEach(function (e) {
                if (!e || done.has(e.cell)) return;
                done.add(e.cell);
                var shown = 0;
                for (var c = e.start; c < e.start + e.span; c++) if (!st.hidden.has(c)) shown++;
                if (e.span > 1) {
                    if (!e.cell.hasAttribute('data-tw-span')) e.cell.setAttribute('data-tw-span', e.span);
                    e.cell.colSpan = Math.max(shown, 1);
                }
                e.cell.classList.toggle(HIDE, shown === 0);
            });
        });
        var cg = table.querySelector(':scope > colgroup');
        if (cg && !cg.hasAttribute('data-tw-fit') && cg.children.length === st.leaves.length) {
            Array.prototype.forEach.call(cg.children, function (col, i) { col.classList.toggle(HIDE, st.hidden.has(i)); });
        }
        // 폭 맞춤: 열을 바꿨을 때(refit), 또는 숨긴 열이 있는 표에 데이터가 처음 그려졌을 때 한 번
        // 그 뒤 페이지 넘김·정렬·다시 그리기는 폭을 그대로 둔다(넘길 때마다 열 폭이 흔들리지 않게)
        if (!global.TwTable) return;
        if (byOrder) { shrink(st, table, refit); return; }
        // 표가 스스로 열 폭을 맞추는 경우(data-tw-fit-self): 공통 폭 맞춤은 하지 않고, 사용자가 열을 숨기거나 보였을 때 tw-columns-change 이벤트만 알린다
        if (table.hasAttribute('data-tw-fit-self')) { if (refit) table.dispatchEvent(new CustomEvent('tw-columns-change')); return; }
        if (refit || over || (st.hidden.size && !st.fitted && hasData(table))) {
            // 사용자가 열을 바꾼 게 아니라 넘쳐서 맞추는 경우만 '억지로 줄이지 않기'(20% 넘게 줄여야 하면 가로 스크롤 유지)
            var auto = over && !refit && !st.hidden.size && !st.touched;
            st.boxW = table.parentElement ? table.parentElement.clientWidth : 0;   // 창 크기 변경 때 다시 맞출지 판단용
            if (!global.TwTable.fitColumns(table, st.leaves, auto ? { minCap: 110 } : null)) {
                if (table.hasAttribute('data-tw-wide')) {
                    // 줄일 수 없는 표 — 카드(overflow: clip) 등에 오른쪽 열이 잘려 안 보이지 않게 표 묶음에 가로 스크롤
                    var box = table.parentElement;
                    // (.overflow-visible 처럼 !important 클래스가 붙은 표 묶음도 있어 important 로 건다)
                    if (box && getComputedStyle(box).overflowX === 'visible') box.style.setProperty('overflow-x', 'auto', 'important');
                    if (hasData(table)) st.fitted = true;   // 다시 시도하지 않음
                }
            } else {
                if (hasData(table)) { st.fitted = true; st.headFit = false; } else st.headFit = true;
            }
        }
    }

    function overflows(table) {
        var box = table.parentElement;
        return !!box && box.clientWidth > 0 && table.offsetWidth > box.clientWidth + 1;
    }

    function hasData(table) {
        var b = table.tBodies[0];
        return !!b && Array.prototype.some.call(b.rows, function (r) { return !r.classList.contains('tw-state-row') && r.cells.length > 1; });
    }

    function closeMenu() {
        if (menu) menu.hidden = true;
        menuTable = null;
    }

    function openMenu(table, x, y) {
        var st = state.get(table);
        if (!menu) {
            menu = document.createElement('div');
            menu.className = 'tw-colmenu';
            menu.setAttribute('role', 'menu');
            menu.hidden = true;
            document.body.appendChild(menu);
            menu.addEventListener('change', function (e) {
                var cb = e.target;
                if (!menuTable || cb.type !== 'checkbox') return;
                var s = state.get(menuTable), i = +cb.value;
                if (cb.checked) s.hidden.delete(i); else s.hidden.add(i);
                s.touched = true; s.dirty = true;
                save(s); apply(menuTable, true); render();
            });
            menu.addEventListener('click', function (e) {
                if (!e.target.closest('.tw-colmenu-all') || !menuTable) return;
                var s = state.get(menuTable);
                s.hidden.clear(); s.touched = true; s.dirty = true;
                save(s); apply(menuTable, true); render();
            });
        }
        menuTable = table;
        render();
        menu.hidden = false;
        var w = menu.offsetWidth, h = menu.offsetHeight;
        menu.style.left = Math.max(8, Math.min(x, window.innerWidth - w - 8)) + 'px';
        menu.style.top = Math.max(8, Math.min(y, window.innerHeight - h - 8)) + 'px';
        var first = menu.querySelector('input:not([disabled])');
        if (first) first.focus({ preventScroll: true });

        // 머리글 한 칸에 보기별 이름을 함께 두고 CSS 로 하나만 보이는 표(server 장비 관리) — 지금 보이는 이름만.
        //   저장은 원래 이름(labels)으로 하므로 숨김 설정은 그대로다
        function shownText(el) {
            return Array.prototype.map.call(el.childNodes, function (n) {
                if (n.nodeType === 3) return n.nodeValue;
                return n.nodeType === 1 && getComputedStyle(n).display !== 'none' ? shownText(n) : '';
            }).join('');
        }
        function menuName(th, label) {
            if (label !== (th.textContent || '').replace(/\s+/g, ' ').trim()) return label;   // data-label·묶음 머리글 등은 정한 이름 그대로
            return shownText(th).replace(/\s+/g, ' ').trim() || label;
        }
        // 서비스 CSS 가 숨긴 열(지금 보기에 없는 열)인지 — 이 메뉴로 숨긴 것(HIDE)은 제외하고 판정
        function offByService(th) {
            var had = th.classList.contains(HIDE);
            if (had) th.classList.remove(HIDE);
            var off = getComputedStyle(th).display === 'none';
            if (had) th.classList.add(HIDE);
            return off;
        }
        function render() {
            var s = state.get(menuTable);
            var off = s.leaves.map(offByService);
            var shownCount = s.labels.filter(function (l, i) { return !off[i] && !s.hidden.has(i); }).length;
            var esc = global.TwFmt ? global.TwFmt.esc : function (v) { return String(v); };
            var html = '<div class="tw-colmenu-head"><span>열 표시</span>' +
                '<button type="button" class="tw-colmenu-all"' + (s.hidden.size ? '' : ' disabled') + '>모두 표시</button></div><div class="tw-colmenu-list">';
            s.labels.forEach(function (label, i) {
                if (off[i]) return;
                var on = !s.hidden.has(i);
                html += '<label class="tw-colmenu-item"><input type="checkbox" value="' + i + '"' + (on ? ' checked' : '') +
                    (on && shownCount === 1 ? ' disabled title="마지막 한 열은 숨길 수 없습니다"' : '') + '><span>' + esc(menuName(s.leaves[i], label)) + '</span></label>';
            });
            menu.innerHTML = html + '</div>';
        }
        openMenu.render = render;
    }
    function render() { if (openMenu.render) openMenu.render(); }

    function scan(root) {
        var list = root.tagName === 'TABLE' ? [root] : root.querySelectorAll ? root.querySelectorAll('table.table') : [];
        Array.prototype.forEach.call(list, attach);
    }

    document.addEventListener('contextmenu', function (e) {
        var th = e.target.closest && e.target.closest('thead');
        var table = th && th.parentElement;
        if (!table || !state.has(table) || table.getAttribute('data-tw-columns') === 'off') return;
        if (e.target.closest('input, textarea, select, a[href]')) return;   // 머리글 안 입력칸·링크는 브라우저 메뉴 그대로
        e.preventDefault();
        var cell = e.target.closest('th, td');
        var r = (cell || th).getBoundingClientRect();
        openMenu(table, cell ? r.left : e.clientX, cell ? r.bottom + 2 : e.clientY);
    });
    document.addEventListener('mousedown', function (e) { if (menu && !menu.hidden && !menu.contains(e.target)) closeMenu(); }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu && !menu.hidden) closeMenu(); });
    window.addEventListener('resize', closeMenu);
    // 창 크기가 바뀌면 열 폭을 다시 맞춘다(2026-12-25)
    //   - 공통이 이미 맞춘 표(data-tw-fit)는 table-layout: fixed + 폭 100% 라 넘치지 않으므로 '넘칠 때만' 으로는 다시 맞출 수 없음
    //     → 표 묶음 폭이 바뀌면 그 폭 기준으로 내용 폭을 다시 재서 나눈다(줄이면 짧은 열은 그대로·긴 열만 깎고, 넓히면 잘렸던 열이 다시 펴짐)
    //   - 줄이지 못해 가로 스크롤로 둔 표(data-tw-wide)도 창을 넓히면 다시 시도
    //   - 아직 맞춘 적 없는 표는 예전처럼 넘칠 때만 맞춘다
    var resizeTimer = 0;
    window.addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () {
            state.forEach(function (st, t) {
                if (t.hasAttribute('data-tw-fit-self') || t.hasAttribute('data-tw-shrink')) return;
                var box = t.parentElement, w = box ? box.clientWidth : 0;
                if (!w) return;
                if (t.hasAttribute('data-tw-fit') || t.hasAttribute('data-tw-wide')) {
                    if (st.boxW && Math.abs(st.boxW - w) <= 1) return;
                    refitResize(st, t, w);
                } else if (overflows(t)) {
                    // 넘쳐서 맞추는 것이므로 '억지로 줄이지 않기' 한도를 그대로 적용(apply 를 refit 없이)
                    st.fitted = false; apply(t);
                } else if (squeezed(st, t, w)) {
                    // 서비스 CSS 가 열 폭을 % 로 고정한 표(table-layout: fixed)는 넘치지 않고 열이 함께 눌려 글자가 잘린다
                    //   → 처음보다 좁혀 잘린 칸이 생기면 공통 맞춤으로 넘긴다(그 뒤로는 위 data-tw-fit 경로로 창 크기마다 다시 맞춤)
                    refitResize(st, t, w);
                }
            });
        }, 200);
    });
    function squeezed(st, t, w) {
        if (!st.boxW0 || w >= st.boxW0 - 1 || getComputedStyle(t).tableLayout !== 'fixed') return false;
        var b = t.tBodies[0];
        if (!b) return false;
        for (var r = 0; r < b.rows.length && r < 30; r++) {
            var cells = b.rows[r].cells;
            for (var c = 0; c < cells.length; c++) if (cells[c].offsetWidth && cells[c].scrollWidth > cells[c].clientWidth + 1) return true;
        }
        return false;
    }
    function refitResize(st, t, w) {
        if (!global.TwTable) return;
        // 사용자가 열을 숨기거나 바꾼 표는 그때처럼 한도 없이, 넘쳐서 맞춘 표는 '억지로 줄이지 않기' 한도(110px) 그대로
        var auto = !st.hidden.size && !st.touched;
        if (!global.TwTable.fitColumns(t, st.leaves, auto ? { minCap: 110 } : null) && t.hasAttribute('data-tw-wide')) {
            var box = t.parentElement;
            if (box && getComputedStyle(box).overflowX === 'visible') box.style.setProperty('overflow-x', 'auto', 'important');
            // 처음 모양으로 되돌렸는데 그 모양이 서비스 CSS 의 table-layout: fixed + 폭 100% 라 넘치지 않으면
            // 열이 글자보다 좁게 눌린다 → 한도 없이 맞춰 긴 열 최소 72px·표를 넓혀 가로 스크롤(2026-12-25 pkg 빌드 이력 등)
            if (!overflows(t) && getComputedStyle(t).tableLayout === 'fixed') global.TwTable.fitColumns(t, st.leaves, null);
        }
        st.boxW = w;
    }
    window.addEventListener('scroll', function (e) { if (menu && !menu.hidden && !menu.contains(e.target)) closeMenu(); }, true);
    // 접힌 탭·접이식 안 표는 폭을 못 재므로 보일 때 다시 맞춘다
    ['shown.bs.tab', 'shown.bs.collapse'].forEach(function (ev) {
        document.addEventListener(ev, function () { state.forEach(function (st, t) { if (st.fitted) return; if (st.hidden.size || st.touched) apply(t, true); else if (overflows(t)) apply(t); }); });
    });

    // 표가 새로 그려지거나 행이 바뀌면(조회·정렬) 붙이기·숨김을 다시 한다
    var mo = new MutationObserver(function (list) {
        var dirty = new Set(), roots = [];
        list.forEach(function (m) {
            var added = Array.prototype.some.call(m.addedNodes, function (n) { return n.nodeType === 1 && n.tagName !== 'COLGROUP' && n.tagName !== 'COL'; });
            if (!added && !m.removedNodes.length) return;
            var t = m.target.closest ? m.target.closest('table') : null;
            if (t && state.has(t)) {
                if (m.target === t || m.target.closest('thead')) { var st = state.get(t), info = leafInfo(t); if (info) { st.leaves = info.leaves; st.labels = info.labels; } }
                dirty.add(t);
            } else if (t) roots.push(t);
            Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1) roots.push(n); });
        });
        state.forEach(function (st, t) { if (!t.isConnected) state.delete(t); });
        roots.forEach(scan);
        dirty.forEach(function (t) { noteBoxW(state.get(t), t); apply(t); });   // forEach(apply) 는 둘째 인자가 refit 으로 들어가므로 감싼다
        // 행을 먼저 그리고 칸 내용을 나중에 채우는 표(조회 뒤 상태를 따로 받아 채움 등): 폭을 잰 뒤 짧은 열(72px 미만)에서 글자가 잘리면 한 번 더 맞춘다(최대 3번)
        dirty.forEach(function (t) {
            var st = state.get(t);
            if (!st || !st.fitted || t.hasAttribute('data-tw-shrink') || st.hidden.size || st.touched || !t.hasAttribute('data-tw-fit') || (st.refix || 0) >= 3 || !narrowClipped(t)) return;
            st.refix = (st.refix || 0) + 1;
            st.fitted = false; st.headFit = true;
            apply(t);
        });
    });
    // 처음 표 묶음 폭 — 표가 붙는 순간은 화면 배치 전이라 좁게 잡힐 수 있어 데이터가 그려질 때·페이지 로드 뒤에 큰 값으로 고침
    //   (창을 이보다 좁혀야 서비스 CSS 고정 배치 표를 공통 맞춤으로 넘김 — squeezed)
    function narrowClipped(t) {
        var b = t.tBodies[0];
        if (!b) return false;
        for (var r = 0; r < b.rows.length && r < 30; r++) {
            var cells = b.rows[r].cells;
            for (var c = 0; c < cells.length; c++) {
                var w = cells[c].offsetWidth;
                if (w && w < 72 && cells[c].colSpan === 1 && cells[c].scrollWidth > cells[c].clientWidth + 1) return true;
            }
        }
        return false;
    }
    function noteBoxW(st, t) {
        var w = st && t.parentElement ? t.parentElement.clientWidth : 0;
        if (w > (st && st.boxW0 || 0)) st.boxW0 = w;
    }
    window.addEventListener('load', function () { state.forEach(function (st, t) { noteBoxW(st, t); }); });

    function start() {
        scan(document);
        mo.observe(document.body, { childList: true, subtree: true });
        // 웹 글꼴(Pretendard 등)이 늦게 오면 먼저 잰 폭이 좁아 글자가 잘린다 → 글꼴이 다 온 뒤 맞춘 표를 한 번 더
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(function () {
                state.forEach(function (st, t) { if (t.hasAttribute('data-tw-fit') || t.hasAttribute('data-tw-shrink')) apply(t, true); });
            });
        }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

    global.TwColumns = { info: leafInfo, refresh: function (table) { if (table) apply(table, true); else state.forEach(function (s, t) { apply(t, true); }); } };
})(window);

/* 검색형 드롭다운 (2026-12-08 공통화 — pkg·release·reservation·telcocipher·wreport·jhelper 복사본 통합)
 *
 *   setupSearchableDropdown(input, dropdown, () => [{value, label}, ...], { onSelect: (value, text) => ... })
 *     input    : 텍스트 입력칸, dropdown : 바로 뒤 <div class="searchable-dropdown"></div>
 *     항목     : 문자열 또는 {value, label, sub, text, badge, badgeClass}
 *                sub 를 주면 2줄(2행 회색·작게), text 를 주면 고른 뒤 입력칸에 그 값만 표시, badge 는 라벨 뒤 작은 표시
 *     opts.keepFilterOnExact — 입력값이 항목과 같아도 전체 목록으로 되돌리지 않음(IP 처럼 끝까지 직접 치는 칸)
 *     opts.minWidth  — 메뉴 최소 폭(px). opts.maxHeight — 2줄 항목 메뉴 최대 높이(기본 520, 화면 아래 여백으로 자동 축소)
 *   ↑↓ Enter Esc, 한글 입력 중 Enter 는 글자 확정에 양보. 고르면 input 이벤트도 다시 보낸다(표 거르기 리스너 연동)
 *   window.TwDropdown.setup 은 같은 함수
 */
(function (global) {
    'use strict';
    if (global.TwDropdown) return;

    // 입력칸 아래에 펼치되, 아래 공간이 목록 높이보다 모자라고 위가 더 넓으면 위로 펼친다
    //   (화면 아래쪽 입력칸 — 예: 대상 고르기 오른쪽 칸 아래 실행 영역). 목록이 보이는 상태(show)에서 불러야 높이를 잰다.
    function positionDropdown(input, dropdown, minWidth, maxHeight) {
        var rect = input.getBoundingClientRect();
        // 칸 아래에 TwField 오류 문구가 있으면 목록을 문구 아래에서 연다(포커스로 열린 목록이 문구를 덮지 않게, 2026-12-20)
        var bottom = rect.bottom;
        (input.getAttribute('aria-describedby') || '').split(/\s+/).forEach(function (id) {
            var fb = id && document.getElementById(id);
            if (!fb || !fb.classList.contains('tw-fe')) return;
            var r = fb.getBoundingClientRect();
            if (r.height && r.top >= rect.bottom - 1) bottom = Math.max(bottom, r.bottom + 2);
        });
        rect = { top: rect.top, left: rect.left, width: rect.width, bottom: bottom };
        var below = global.innerHeight - rect.bottom - 12, above = rect.top - 12;
        if (dropdown.classList.contains('sd-two-line')) {
            dropdown.style.maxHeight = Math.max(240, Math.min(maxHeight || 520, Math.max(below, above))) + 'px';
        } else {
            dropdown.style.maxHeight = '';
        }
        var want = Math.min(dropdown.scrollHeight, parseFloat(global.getComputedStyle(dropdown).maxHeight) || 240);
        var up = below < want && above > below;
        if (up) {
            var h = Math.min(want, above);
            dropdown.style.maxHeight = h + 'px';
            dropdown.style.top = (rect.top - h - 2) + 'px';
        } else {
            if (want > below && below > 0 && !dropdown.classList.contains('sd-two-line')) dropdown.style.maxHeight = Math.max(120, below) + 'px';
            dropdown.style.top = rect.bottom + 'px';
        }
        var width = Math.max(rect.width, minWidth || 0);
        dropdown.style.width = width + 'px';
        dropdown.style.left = (width > rect.width
            ? Math.max(8, Math.min(rect.left, global.innerWidth - width - 8))
            : rect.left) + 'px';
    }

    function setupSearchableDropdown(input, dropdown, getItems, opts) {
        if (!input || !dropdown) return;
        opts = opts || {};
        var highlightedIndex = -1;

        function itemsEls() { return dropdown.querySelectorAll('.searchable-dropdown-item[data-value]'); }
        function close() { dropdown.classList.remove('show'); highlightedIndex = -1; }
        function updateHighlight(idx) {
            var items = itemsEls();
            Array.prototype.forEach.call(items, function (el, i) { el.classList.toggle('highlighted', i === idx); });
            if (idx >= 0 && items[idx]) items[idx].scrollIntoView({ block: 'nearest' });
        }
        function selectItem(item) {
            if (item && item.dataset.value !== undefined) {
                var displayText = item.dataset.label !== undefined && item.dataset.label !== ''
                    ? item.dataset.label : item.dataset.value;
                input.value = displayText;
                if (opts.onSelect) opts.onSelect(item.dataset.value, displayText);
                input.dispatchEvent(new Event('input', { bubbles: true }));
            }
            close();
        }
        function render() {
            var all = (getItems() || []).map(function (x) { return typeof x === 'string' ? { value: x, label: x } : x; });
            var inputVal = (input.value || '').trim();
            function same(o) {
                return String(o.value) === inputVal || (o.text !== undefined ? String(o.text) : String(o.label)) === inputVal;
            }
            var isExact = !opts.keepFilterOnExact && inputVal && all.some(same);
            var f = (!inputVal || isExact) ? '' : inputVal.toLowerCase();
            var filtered = f ? all.filter(function (o) {
                return global.TwMatch(o.value + ' ' + (o.label || '') + ' ' + (o.sub || ''), f);
            }) : all;
            dropdown.innerHTML = '';
            dropdown.classList.toggle('sd-two-line', filtered.some(function (o) { return !!o.sub; }));
            // 이미 고른 값이 있으면 전체 목록에서 그 항목을 강조(맨 첫 항목을 강조하면 Enter 가 다른 값을 고른다)
            var cur = isExact ? filtered.findIndex(same) : -1;
            highlightedIndex = cur >= 0 ? cur : (filtered.length > 0 ? 0 : -1);
            if (filtered.length === 0) {
                if (all.length === 0) { dropdown.classList.remove('show'); return; }
                var empty = document.createElement('div');
                empty.className = 'searchable-dropdown-item text-muted';
                empty.textContent = '검색 결과 없음';
                dropdown.appendChild(empty);
            } else {
                filtered.forEach(function (o, idx) {
                    var item = document.createElement('div');
                    item.className = 'searchable-dropdown-item' + (idx === highlightedIndex ? ' highlighted' : '');
                    var lbl = (o.label !== undefined && o.label !== null && o.label !== '') ? o.label : o.value;
                    if (o.sub) {
                        var main = document.createElement('div'); main.className = 'sd-main'; main.textContent = lbl;
                        var sub = document.createElement('div'); sub.className = 'sd-sub'; sub.textContent = o.sub;
                        item.appendChild(main); item.appendChild(sub);
                        item.title = lbl + '\n' + o.sub;
                    } else {
                        item.textContent = lbl;
                        item.title = lbl;
                    }
                    if (o.badge) {
                        var b = document.createElement('span');
                        b.className = 'sd-badge' + (o.badgeClass ? ' ' + o.badgeClass : '');
                        b.textContent = o.badge;
                        item.appendChild(b);
                    }
                    item.dataset.value = o.value;
                    var display = (o.text !== undefined) ? o.text : o.label;
                    if (display !== undefined && display !== null && String(display) !== String(o.value)) item.dataset.label = display;
                    item.addEventListener('mousedown', function (e) { e.preventDefault(); selectItem(item); });
                    dropdown.appendChild(item);
                });
            }
            dropdown.classList.add('show');
            positionDropdown(input, dropdown, opts.minWidth, opts.maxHeight);
            if (highlightedIndex > 0) updateHighlight(highlightedIndex);   // 고른 항목이 보이게 스크롤
        }

        // 이미 고른 값(목록 항목과 같음)이 들어 있으면 커서만 들어오고 목록은 펼치지 않는다 — 선택된 상태 그대로.
        // 바꾸려면 누르거나(click)·↓·글자 입력으로 연다
        input.addEventListener('focus', function () {
            var v = (input.value || '').trim();
            var picked = v && (getItems() || []).some(function (x) {
                var o = typeof x === 'string' ? { value: x, label: x } : x;
                return String(o.value) === v || (o.text !== undefined ? String(o.text) : String(o.label)) === v;
            });
            if (!picked) render();
        });
        input.addEventListener('click', render);
        input.addEventListener('input', render);
        input.addEventListener('keydown', function (e) {
            if (!dropdown.classList.contains('show')) {
                if (e.key === 'ArrowDown') { e.preventDefault(); render(); }
                return;
            }
            var items = itemsEls();
            if (e.key === 'Escape') { e.preventDefault(); close(); return; }
            if (items.length === 0) return;
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                highlightedIndex = (highlightedIndex + 1) % items.length;
                updateHighlight(highlightedIndex);
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                highlightedIndex = highlightedIndex <= 0 ? items.length - 1 : highlightedIndex - 1;
                updateHighlight(highlightedIndex);
            } else if (e.key === 'Enter') {
                if (e.isComposing || e.keyCode === 229) return;
                e.preventDefault();
                e.stopPropagation();
                if (highlightedIndex >= 0 && items[highlightedIndex]) selectItem(items[highlightedIndex]);
            }
        });
        input.addEventListener('blur', function () { setTimeout(close, 150); });
        global.addEventListener('scroll', function () {
            if (dropdown.classList.contains('show')) positionDropdown(input, dropdown, opts.minWidth, opts.maxHeight);
        }, true);
        global.addEventListener('resize', function () {
            if (dropdown.classList.contains('show')) positionDropdown(input, dropdown, opts.minWidth, opts.maxHeight);
        });
    }

    global.TwDropdown = { setup: setupSearchableDropdown };

    /* <select> 의 펼침 목록을 공통 모양으로(2026-12-24, 필터·등록 폼·모달·표 안 모두 자동 적용. 서비스 코드 불필요)
     *   select 자체는 그대로 두고 브라우저 기본 목록 대신 .searchable-dropdown 을 연다 → 값·change 이벤트·TwFilterStore·초기화 코드가 그대로 동작
     *   기본 목록을 쓸 칸은 data-tw-select="off". 페이징의 행 수(.tw-pager)와 Select2 가 덮은 칸은 제외
     *   선택지가 5개를 넘으면('전체'·값이 빈 안내 항목 제외, TwCheckMenu 와 같은 기준) 맨 위에 검색 칸
     *   휴대폰·태블릿(손가락 터치)은 OS 의 고르기 화면이 더 편해서 그대로 둔다 */
    var SEARCH_OVER = 5;
    var touch = global.matchMedia && global.matchMedia('(hover: none) and (pointer: coarse)').matches;
    var sel = null, menu = null, box = null, at = -1;

    function usable(t) {
        if (touch || !t || t.nodeName !== 'SELECT' || t.disabled || t.multiple || t.size > 1) return false;
        return t.getAttribute('data-tw-select') !== 'off' && !t.classList.contains('select2-hidden-accessible') && !t.closest('.tw-pager');
    }
    function choices() { return menu.querySelectorAll('.searchable-dropdown-item[data-i]'); }
    function point(i) {
        var els = choices();
        at = i;
        Array.prototype.forEach.call(els, function (el, n) {
            el.classList.toggle('highlighted', n === i);
            el.setAttribute('aria-selected', n === i ? 'true' : 'false');
        });
        var who = box || sel;
        if (els[i]) { els[i].scrollIntoView({ block: 'nearest' }); who.setAttribute('aria-activedescendant', els[i].id); }
        else who.removeAttribute('aria-activedescendant');
    }
    function place() {
        if (!sel) return;
        if (!sel.isConnected || !sel.getClientRects().length) { hide(); return; }
        menu.style.width = 'max-content';
        positionDropdown(sel, menu, Math.min(420, menu.offsetWidth + 2));
    }
    function hide(back) {
        if (!sel) return;
        var s = sel, had = menu.contains(document.activeElement);
        sel = null;
        s.removeAttribute('aria-activedescendant');
        menu.remove(); menu = box = null; at = -1;
        if (back || had) s.focus({ preventScroll: true });
    }
    function list(q) {
        Array.prototype.slice.call(menu.children).forEach(function (el) { if (!el.classList.contains('sd-search')) el.remove(); });
        var n = 0, cur = -1, group = null;
        Array.prototype.forEach.call(sel.options, function (o, i) {
            if (o.hidden || o.style.display === 'none') return;
            if (q && !global.TwMatch(o.text, q)) return;
            var g = o.parentNode.nodeName === 'OPTGROUP' ? o.parentNode : null, off = o.disabled || (g && g.disabled);
            if (g && g !== group) { var h = document.createElement('div'); h.className = 'sd-group'; h.textContent = g.label; menu.appendChild(h); }
            group = g;
            var el = document.createElement('div');
            el.className = ('searchable-dropdown-item ' + o.className + (off ? ' text-muted' : '')).trim();
            el.textContent = o.text || '\u00a0';
            el.title = o.text;
            el.setAttribute('role', 'option');
            if (!off) {
                el.dataset.i = i; el.id = 'tw-sel-' + i;
                if (i === sel.selectedIndex) { cur = n; el.classList.add('sd-now'); }
                n++;
            }
            menu.appendChild(el);
        });
        if (!n && q) { var none = document.createElement('div'); none.className = 'searchable-dropdown-item text-muted'; none.textContent = '검색 결과 없음'; menu.appendChild(none); }
        point(q ? (n ? 0 : -1) : Math.max(cur, n ? 0 : -1));
    }
    function pick(el) {
        if (!el) return;
        var s = sel, i = Number(el.dataset.i), changed = s.selectedIndex !== i;
        hide(true);
        if (!changed) return;
        s.selectedIndex = i;
        s.dispatchEvent(new Event('input', { bubbles: true }));
        s.dispatchEvent(new Event('change', { bubbles: true }));
    }
    function show(t) {
        hide();
        sel = t;
        menu = document.createElement('div');
        menu.className = 'searchable-dropdown sd-select show';
        menu.setAttribute('role', 'listbox');
        if (Array.prototype.filter.call(t.options, function (o) { return !o.hidden && o.value !== '' && o.text.trim() !== '전체'; }).length > SEARCH_OVER) {
            var w = document.createElement('div');
            w.className = 'sd-search';
            box = document.createElement('input');
            box.type = 'text'; box.className = 'form-control form-control-sm'; box.placeholder = '검색'; box.autocomplete = 'off'; box.spellcheck = false;
            box.setAttribute('aria-label', '목록 검색');
            w.appendChild(box); menu.appendChild(w);
            // 화면의 필터 저장·거르기 리스너가 이 칸을 자기 입력으로 보지 않게 막는다
            ['input', 'change'].forEach(function (e) { w.addEventListener(e, function (ev) { ev.stopPropagation(); }); });
            box.addEventListener('input', function () { list(box.value.trim().toLowerCase()); place(); });
            box.addEventListener('keydown', keys);
        }
        // 화면의 '바깥을 누르면 닫기·편집 취소' 처리가 목록을 바깥으로 보지 않게 한다
        menu.addEventListener('click', function (e) { e.stopPropagation(); });
        menu.addEventListener('mousedown', function (e) {
            e.stopPropagation();
            if (e.target === box) return;
            e.preventDefault();
            if (e.button === 0) pick(e.target.closest('.searchable-dropdown-item[data-i]'));
        });
        (t.closest('.modal, .offcanvas') || document.body).appendChild(menu);      // 모달은 포커스를 안에 가두므로 모달 안에 붙인다
        list('');
        place();
        point(at);
        (box || t).focus({ preventScroll: true });
    }
    function keys(e) {
        if (e.isComposing || e.keyCode === 229) return;
        var n = choices().length, k = e.key;
        if (k === 'Tab') { hide(true); return; }
        if (k === 'Escape') hide(true);
        else if (k === 'ArrowDown') { if (n) point((at + 1) % n); }
        else if (k === 'ArrowUp') { if (n) point(at <= 0 ? n - 1 : at - 1); }
        else if (k === 'Enter' || (k === ' ' && !box)) pick(choices()[at]);
        else return;
        e.preventDefault(); e.stopPropagation();
    }
    document.addEventListener('mousedown', function (e) {
        var t = e.target;
        if (sel && menu.contains(t)) return;
        var again = sel === t;
        hide();
        if (e.button !== 0 || !usable(t)) return;
        e.preventDefault();                      // 브라우저 기본 목록을 열지 않는다
        if (again) t.focus({ preventScroll: true }); else show(t);
    }, true);                                    // 표 안 편집 칸처럼 mousedown 을 막는 화면보다 먼저 받는다
    // 검색 칸으로 옮겨 갈 뿐인데 '칸을 벗어나면 저장·취소' 처리가 돌지 않게 select 의 blur 를 알리지 않는다
    ['blur', 'focusout'].forEach(function (n) {
        global.addEventListener(n, function (e) { if (sel && e.target === sel && e.relatedTarget && menu.contains(e.relatedTarget)) e.stopImmediatePropagation(); }, true);
    });
    document.addEventListener('keydown', function (e) {
        if (sel && e.target === sel) { keys(e); return; }
        if (e.ctrlKey || e.metaKey || ['ArrowDown', 'ArrowUp', ' ', 'F4'].indexOf(e.key) < 0 || !usable(e.target)) return;      // Enter 는 화면의 조회·저장에 쓰인다
        e.preventDefault(); show(e.target);
    }, true);
    document.addEventListener('focusin', function (e) { if (sel && e.target !== sel && !menu.contains(e.target)) hide(); });
    global.addEventListener('blur', function (e) { if (e.target === global) hide(); });
    global.addEventListener('scroll', function (e) { if (sel && !menu.contains(e.target)) place(); }, true);
    global.addEventListener('resize', place);
    if (!global.setupSearchableDropdown) global.setupSearchableDropdown = setupSearchableDropdown;
})(window);

/* 복사 칸 (2026-12-08) — <td data-tw-copy>값</td> 또는 <span data-tw-copy="복사할 값">표시</span>
 *   누르면 클립보드 복사 + 칸 옆 녹색 체크 1.2초 + TwToast.success('복사했습니다')(toast v1 을 부른 화면)
 *   글자를 드래그해 고르는 중이면 복사하지 않음. 칸 안 링크·버튼·입력칸을 누른 것은 무시
 *   JS 에서 직접: TwCopy(text[, el]) → Promise<boolean>
 */
(function (global) {
    'use strict';
    if (global.TwCopy) return;

    function fallbackCopy(text) {
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
        ta.remove();
        return ok;
    }

    function TwCopy(text, el) {
        text = text == null ? '' : String(text);
        var p = (global.navigator.clipboard && global.isSecureContext)
            ? global.navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallbackCopy(text); })
            : Promise.resolve(fallbackCopy(text));
        return p.then(function (ok) {
            if (ok) {
                if (el) {
                    el.classList.add('tw-copied');
                    clearTimeout(el._twCopyT);
                    el._twCopyT = setTimeout(function () { el.classList.remove('tw-copied'); }, 1200);
                }
                if (global.TwToast) global.TwToast.success('복사했습니다');
            } else if (global.TwToast) {
                global.TwToast.error('복사하지 못했습니다');
            }
            return ok;
        });
    }

    document.addEventListener('click', function (e) {
        var el = e.target.closest && e.target.closest('[data-tw-copy]');
        if (!el) return;
        var inner = e.target.closest('a, button, input, select, textarea, label');
        if (inner && inner !== el && el.contains(inner)) return;
        var sel = global.getSelection && global.getSelection();
        if (sel && String(sel).length > 0 && el.contains(sel.anchorNode)) return;
        var text = textOf(el);
        if (!text || text === '-') return;
        TwCopy(text, el);
    });
    function textOf(el) {
        var v = el.getAttribute('data-tw-copy');
        return (v !== null && v !== '') ? v : el.textContent.trim();
    }

    // 키보드 (2026-12-19 접근성) — 포커스한 복사 칸에서 Enter·Space = 복사(Tab 으로 가게 하는 tabindex 는 아래 '키보드 조작 보강')
    var NATIVE = 'a[href], button, input, select, textarea, summary';
    document.addEventListener('keydown', function (e) {
        if ((e.key !== 'Enter' && e.key !== ' ') || e.isComposing) return;
        var el = e.target;
        if (!el || !el.hasAttribute || !el.hasAttribute('data-tw-copy') || el.matches(NATIVE + ', th.sortable')) return;   // 정렬 머리글은 정렬이 우선
        e.preventDefault();
        var text = textOf(el);
        if (text && text !== '-') TwCopy(text, el);
    });

    global.TwCopy = TwCopy;
})(window);

/* 키보드 조작 보강 (2026-12-19 접근성) — 마우스로만 누를 수 있던 공통 요소를 서비스 수정 없이 키보드로
 *   th.sortable   : tabindex=0, Enter·Space = 그 머리글 click(서비스의 정렬 click 처리가 그대로 돈다),
 *                   sort-asc / sort-desc 클래스에 맞춰 aria-sort(ascending / descending, 둘 다 아니면 없음)
 *   [data-tw-copy]: tabindex=0(값이 '-'·빈 칸 제외), td·th 가 아니면 role=button. Enter·Space 복사는 복사 칸 절
 *   서비스가 tabindex 를 이미 준 요소는 건드리지 않는다. 나중에 JS 로 그린 표·칸도 MutationObserver 로 같이 처리
 */
(function (global) {
    'use strict';
    if (global.__twKbd || !global.MutationObserver) return;
    global.__twKbd = true;
    var NATIVE = 'a[href], button, input, select, textarea, summary';
    var SEL = 'th.sortable, [data-tw-copy]';

    function sortState(th) {
        var v = th.classList.contains('sort-asc') ? 'ascending' : th.classList.contains('sort-desc') ? 'descending' : null;
        if (v === null) { if (th.hasAttribute('aria-sort')) th.removeAttribute('aria-sort'); }
        else if (th.getAttribute('aria-sort') !== v) th.setAttribute('aria-sort', v);
    }
    function prep(el) {
        if (el.tagName === 'TH' && el.classList.contains('sortable')) {
            if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
            sortState(el);
            if (!el.hasAttribute('data-tw-copy')) return;
        }
        if (el.hasAttribute('tabindex') || el.matches(NATIVE)) return;
        var v = el.getAttribute('data-tw-copy');
        var text = (v !== null && v !== '') ? v : el.textContent.trim();
        if (!text || text === '-') return;
        el.setAttribute('tabindex', '0');
        if (!/^T[DH]$/.test(el.tagName) && !el.hasAttribute('role')) el.setAttribute('role', 'button');
    }
    function scan(root) {
        if (root.nodeType !== 1 && root.nodeType !== 9) return;
        if (root.nodeType === 1 && root.matches(SEL)) prep(root);
        Array.prototype.forEach.call(root.querySelectorAll(SEL), prep);
    }

    document.addEventListener('keydown', function (e) {
        if ((e.key !== 'Enter' && e.key !== ' ') || e.isComposing) return;
        var th = e.target;
        if (!th || th.tagName !== 'TH' || !th.classList.contains('sortable')) return;
        e.preventDefault();
        th.click();
    });

    function start() {
        scan(document);
        new MutationObserver(function (recs) {
            recs.forEach(function (r) {
                if (r.type === 'attributes') {
                    if (r.target.tagName === 'TH' && r.target.classList.contains('sortable')) prep(r.target);
                } else {
                    Array.prototype.forEach.call(r.addedNodes, function (n) {
                        if (n.nodeType === 1) { scan(n); var c = n.parentElement && n.parentElement.closest('[data-tw-copy]'); if (c) prep(c); }
                        else if (n.nodeType === 3 && r.target.closest) { var c2 = r.target.closest('[data-tw-copy]'); if (c2) prep(c2); }
                    });
                }
            });
        }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})(window);

/* 누르는 칸 (2027-01-02) — <td data-tw-cell="open|jump">: 칸 어디를 눌러도 칸 안의 첫 링크·버튼을 누른 것과 같게. 아이콘은 ui v1.css
 *   칸 자체가 누르는 요소(data-action 등)이고 안에 링크·버튼이 없으면 서비스의 처리가 그대로 돈다 */
(function (global) {
    'use strict';
    if (global.__twCell) return;
    global.__twCell = true;
    var HIT = 'a[href], button, [role="button"], input, select, textarea, label';
    document.addEventListener('click', function (e) {
        var td = e.target.closest && e.target.closest('td[data-tw-cell]');
        if (!td) return;
        var hit = e.target.closest(HIT);
        if (hit && td.contains(hit)) return;
        var sel = global.getSelection && global.getSelection();
        if (sel && String(sel).length > 0 && td.contains(sel.anchorNode)) return;   // 글자를 고르는 중
        var t = td.querySelector('a[href], button, [role="button"]');
        if (t) t.click();
    });
})(window);

/* 수집 새로고침 아이콘 (2026-12-08 — ccommit·bcommit·areport·pkg·qpkg 의 아이콘을 모양·동작 그대로 공통화)
 *   정지: 원형 화살표 / 갱신 중: 꽃잎 12장 / 완료: 녹색 체크 1.2초 → 체크가 돌며 사라지고 화살표가 돌며 등장
 *
 *   <span class="tw-refresh" title="갱신">${TwRefresh.html()}</span>
 *   await TwRefresh.run([el, ...], async () => { ... fetch ... })   ← 성공=체크 후 복귀, 예외=바로 화살표(예외는 그대로 던짐)
 *   직접 제어: TwRefresh.set(els, 'idle'|'busy'|'done'), await TwRefresh.back(els) (체크 → 화살표 전환)
 */
(function (global) {
    'use strict';
    if (global.TwRefresh) return;
    var DONE_MS = 1200, SWAP_MS = 210;

    function html() {
        return '<svg class="tw-refresh-static" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"'
            + ' stroke-linecap="round" stroke-linejoin="round" aria-label="갱신">'
            + '<path d="M17.66 7.84A8 8 0 1 1 12 4.5"/><path d="M9.6 2.1 12 4.5 9.6 6.9"/></svg>'
            + '<span class="tw-refresh-anim d-none" aria-label="갱신 중">' + new Array(13).join('<i></i>') + '</span>'
            + '<svg class="tw-refresh-done d-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"'
            + ' stroke-linecap="round" stroke-linejoin="round" aria-label="완료"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    }
    function list(els) { return !els ? [] : (els.length !== undefined && !els.nodeType ? Array.prototype.slice.call(els) : [els]); }
    function set(els, state) {
        list(els).forEach(function (el) {
            if (!el.querySelector('.tw-refresh-static')) el.innerHTML = html();
            el.classList.toggle('busy', state === 'busy' || state === 'done');   // 완료 체크가 보이는 동안도 다시 못 누름
            el.querySelector('.tw-refresh-static').classList.toggle('d-none', state !== 'idle');
            el.querySelector('.tw-refresh-anim').classList.toggle('d-none', state !== 'busy');
            el.querySelector('.tw-refresh-done').classList.toggle('d-none', state !== 'done');
        });
    }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function back(els) {
        els = list(els);
        els.forEach(function (el) { el.classList.add('leave'); });
        return wait(SWAP_MS).then(function () {
            els.forEach(function (el) { el.classList.remove('leave'); });
            set(els, 'idle');
            els.forEach(function (el) { el.classList.add('enter'); });
            return wait(SWAP_MS);
        }).then(function () {
            els.forEach(function (el) { el.classList.remove('enter'); });
        });
    }
    async function run(els, job) {
        els = list(els);
        set(els, 'busy');
        var r;
        try { r = await job(); }
        catch (e) { set(els, 'idle'); throw e; }
        set(els, 'done');
        await wait(DONE_MS);
        await back(els);
        return r;
    }
    global.TwRefresh = { html: html, set: set, back: back, run: run, DONE_MS: DONE_MS };
})(window);

/* 비고 보기·작성 + 이력 모달 (2026-12-08 — bcommit·ccommit·qpkg 의 remarkModal 공통화)
 *
 *   TwRemark.open({
 *     subject: '5GC-AMF', subjectLabel: '프로젝트명',        // 머리 표시(subjectLabel 기본 '대상')
 *     load: async () => [{author, created, content}, ...],    // 최신이 앞. 없으면 []
 *     canWrite: true,                                          // false 면 입력칸·저장 없이 '닫기'만
 *     save: async (text) => { ... },                           // 예외를 던지면 모달 유지 + 오류 토스트
 *     onSaved: (text) => { ... },                              // 저장 성공 후(표 다시 그리기 등)
 *     title: '비고 세부 정보', placeholder: '내용을 입력하세요.',
 *     allowEmpty: false,          // true 면 빈 내용 저장 허용(비고 지우기 용도)
 *     label: (h, i) => '...',     // 이력 선택칸 문구(기본 '날짜 시:분 · 작성자', 첫 항목에 '(최신)')
 *     selected: 0                 // 처음 보여 줄 이력 번호. 음수는 끝에서(-1 = 마지막, 오래된 순으로 넘길 때)
 *   })
 *   저장 성공 토스트는 onSaved 가 없을 때만 공통이 띄운다(onSaved 가 새로고침 후 토스트 등을 직접 처리)
 *   load·save 가 직접 처리한 오류(401 로그인 창 등)는 err.handled = true 로 던지면 오류 토스트를 띄우지 않는다
 *   이력 선택칸에서 고르면 작성자·등록 시간·내용이 바뀐다. 입력 중 닫으면 data-tw-guard 확인창
 */
(function (global) {
    'use strict';
    if (global.TwRemark) return;
    var modalEl = null, cur = null;

    function esc(v) { return global.TwFmt ? global.TwFmt.esc(v) : String(v == null ? '' : v); }
    function fmt(v) { return global.TwFmt && v ? global.TwFmt.dateTimeSec(v) : (v || '-'); }   // 상세·이력 표준 = 초까지

    function build() {
        if (modalEl) return modalEl;
        var d = document.createElement('div');
        d.className = 'modal fade';
        d.id = 'twRemarkModal';
        d.tabIndex = -1;
        d.setAttribute('data-tw-guard', '');
        d.setAttribute('aria-hidden', 'true');
        d.innerHTML =
            '<div class="modal-dialog modal-dialog-centered modal-lg"><div class="modal-content">'
            + '<div class="modal-header"><h5 class="modal-title"></h5>'
            + '<button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="닫기"></button></div>'
            + '<div class="modal-body">'
            + '<div class="d-flex align-items-center gap-2 mb-3"><label class="fw-semibold text-nowrap small" for="twRemarkHist">이력</label>'
            + '<select id="twRemarkHist" class="form-select form-select-sm" data-tw-guard-skip></select></div>'
            + '<dl class="tw-remark-meta"><dt class="tw-remark-subject-label"></dt><dd class="tw-remark-subject"></dd>'
            + '<dt>작성자</dt><dd class="tw-remark-author"></dd><dt>등록 시간</dt><dd class="tw-remark-created"></dd></dl>'
            + '<div class="tw-remark-content"></div>'
            + '<div class="tw-remark-write mt-3"><label class="form-label fw-semibold small" for="twRemarkText">비고 입력</label>'
            + '<textarea id="twRemarkText" class="form-control" rows="5"></textarea></div>'
            + '</div>'
            + '<div class="modal-footer">'
            + '<button type="button" class="btn btn-outline-secondary tw-remark-cancel" data-bs-dismiss="modal">취소</button>'
            + '<button type="button" class="btn btn-primary tw-remark-save">저장</button></div>'
            + '</div></div>';
        document.body.appendChild(d);
        d.querySelector('#twRemarkHist').addEventListener('change', function () { show(+this.value); });
        d.querySelector('.tw-remark-save').addEventListener('click', function () {
            var btn = this;
            var run = function () { return doSave(); };
            return global.TwBusy ? global.TwBusy(btn, run) : run();
        });
        modalEl = d;
        return d;
    }

    function show(i) {
        var h = cur.items[i];
        var q = function (s) { return modalEl.querySelector(s); };
        q('.tw-remark-author').textContent = h ? (h.author || '-') : '-';
        q('.tw-remark-created').textContent = h ? fmt(h.created) : '-';
        var c = q('.tw-remark-content');
        c.textContent = h && h.content ? h.content : '-';
        c.classList.toggle('tw-none', !(h && h.content));
    }

    async function doSave() {
        var ta = modalEl.querySelector('#twRemarkText');
        var text = ta.value.trim();
        if (!text && !cur.allowEmpty) {
            if (global.TwToast) global.TwToast.warning('비고 내용을 입력하세요');
            ta.focus();
            return;
        }
        try {
            await cur.save(text);
        } catch (e) {
            if (global.TwToast && !(e && e.handled)) global.TwToast.error((e && e.message) || '비고를 저장하지 못했습니다');
            return;
        }
        ta.value = '';
        global.bootstrap.Modal.getOrCreateInstance(modalEl).hide();
        if (cur.onSaved) cur.onSaved(text);
        else if (global.TwToast) global.TwToast.success('비고를 저장했습니다');
    }

    async function open(opts) {
        build();
        cur = Object.assign({ title: '비고 세부 정보', subjectLabel: '대상', placeholder: '내용을 입력하세요.', canWrite: false }, opts || {});
        var q = function (s) { return modalEl.querySelector(s); };
        q('.modal-title').textContent = cur.title;
        q('.tw-remark-subject-label').textContent = cur.subjectLabel;
        q('.tw-remark-subject').textContent = cur.subject == null || cur.subject === '' ? '-' : cur.subject;
        q('.tw-remark-write').hidden = !cur.canWrite;
        q('.tw-remark-save').hidden = !cur.canWrite;
        q('.tw-remark-cancel').textContent = cur.canWrite ? '취소' : '닫기';
        var ta = q('#twRemarkText');
        ta.value = '';
        ta.placeholder = cur.placeholder;
        var sel = q('#twRemarkHist');
        try {
            cur.items = (cur.load ? await cur.load() : []) || [];
        } catch (e) {
            if (global.TwToast && !(e && e.handled)) global.TwToast.error((e && e.message) || '비고를 불러오지 못했습니다');
            return;
        }
        sel.innerHTML = cur.items.length
            ? cur.items.map(function (h, i) {
                var t = cur.label ? cur.label(h, i) : fmt(h.created) + ' · ' + (h.author || '-') + (i === 0 ? ' (최신)' : '');
                return '<option value="' + i + '">' + esc(t) + '</option>';
            }).join('')
            : '<option value="0">이력 없음</option>';
        sel.disabled = !cur.items.length;
        var n = cur.items.length, sel0 = cur.selected | 0;
        var first = Math.min(Math.max(sel0 < 0 ? n + sel0 : sel0, 0), Math.max(n - 1, 0));
        sel.value = String(first);
        show(first);
        global.bootstrap.Modal.getOrCreateInstance(modalEl).show();
    }

    global.TwRemark = { open: open };
})(window);

/* 상단 필터 값 기억(새로고침·재접속해도 유지) — TwFilterStore
 *
 *   var fs = TwFilterStore.bind('#filterForm', { onRestore: function () { ... } });
 *   // 필터 초기화 버튼: fs.clear() 로 저장값을 지운 뒤 화면 기본값으로 되돌린다
 *
 *   el       필터 칸들을 감싼 요소(또는 선택자). 안의 input·select·textarea 중 id 나 name 이 있는 것만 저장
 *   opts.key       저장 키(기본 'tw-filter:' + 화면 경로). 한 화면에 필터 묶음이 둘 이상이면 따로 준다
 *   opts.exclude   저장하지 않을 칸 선택자(예: '.no-store'). password·file·submit·button 은 늘 제외
 *   opts.keepDates 날짜 칸(type=date·month·week·datetime-local)도 저장할지(기본 false)
 *                  ★ 기본은 날짜를 저장하지 않는다 — '최근 30일'·'이번 달' 같은 기간이 저장된 날에 묶여 새 데이터가 안 보이는 문제(2026-12-09 사용자 결정)
 *   opts.skipIfQuery  주소에 ?검색 조건이 있으면 복원하지 않음(기본 true — 링크로 들어온 조건 우선).
 *                     상세 모달 주소 키(TwModalLink.params())만 있는 주소는 조건 없음으로 봄
 *   opts.fire      복원한 칸에 change 이벤트를 보낼지(기본 false). 검색 드롭다운 등 부품 동기화가 필요하면 true
 *   opts.onRestore(values)  복원한 뒤 한 번 호출(저장값이 있을 때만). 화면이 직접 다시 조회·부품 갱신
 *   opts.restore   false 면 저장만 하고 복원하지 않음(서버가 이미 제출된 조건으로 그린 결과 화면 등)
 *   opts.fromQuery 주소 조건을 필터 칸에 채움(다른 화면·서비스에서 '이 프로젝트로 열기' 링크용, 기본 끔)
 *                  true → 주소 키가 칸의 id 또는 name 과 같으면 채움 / { project: '#filterErpProject', version: '#fVer' } → 주소 키별 칸 지정
 *                  select 는 선택지에 있는 값만, checkbox 는 '1'·'true'·'on' 이면 체크. 채운 칸은 저장하지 않음(다음 방문은 저장값 그대로)
 *   opts.onQuery(values)  주소 조건을 하나라도 채웠을 때 한 번 호출({칸 키: 값}). 화면이 직접 다시 조회
 *                  ★ 주소 조건이 있으면 skipIfQuery 로 저장값 복원은 건너뛰므로, 주소에 없는 칸은 화면 기본값
 *   ★ 같은 필터를 여러 경로에서 쓰면 opts.key 를 같은 값으로 고정할 것(경로마다 따로 저장돼 서로 어긋남)
 *
 *   반환: { save(), clear(), restore(), values(), queryApplied }  — queryApplied = 주소 조건으로 채운 칸 수
 *   ★ 값이 바뀔 때(input·change) 자동 저장. 저장값은 TwStore(localStorage + admin 서버 사본) — 캐시를 지워도 로그인하면 되살아남
 *   ★ bind 하는 순간 복원한다 → select 선택지를 JS 로 채우는 화면은 채운 뒤에 bind(없어진 선택지 값은 버림)
 *   ★ 화면 기본값(오늘 날짜 등)을 JS 로 넣는 화면은 기본값을 넣은 뒤에 bind 해야 저장값이 이김
 */
(function (global) {
    'use strict';

    if (global.TwFilterStore) return;

    // 저장소: TwStore(pref v1.js, 서버 사본) — 없으면 localStorage
    var store = global.TwStore || { get: function (k) { return localStorage.getItem(k); }, set: function (k, v) { localStorage.setItem(k, v); }, remove: function (k) { localStorage.removeItem(k); } };

    var SKIP_TYPES = { password: 1, file: 1, submit: 1, button: 1, reset: 1, image: 1 };
    var DATE_TYPES = { date: 1, month: 1, week: 1, 'datetime-local': 1 };

    function fieldKey(f) { return f.id ? '#' + f.id : (f.name ? '@' + f.name : ''); }

    // 주소에 검색 조건이 있는지 — 상세 모달 주소 키(?pkg= 등)는 조건이 아니므로 뺌
    function hasQuery() {
        if (location.search.length <= 1) return false;
        var q = new URLSearchParams(location.search);
        var keys = global.TwModalLink ? TwModalLink.params() : [];
        document.querySelectorAll('[data-tw-link]').forEach(function (m) { keys.push(m.getAttribute('data-tw-link')); });
        keys.forEach(function (k) { if (k) q.delete(k); });
        return q.toString().length > 0;
    }

    function bind(el, opts) {
        opts = opts || {};
        var root = typeof el === 'string' ? document.querySelector(el) : el;
        if (!root) return { save: function () {}, clear: function () {}, restore: function () { return false; }, values: function () { return {}; } };
        var key = opts.key || ('tw-filter:' + location.pathname);
        var skipIfQuery = opts.skipIfQuery !== false;

        function fields() {
            return Array.prototype.filter.call(root.querySelectorAll('input, select, textarea'), function (f) {
                if (SKIP_TYPES[f.type] || !fieldKey(f)) return false;
                if (!opts.keepDates && (DATE_TYPES[f.type] || f.hasAttribute('data-tw-date'))) return false;   // 공통 달력(TwDate)으로 바뀐 날짜 칸도 날짜
                if (opts.exclude && f.matches(opts.exclude)) return false;
                return true;
            });
        }

        function values() {
            var out = {};
            fields().forEach(function (f) {
                var k = fieldKey(f);
                if (f.type === 'checkbox') out[k + (f.id ? '' : '=' + f.value)] = f.checked;
                else if (f.type === 'radio') { if (f.checked) out[k] = f.value; }
                else if (f.tagName === 'SELECT' && f.multiple) out[k] = Array.prototype.map.call(f.selectedOptions, function (o) { return o.value; });
                else out[k] = f.value;
            });
            return out;
        }

        function save() {
            var v = values();
            if (!Object.keys(v).length) return;   // 저장할 칸이 없으면(전부 제외) 빈 값을 남기지 않음
            try { store.set(key, JSON.stringify(v)); } catch (e) { /* 저장 불가 시 무시 */ }
        }

        function clear() {
            try { store.remove(key); } catch (e) { /* 무시 */ }
        }

        function restore() {
            var saved;
            try { saved = JSON.parse(store.get(key) || 'null'); } catch (e) { saved = null; }
            if (!saved || typeof saved !== 'object') return false;
            var changed = [];
            fields().forEach(function (f) {
                var k = fieldKey(f), v;
                if (f.type === 'checkbox') {
                    v = saved[k + (f.id ? '' : '=' + f.value)];
                    if (typeof v === 'boolean' && f.checked !== v) { f.checked = v; changed.push(f); }
                } else if (f.type === 'radio') {
                    if (k in saved) { var on = saved[k] === f.value; if (f.checked !== on) { f.checked = on; if (on) changed.push(f); } }
                } else if (f.tagName === 'SELECT' && f.multiple) {
                    if (Array.isArray(saved[k])) {
                        Array.prototype.forEach.call(f.options, function (o) { o.selected = saved[k].indexOf(o.value) >= 0; });
                        changed.push(f);
                    }
                } else if (k in saved && f.value !== saved[k]) {
                    if (f.tagName === 'SELECT' && !Array.prototype.some.call(f.options, function (o) { return o.value === saved[k]; })) return; // 사라진 선택지는 버림
                    f.value = saved[k];
                    changed.push(f);
                }
            });
            if (opts.fire) changed.forEach(function (f) { f.dispatchEvent(new Event('change', { bubbles: true })); });
            if (opts.onRestore) opts.onRestore(saved);
            return true;
        }

        var restoring = false;
        root.addEventListener('input', function () { if (!restoring) save(); });
        root.addEventListener('change', function () { if (!restoring) save(); });

        if (opts.restore !== false && !(skipIfQuery && hasQuery())) {
            restoring = true;
            try { restore(); } finally { restoring = false; }
        }

        // 주소 조건 → 필터 칸(opts.fromQuery)
        function applyQuery() {
            if (!opts.fromQuery || location.search.length <= 1) return 0;
            var q = new URLSearchParams(location.search), map = opts.fromQuery, applied = {}, changed = [];
            q.forEach(function (v, name) {
                var f = null;
                if (map === true) f = root.querySelector('#' + (global.CSS && CSS.escape ? CSS.escape(name) : name)) || root.querySelector('[name="' + name.replace(/"/g, '') + '"]');
                else if (map[name]) f = typeof map[name] === 'string' ? root.querySelector(map[name]) : map[name];
                if (!f || SKIP_TYPES[f.type]) return;
                if (f.type === 'checkbox') {
                    var on = /^(1|true|on|y)$/i.test(v);
                    if (f.checked !== on) { f.checked = on; changed.push(f); }
                } else {
                    if (f.tagName === 'SELECT' && !Array.prototype.some.call(f.options, function (o) { return o.value === v; })) return;
                    if (f.value !== v) { f.value = v; changed.push(f); }
                }
                applied[fieldKey(f) || name] = v;
            });
            var n = Object.keys(applied).length;
            if (opts.fire) changed.forEach(function (f) { f.dispatchEvent(new Event('change', { bubbles: true })); });
            if (n && opts.onQuery) opts.onQuery(applied);
            return n;
        }
        var queryApplied = 0;
        restoring = true;   // 주소로 채운 값은 저장하지 않음
        try { queryApplied = applyQuery(); } finally { restoring = false; }

        return { save: save, clear: clear, restore: restore, values: values, queryApplied: queryApplied };
    }

    global.TwFilterStore = { bind: bind };
})(window);

/* 상세 모달 주소 연동 TwModalLink (2026-12-19 사용자 결정: 뒤로 가기 = 상세 창만 닫힘, 링크 복사는 아이콘 버튼)
 *   상세를 열면 주소에 ?<키>=<id>, 그 주소로 들어오면 상세를 자동으로 엶, 뒤로 가기 = 상세만 닫힘, 머리에 [링크 복사]
 *
 *   var link = TwModalLink.bind({
 *       modal: '#pkgDetailModal',          // 모달 요소 또는 선택자
 *       param: 'pkg',                      // 주소 키 — 화면 안에서 유일, 다른 주소 조건(?cve= 등)과 겹치지 않게
 *       open: function (id) { return showPkgDetail(id); },   // 주소로 들어왔을 때·뒤로/앞으로 때 부를 함수.
 *                                          //   Promise 를 돌려주고 실패(reject·false)면 주소에서 키를 지움(오류 토스트는 서비스 몫)
 *       valid: /^\d+$/,                    // (선택) 값 형식(정규식·함수). 안 맞으면 키를 지우고 열지 않음
 *       ready: function () { return firstLoad; },   // (선택) 주소로 들어온 경우 이 Promise 뒤에 open — 목록 배열이 필요한 화면
 *       history: 'push',                   // 'push'(기본 — 뒤로 가기 = 상세만 닫힘) | 'replace'
 *       copy: true                         // (기본 true) 모달 머리 닫기(X) 왼쪽에 링크 복사 아이콘 버튼
 *   });
 *   // 서비스의 여는 함수 안 — 조회 성공 뒤, show() 직전에
 *   link.opened(id);
 *
 *   TwModalLink.params()  등록된 주소 키 목록(TwFilterStore 복원 판정·TwPager 위치 키에서 뺌)
 *   ★ TwPager keep 화면은 bind 를 TwPager.create 보다 먼저 하거나, 모달에 data-tw-link="<키>" 를 템플릿에 적어 둘 것
 *     (페이저가 만들어질 때 주소에서 모달 키를 빼야 상세 주소로 들어와도 같은 위치 키를 씀)
 *   ★ 닫기는 hidden.bs.modal 기준 — X·바깥 클릭·Esc·서비스의 hide() 모두 주소에서 키를 지움.
 *     공통이 push 한 기록이면 history.back() 으로 지워 뒤로 가기 기록을 쌓지 않음
 *   ★ 서비스가 hide.bs.modal 을 막는 경우(편집 중 닫기 확인창 등) 뒤로 가기로 닫으려다 막히면 주소에 키를 다시 넣어 창과 맞춤
 */
(function (global) {
    'use strict';
    if (global.TwModalLink) return;

    var registered = [];

    function params() { return registered.slice(); }

    function urlWith(param, id) {
        var u = new URL(location.href);
        if (id == null) u.searchParams.delete(param); else u.searchParams.set(param, String(id));
        return u.pathname + u.search + u.hash;
    }
    function current(param) { return new URLSearchParams(location.search).get(param); }

    function bind(o) {
        var modal = typeof o.modal === 'string' ? document.querySelector(o.modal) : o.modal;
        var param = o.param;
        if (!modal || !param) throw new Error('TwModalLink.bind: modal·param 이 필요합니다');
        if (registered.indexOf(param) === -1) registered.push(param);
        modal.setAttribute('data-tw-link', param);
        var mode = o.history === 'replace' ? 'replace' : 'push';
        var closingByPop = false;
        var shownId = null;   // 지금 열린 상세의 id — 뒤로 가기 닫기를 서비스가 막으면 주소에 되돌려 넣음

        function isOpen() { return modal.classList.contains('show'); }
        function ok(id) {
            if (id == null || id === '') return false;
            if (o.valid instanceof RegExp) return o.valid.test(id);
            if (typeof o.valid === 'function') return !!o.valid(id);
            return true;
        }
        function dropKey() {
            if (current(param) == null) return;
            history.replaceState(history.state, '', urlWith(param, null));
        }
        function callOpen(id) {
            if (!ok(id)) { dropKey(); return; }
            var r;
            try { r = o.open(id); } catch (e) { dropKey(); throw e; }
            Promise.resolve(r).then(function (v) {
                // 실패로 끝났는데 주소에 같은 값이 남아 있으면 지움(새로고침마다 같은 오류 반복 방지)
                if (v === false && current(param) === String(id)) dropKey();
            }, function () {
                if (current(param) === String(id)) dropKey();
            });
        }

        function opened(id) {
            if (id == null) return;
            shownId = String(id);
            var cur = current(param);
            if (cur === String(id)) return;
            var url = urlWith(param, id);
            if (mode === 'push' && cur == null) history.pushState({ twModal: param }, '', url);
            else history.replaceState(history.state, '', url);
        }

        modal.addEventListener('hidden.bs.modal', function (e) {
            if (e.target !== modal) return;   // 안에서 띄운 다른 모달(확인창 등)의 닫힘은 무시
            if (closingByPop) { closingByPop = false; return; }
            if (current(param) == null) return;
            if (history.state && history.state.twModal === param) history.back();   // 공통이 쌓은 기록 → 되돌려 기록을 남기지 않음
            else dropKey();                                                       // 주소로 들어와 열린 경우
        });

        // 뒤로 가기로 닫기 — 여는 애니메이션 중이면 Bootstrap 이 hide() 를 무시하므로 다 열린 뒤 닫음
        //   (무시된 hide 로 closingByPop 이 남으면 다음 닫기의 주소 정리를 건너뛰므로 실제로 닫을 때만 표시)
        function hideByPop() {
            var inst = global.bootstrap && bootstrap.Modal.getInstance(modal);
            if (!inst || !inst._isShown) return;
            if (inst._isTransitioning) {
                modal.addEventListener('shown.bs.modal', function () { if (current(param) == null) hideByPop(); }, { once: true });
                return;
            }
            closingByPop = true;
            inst.hide();
            // 서비스가 닫기를 막았으면(편집 중 확인창 등 hide.bs.modal preventDefault) 창은 그대로 → 주소도 되돌림.
            //   나중에 확인창의 [닫기]로 닫히면 hidden 에서 이 기록을 history.back() 으로 지움
            if (inst._isShown && !inst._isTransitioning) {
                closingByPop = false;
                if (shownId != null && current(param) == null) history.pushState({ twModal: param }, '', urlWith(param, shownId));
            }
        }
        modal.addEventListener('shown.bs.modal', function (e) { if (e.target === modal) closingByPop = false; });

        global.addEventListener('popstate', function () {
            var id = current(param);
            if (id == null) { hideByPop(); return; }
            if (!isOpen()) callOpen(id);
        });

        if (o.copy !== false) {
            var head = modal.querySelector('.modal-header');
            if (head && !head.querySelector('.tw-modal-link-copy')) {
                var btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'btn btn-outline-secondary tw-modal-link-copy';
                btn.title = '이 상세의 링크 복사';
                btn.setAttribute('aria-label', '링크 복사');
                btn.innerHTML = '<i class="bi bi-link-45deg"></i>';
                var close = head.querySelector('.btn-close');
                head.insertBefore(btn, close || null);
                btn.addEventListener('click', function () { if (global.TwCopy) TwCopy(location.href, btn); });
            }
        }

        // 주소로 들어온 경우: ready 뒤 열기
        var first = current(param);
        if (first != null) {
            var wait = typeof o.ready === 'function' ? o.ready() : o.ready;
            Promise.resolve(wait).then(function () {
                if (current(param) === first && !isOpen()) callOpen(first);
            }, function () { /* 목록 조회 실패 — 서비스가 이미 오류 표시 */ });
        }

        return { opened: opened, param: param };
    }

    global.TwModalLink = { bind: bind, params: params };
})(window);

/* 표 정렬 기억 TwSortStore (2026-12-19 — 정렬 로직은 서비스마다 달라 저장·복원만 공통)
 *   ★ 공통 기본 켜짐(2026-12-19): id 가 있는 모든 표(처음 HTML·나중에 JS 로 만든 표)에 자동으로 붙음 — 서비스 수정 없음
 *     끄기: 표(또는 감싼 요소)에 data-tw-sort="off" — 정렬 상태를 자체 저장하는 표, 대상이 바뀌는 상세 안 표 등
 *   var ss = TwSortStore.bind('#buildTable');      // 직접 부를 때(id 없는 표 등). 표 요소 또는 선택자, opts.key(기본 표 id). 같은 표에 두 번 불러도 한 번만 붙음
 *   - 저장: 사용자가 직접 머리글을 누른 뒤(코드 클릭 제외) th 의 sort-asc·sort-desc 가 바뀌면 자동 저장
 *   - 복원: 페이지 load 뒤 표에 데이터 행이 있고 0.3초 동안 표가 바뀌지 않으면 저장된 열 머리글을 서비스 핸들러로 다시 눌러(최대 2번) 같은 방향으로 맞춤
 *           → 서비스의 정렬 함수를 그대로 쓰므로 클라이언트·서버 정렬 모두 동작. opts.auto:false 면 자동 복원 안 하고 ss.restore() 직접 호출
 *   - 복원 중에는 TwPager reset() 을 무시 — 위치 기억(keep)으로 돌아간 페이지가 정렬 클릭으로 1페이지가 되지 않게
 *   - 열 식별: th 의 data-sort → data-label → data-col → 머리글 글자
 *   - 저장소 TwStore(없으면 localStorage), 키 'tw-sort:<경로>#<key>'. 필터 초기화 새로고침이 현재 화면 키를 지움
 *   반환: { get() → {col, dir}|null, save(col, dir), clear(), restore() → 적용 여부 }
 *   - 복원은 표(키)마다 한 화면에서 한 번 — 그릴 때마다 표를 새로 만드는 화면(같은 id 새 요소)도 같은 표로 봄. 사용자가 먼저 정렬하면 복원 안 함
 *   ★ 정렬 상태를 자체 저장하는 표(ccommit projectTable·qpkg resultsTable·server serverTable)는 data-tw-sort="off"
 */
(function (global) {
    'use strict';
    if (global.TwSortStore) return;

    var store = global.TwStore || { get: function (k) { return localStorage.getItem(k); }, set: function (k, v) { localStorage.setItem(k, v); }, remove: function (k) { localStorage.removeItem(k); } };
    var entries = {};          // key → { key, el, saved, restored, t0, timer, auto, handle }
    var api = { restoring: false };
    var QUIET = 300, MAX = 6000;

    function colId(th) {
        return (th.getAttribute('data-sort') || th.getAttribute('data-label') || th.getAttribute('data-col') ||
                (th.textContent || '').replace(/\s+/g, ' ').trim());
    }
    function current(table) {
        var th = table.querySelector('thead th.sort-asc, thead th.sort-desc');
        return th ? { col: colId(th), dir: th.classList.contains('sort-asc') ? 'asc' : 'desc' } : null;
    }
    function findTh(table, col) {
        var ths = table.querySelectorAll('thead th');
        for (var i = 0; i < ths.length; i++) if (colId(ths[i]) === col) return ths[i];
        return null;
    }
    function hasDataRow(table) {
        var b = table.tBodies[0];
        if (!b) return false;
        for (var i = 0; i < b.rows.length; i++) if (!b.rows[i].classList.contains('tw-state-row') && b.rows[i].cells.length > 1) return true;
        return false;
    }
    // 지금 화면에 있는 그 표 — 그릴 때마다 표를 새로 만드는 화면(admin 등)은 같은 id 의 새 요소
    function live(e) {
        if (e.el && e.el.isConnected) return e.el;
        var n = e.id && document.getElementById(e.id);
        if (n && n.tagName === 'TABLE') e.el = n;
        return e.el;
    }
    function rd(key) { try { var v = JSON.parse(store.get(key) || 'null'); return v && v.col && (v.dir === 'asc' || v.dir === 'desc') ? v : null; } catch (x) { return null; } }
    function wr(key, v) { try { store.set(key, JSON.stringify(v)); } catch (x) { /* 무시 */ } }

    function restore(e) {
        e.restored = true;
        clearTimeout(e.timer);
        if (!e.saved) return false;
        var table = live(e), th = table && findTh(table, e.saved.col);
        if (!th) return false;
        api.restoring = true;
        try {
            for (var i = 0; i < 2 && !th.classList.contains('sort-' + e.saved.dir); i++) {
                th.click();
                table = (e.id && document.getElementById(e.id)) || table;   // 머리글·표를 다시 그리는 화면
                th = findTh(table, e.saved.col) || th;
            }
        } finally { api.restoring = false; }
        return th.classList.contains('sort-' + e.saved.dir);
    }

    // 자동 복원 — 페이지 load 뒤, 표에 데이터 행이 있고 QUIET ms 동안 표가 바뀌지 않을 때. 최대 MAX ms 뒤에는 그대로 복원
    function kick(e) {
        if (e.restored || !e.auto || !e.saved) return;
        if (document.readyState !== 'complete') return;
        var t = live(e);
        if (!t || !t.isConnected) return;
        if (!e.t0) { if (!hasDataRow(t)) return; e.t0 = Date.now(); }
        clearTimeout(e.timer);
        e.timer = setTimeout(function () {
            if (e.restored) return;
            var t2 = live(e);
            if (!t2 || !hasDataRow(t2)) { e.t0 = 0; return; }   // 다시 불러오는 중 — 다음 데이터를 기다림
            restore(e);
        }, Date.now() - e.t0 > MAX ? 0 : QUIET);
    }
    function kickAll() { for (var k in entries) kick(entries[k]); }

    api.bind = function (el, opts) {
        opts = opts || {};
        var table = typeof el === 'string' ? document.querySelector(el) : el;
        var noop = { get: function () { return null; }, save: function () {}, clear: function () {}, restore: function () { return false; } };
        if (!table) return noop;
        var key = 'tw-sort:' + location.pathname + '#' + (opts.key || table.id || 'table');
        var e = entries[key];
        if (e) { e.el = table; table.__twSort = e.handle; kick(e); return e.handle; }   // 같은 표를 다시 그린 것 — 복원은 한 번만
        e = entries[key] = { key: key, id: table.id, el: table, saved: rd(key), restored: false, t0: 0, timer: null, auto: opts.auto !== false };
        e.handle = {
            get: function () { return rd(key); },
            save: function (col, dir) { e.saved = { col: col, dir: dir }; wr(key, e.saved); },
            clear: function () { try { store.remove(key); } catch (x) { /* 무시 */ } },
            restore: function () { return restore(e); }
        };
        table.__twSort = e.handle;
        kick(e);
        return e.handle;
    };

    // 저장 — 사용자가 직접 누른 머리글(코드 클릭 제외). 그린 직후·조금 뒤(비동기로 다시 그리는 화면) 두 번 읽음
    document.addEventListener('click', function (ev) {
        if (!ev.isTrusted || !ev.target.closest) return;
        var th = ev.target.closest('thead th');
        var table = th && th.closest('table');
        if (!table || !table.__twSort) return;
        var e = null;
        for (var k in entries) if (entries[k].handle === table.__twSort) { e = entries[k]; break; }
        if (!e) return;
        e.restored = true;   // 사용자가 먼저 정렬했으면 복원하지 않음
        var grab = function () { var t = live(e), c = t && current(t); if (c) e.handle.save(c.col, c.dir); };
        setTimeout(grab, 0);
        setTimeout(grab, 600);
    }, true);

    // 현재 화면의 정렬 기억 모두 지움(필터 초기화) — 아직 그려지지 않은 표(조회 뒤·상세 창 안)의 키도 경로로 찾아 지움
    api.forgetPath = function () {
        var prefix = 'tw-sort:' + location.pathname + '#', ks = Object.keys(entries);
        try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(prefix) === 0 && ks.indexOf(k) === -1) ks.push(k); } } catch (x) { /* 무시 */ }
        ks.forEach(function (k) { try { store.remove(k); } catch (x) { /* 무시 */ } });
    };

    // 자동 연결 — id 있는 표. 처음 HTML 에 있는 표 + 나중에 JS 로 끼운 표. 같은 감시로 복원 시점(잠잠함)도 잼
    function off(t) { return !!(t.closest && t.closest('[data-tw-sort="off"]')); }
    function auto(root) {
        if (!root || root.nodeType !== 1) return;
        if (root.tagName === 'TABLE') { if (root.id && !off(root)) api.bind(root); return; }
        if (!root.querySelector('table[id]')) return;
        Array.prototype.forEach.call(root.querySelectorAll('table[id]'), function (t) { if (!off(t)) api.bind(t); });
    }
    function pending() { for (var k in entries) if (!entries[k].restored && entries[k].saved && entries[k].auto) return true; return false; }
    function start() {
        auto(document.body);
        if (!global.MutationObserver) return;
        new MutationObserver(function (list) {
            for (var i = 0; i < list.length; i++) {
                var added = list[i].addedNodes;
                for (var j = 0; j < added.length; j++) {
                    var n = added[j];
                    if (n.nodeType === 1 && (n.tagName === 'TABLE' || n.firstElementChild)) auto(n);
                }
            }
            if (pending()) kickAll();
        }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
        global.addEventListener('load', kickAll);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

    global.TwSortStore = api;
})(window);

/* 필터 초기화 버튼 → 화면 새로고침 (2026-12-09 사용자 결정, 전 서비스 공통)
 *   title="필터 초기화" 버튼을 누르면 화면이 원래 하던 초기화(저장값 지우기 등)를 마친 뒤 같은 화면을 새로 연다
 *   - 2026-12-10 사용자 정정: 초기화 = 맨 처음 상태. 주소의 조건·보기 값(?…)과 #탭을 모두 빼고 연다
 *     (새로고침 때 조회 기준·보기·필터가 그대로인 것은 저장값 덕분이고, 초기화는 그 저장값까지 지운다 —
 *      화면 초기화 처리가 그 화면의 조회 기준·보기·필터 저장값을 모두 지워야 한다. 열 숨김·행 수는 표시 설정이라 대상 아님)
 *   - 예외가 필요한 버튼은 data-tw-no-reload
 *   - data-tw-reload-keep-url: 화면이 초기화하면서 주소를 직접 정리하는 경우(조회 기준·열린 상세를 주소에 두는 화면) 지금 주소 그대로 새로 엶
 */
(function (global) {
    'use strict';

    if (global.__twResetReload) return;
    global.__twResetReload = true;

    document.addEventListener('click', function (e) {
        var btn = e.target.closest && e.target.closest('button[title="필터 초기화"], a[title="필터 초기화"]');
        if (!btn || btn.disabled || btn.hasAttribute('data-tw-no-reload')) return;
        // 초기화 = 맨 처음 상태 → 페이저 위치 기억(keep)도 지움(새로고침이라 복원 대상이 되지 않게)
        if (global.TwPager && TwPager.forgetPath) TwPager.forgetPath();
        if (global.TwSortStore) TwSortStore.forgetPath();   // 정렬 기억도 처음 기본값으로(2026-12-10 사용자 정정)
        // 화면 자체 초기화 처리(버튼에 직접 단 click)가 먼저 돈 뒤에 이동
        setTimeout(function () {
            if (btn.hasAttribute('data-tw-reload-keep-url')) { location.reload(); return; }
            var url = location.pathname;
            // 주소가 그대로면 replace 는 새로 읽지 않을 수 있음 → reload
            if (location.origin + url === location.href) location.reload();
            else location.replace(url);
        }, 0);
    });
})(window);

/* 수집 중 표시 TwCollecting (2026-12-11 사용자 결정) — 화면 위 가운데 유리 알약 + 표 카드 윗변 흐르는 선
 *   TwCollecting.show({ startedAt: 'YYYY-mm-dd HH:MM:SS'(KST), skew: 서버시각-브라우저시각(ms), target: 요소|선택자,
 *                       period: '2시간', usual: '5~6분' })
 *     - 알약: "데이터 수집 작업이 진행 중입니다. N 주기 수행 · 경과 N초 · 보통 N" + X(알약만 닫힘, 선은 유지)
 *     - 선: target(표 카드·표 묶음)에 .tw-collect-busy — 수집이 끝날 때까지
 *     - msg: 알약 문구를 바꿀 때(기본 '데이터 수집 작업이 진행 중입니다.'). 수집이 아닌 진행 중 작업 안내용. 보이는 중에 다시 부르면 문구만 바꾼다
 *     - 이미 보이는 중이면 아무것도 안 함. 이번 수집에서 X 로 닫았으면 알약은 다시 띄우지 않음
 *   TwCollecting.hide()   — 수집이 끝났을 때. 알약·선을 걷고 '닫음' 기억을 지운다
 *   TwCollecting.active() — 지금 수집 중 표시 상태인지(알약을 닫았어도 true)
 * 수집 여부 확인(폴링)·끝난 뒤 다시 불러오기는 각 서비스가 맡는다 */
(function (global) {
    'use strict';
    if (global.TwCollecting) return;
    var state = null;   // { pill, target, tick, startMs, skew, dismissed, ro, gap }
    var GAP = 6;        // 알약 아랫변 ~ 표 카드 윗변 간격(px)

    // 알약을 대상 표 카드 윗변 바로 위 가운데에 놓는다. 표가 안 보이면(숨김) 화면 위 가운데(fixed)로
    // 표 위에 알약이 들어갈 자리가 없으면(표가 nav 바로 아래 — image VNF 이미지 현황) 표 앞에 빈 자리(.tw-collect-gap)를
    //   만들어 끼운다 — nav·표를 가리지 않게. 수집이 끝나거나 알약을 닫으면 걷는다(2026-12-23 사용자 B안)
    function setGap(t, h) {
        var g = state.gap;
        if (h <= 0) { if (g) { g.remove(); state.gap = null; } return; }
        if (!g || g.nextElementSibling !== t) {
            if (g) g.remove();
            g = state.gap = document.createElement('div');
            g.className = 'tw-collect-gap';
            g.setAttribute('aria-hidden', 'true');
            t.parentNode.insertBefore(g, t);
        }
        if (g.style.height !== h + 'px') g.style.height = h + 'px';
    }
    function place() {
        if (!state || !state.pill) return;
        var p = state.pill, t = state.target;   // p = 감싼 요소(.tw-collect)
        var r = t && t.offsetParent !== null ? t.getBoundingClientRect() : null;
        if (!r || !r.width) { setGap(t, 0); p.classList.remove('is-anchored'); p.style.left = p.style.top = ''; return; }
        var nav = document.querySelector('nav.navbar');
        var navBottom = nav ? nav.offsetTop + nav.offsetHeight : 0;
        var cur = state.gap ? state.gap.offsetHeight : 0;
        var room = r.top + window.scrollY - cur - navBottom;   // 빈 자리를 뺀 원래 여유
        setGap(t, Math.ceil(p.offsetHeight + GAP * 2 - room));
        r = t.getBoundingClientRect();
        p.classList.add('is-anchored');
        p.style.left = (r.left + window.scrollX + r.width / 2) + 'px';
        p.style.top = (r.top + window.scrollY - p.offsetHeight - GAP) + 'px';
    }

    function kstToMs(s) { return new Date(String(s).replace(' ', 'T') + '+09:00').getTime(); }
    function fmt(sec) {
        sec = Math.max(0, Math.floor(sec));
        if (sec < 60) return sec + '초';
        if (sec < 3600) return Math.floor(sec / 60) + '분 ' + (sec % 60) + '초';
        return Math.floor(sec / 3600) + '시간 ' + Math.floor(sec % 3600 / 60) + '분';
    }
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

    function pillHtml(o) {
        var parts = [];
        if (o.period) parts.push(esc(o.period) + (/:/.test(o.period) ? '' : '마다') + ' 자동 실행');
        parts.push('경과 <span class="tw-collect-elapsed">0초</span>');
        if (o.usual) parts.push('보통 ' + esc(o.usual));
        return '<span class="tw-refresh-anim" aria-hidden="true">' + new Array(13).join('<i></i>') + '</span>'
            + '<span class="tw-collect-msg">' + esc(o.msg || '데이터 수집 작업이 진행 중입니다.') + '</span>'
            + '<span class="tw-collect-note">' + parts.join(' · ') + '</span>'
            + '<button type="button" class="tw-collect-x" title="닫기" aria-label="닫기"><i class="bi bi-x-lg"></i></button>';
    }

    function tick() {
        if (!state || !state.pill) return;
        var el = state.pill.querySelector('.tw-collect-elapsed');
        if (el && state.startMs) el.textContent = fmt((Date.now() + (state.skew || 0) - state.startMs) / 1000);
    }

    function show(o) {
        o = o || {};
        var target = typeof o.target === 'string' ? document.querySelector(o.target) : o.target;
        if (!state) state = { dismissed: false };
        if (o.startedAt) state.startMs = kstToMs(o.startedAt);
        if (typeof o.skew === 'number') state.skew = o.skew;
        if (target && state.target !== target) {
            if (state.target) state.target.classList.remove('tw-collect-busy');
            state.target = target;
            target.classList.add('tw-collect-busy');
            place();
        }
        if (state.pill && o.msg) { state.pill.querySelector('.tw-collect-msg').textContent = o.msg; place(); }
        if (state.pill || state.dismissed) return;
        var pill = document.createElement('div');
        pill.className = 'tw-collect';
        pill.setAttribute('role', 'status');
        pill.innerHTML = '<span class="tw-collect-halo"></span><div class="tw-collect-pill">' + pillHtml(o) + '</div>';
        pill.querySelector('.tw-collect-x').addEventListener('click', function () {
            state.dismissed = true;
            clearInterval(state.tick);
            window.removeEventListener('resize', place);
            if (state.ro) { state.ro.disconnect(); state.ro = null; }
            pill.remove();
            state.pill = null;
            setGap(null, 0);
        });
        document.body.appendChild(pill);
        state.pill = pill;
        place();
        window.addEventListener('resize', place);
        if (window.ResizeObserver) { state.ro = new ResizeObserver(place); state.ro.observe(document.body); }
        tick();
        state.tick = setInterval(tick, 1000);
    }

    function hide() {
        if (!state) return;
        clearInterval(state.tick);
        window.removeEventListener('resize', place);
        if (state.ro) state.ro.disconnect();
        if (state.pill) state.pill.remove();
        setGap(null, 0);
        if (state.target) state.target.classList.remove('tw-collect-busy');
        state = null;
    }

    global.TwCollecting = { show: show, hide: hide, active: function () { return !!state; } };
})(window);

/* 수집 중 감시 TwCollecting.watch (2026-12-19 — 서비스 7곳에 복사돼 있던 '유휴 15초 확인 → 수집 중 5초 확인 → 끝나면 다시 불러오기'를 공통으로, TwPoll 기반)
 *   var cw = TwCollecting.watch({
 *       status: '/api/collecting',      // GET → {collecting, started_at, now}(success:false 면 실패로 셈)
 *       target: '.table-container',     // TwCollecting.show 의 target(요소·선택자·함수)
 *       period: '2시간', usual: '5~6분', // 알약 문구
 *       idle: 15000, busy: 5000,        // (선택) 확인 주기 — 수집 아닐 때 / 수집 중
 *       startedAt: '…',                 // (선택) 페이지를 그릴 때 서버가 준 수집 시작 시각 — 있으면 바로 표시
 *       onBusy: function (on) {},       // (선택) 표시·해제 때 — 수동 스캔 버튼 잠금(TwScan.busy) 등
 *       onDone: function (res) {}       // 수집이 끝났을 때 — 표 다시 불러오기·새로고침
 *   });
 *   cw.check()        지금 확인(수동 스캔 시작 직후 등)
 *   cw.kick(grace)    지금 시작한 것으로 바로 표시하고 grace(ms, 기본 20000) 동안은 끝난 것으로 보지 않음(잠금이 잡히기 전)
 *   cw.active()       감시가 수집 중 표시 상태인지
 *   - 숨은 탭에서는 확인하지 않고, 돌아오면 바로 확인(끝났으면 그때 onDone)
 *   - 연속 5회 실패면 감시를 멈추고 표시를 걷은 뒤 경고 토스트 [다시 시도]. 401 은 조용히 멈춤(로그인 안내는 공통 처리)
 */
(function (global) {
    'use strict';
    var C = global.TwCollecting;
    if (!C || C.watch) return;
    function kstToMs(s) { return new Date(String(s).replace(' ', 'T') + '+09:00').getTime(); }
    function kstNow(skew) { return new Date(Date.now() + skew + 9 * 3600 * 1000).toISOString().slice(0, 19).replace('T', ' '); }

    C.watch = function (o) {
        o = o || {};
        var shown = false, skew = 0, graceUntil = 0;
        var idle = o.idle > 0 ? o.idle : 15000, busyMs = o.busy > 0 ? o.busy : 5000;
        function target() { return typeof o.target === 'function' ? o.target() : o.target; }
        function on(startedAt) {
            C.show({ startedAt: startedAt, skew: skew, target: target(), period: o.period, usual: o.usual });
            if (!shown) { shown = true; if (o.onBusy) o.onBusy(true); }
        }
        function off() {
            C.hide();
            if (shown) { shown = false; if (o.onBusy) o.onBusy(false); }
        }
        var poll = global.TwPoll.start({
            run: function () {
                return fetch(o.status, { credentials: 'same-origin' }).then(function (r) {
                    if (!r.ok) { var e = new Error('HTTP ' + r.status); e.status = r.status; throw e; }
                    return r.json();
                }).then(function (res) {
                    if (!res || res.success === false) throw new Error('수집 상태 응답 오류');
                    return res;
                });
            },
            every: function () { return shown ? busyMs : idle; },
            immediate: !o.startedAt,
            failNotice: '데이터 수집 상태를 확인하지 못했습니다. 잠시 후 [다시 시도]를 눌러 주세요.',
            onData: function (res) {
                if (res.now) skew = kstToMs(res.now) - Date.now();
                if (res.collecting) { on(res.started_at || res.now || kstNow(skew)); return; }
                if (!shown || Date.now() < graceUntil) return;
                off();
                if (o.onDone) o.onDone(res);
            },
            onStop: function (why) { if (why !== 'manual') off(); }
        });
        if (o.startedAt) on(o.startedAt);
        return {
            check: function () { poll.running ? poll.now() : poll.resume(); },
            kick: function (grace) {
                graceUntil = Date.now() + (grace > 0 ? grace : 20000);
                on(kstNow(skew));
                poll.running ? poll.now() : poll.resume();   // 다음 확인을 수집 중 주기로
            },
            active: function () { return shown; }
        };
    };
})(window);

/* 공통 폴링 TwPoll (2026-12-19 — 화면마다 따로 만든 주기 확인을 공통으로: 숨은 탭 멈춤·연속 실패 중지·401 즉시 중지)
 *   var poll = TwPoll.start({
 *       run: function () { return TwFetch.json('/api/processes'); },  // Promise 를 돌려주는 함수(필수). fetch Response 를 돌려줘도 됨(!ok 면 실패)
 *       every: 10000,              // 주기(ms). 함수면 매번 계산: function (last) { return last && last.collecting ? 5000 : 15000; }
 *       onData: function (d) {},   // 성공 — 마지막 성공 값은 다음 every(last) 로 넘어감
 *       onError: function (e, n) {},  // (선택) 실패마다(n = 연속 실패 횟수). 중간 실패는 조용히 다음 주기에 다시
 *       failMax: 5,                // 연속 실패 몇 번에 멈출지(기본 5)
 *       stopOn: [404],             // 이 상태코드면 즉시 멈춤(401 은 항상 즉시 멈춤 — 로그인 안내 토스트는 공통 로그인 필요 처리가 띄움)
 *       onStop: function (why, e) {},  // why: 'auth'(401) | 'status'(stopOn) | 'fail'(연속 실패) | 'manual'(poll.stop)
 *       failNotice: '…',           // 연속 실패로 멈출 때 경고 토스트 문구 + [다시 시도](기본 문구 있음, false 면 안 띄움)
 *       hidden: 'pause',           // 'pause'(기본: 숨은 탭에서 요청 안 함, 다시 보이면 주기가 지났을 때 즉시 1회) | 'run'(작업 진행 감시처럼 계속)
 *       immediate: true,           // 시작하자마자 1회(기본 true). false 면 주기 뒤 첫 확인
 *       skip: function () {}       // (선택) true 를 돌려주면 이번 주기는 요청 없이 넘어감(행 작업 처리 중 등)
 *   });
 *   poll.now()      지금 한 번(요청 중이면 끝난 뒤 바로 한 번)    poll.stop()    멈춤(알림 없음, onStop('manual'))
 *   poll.resume()   멈춘 뒤 다시 시작(실패 횟수 초기화, 즉시 1회)   poll.running   진행 여부
 *   - setTimeout 체인: 이전 요청이 끝난 뒤 다음을 예약(응답이 느려도 요청이 겹치지 않음 → 실제 주기 = 응답 시간 + every)
 *   - 상태코드 판정: run 이 status 를 가진 Error 를 던지거나(TwFetch.json 의 e.status) !ok Response 를 돌려줄 때. 연결 실패·JSON 오류는 일반 실패
 *   - 뒤로 가기 캐시(bfcache)에서 돌아오면(pageshow persisted) 즉시 1회
 */
(function (global) {
    'use strict';
    if (global.TwPoll) return;
    var NOTICE = '최신 내용을 가져오지 못해 자동 새로고침을 멈췄습니다. 잠시 후 [다시 시도]를 눌러 주세요.';

    function start(o) {
        o = o || {};
        var failMax = o.failMax > 0 ? o.failMax : 5;
        var stopOn = Array.isArray(o.stopOn) ? o.stopOn : [];
        var runHidden = o.hidden === 'run';
        var timer = null, inflight = false, again = false, stopped = true, fails = 0, last, lastAt = 0, seq = 0;
        var api = { running: false, now: now, stop: function () { halt('manual'); }, resume: resume };

        function period() {
            var p = typeof o.every === 'function' ? o.every(last) : o.every;
            return p > 0 ? p : 10000;
        }
        function schedule(ms) {
            clearTimeout(timer);
            timer = stopped ? null : setTimeout(tick, ms == null ? period() : ms);
        }
        function tick() {
            timer = null;
            if (stopped) return;
            if (inflight) { again = true; return; }
            if (!runHidden && document.hidden) return;          // 다시 보이면 onVisible 이 깨움
            if (o.skip && o.skip()) { schedule(); return; }
            inflight = true; again = false; lastAt = Date.now();
            var my = ++seq, p;
            try { p = Promise.resolve(o.run()); } catch (e) { p = Promise.reject(e); }
            p.then(function (r) {
                if (typeof Response !== 'undefined' && r instanceof Response && !r.ok) {
                    var e = new Error('HTTP ' + r.status); e.status = r.status; throw e;
                }
                return r;
            }).then(function (d) {
                inflight = false;
                if (stopped || my !== seq) return;
                fails = 0; last = d;
                try { if (o.onData) o.onData(d); } catch (err) { if (global.console) console.error(err); }
                schedule(again ? 0 : null);
            }, function (e) {
                inflight = false;
                if (stopped || my !== seq) return;
                var st = (e && e.status) || 0;
                if (st === 401) { halt('auth', e); return; }
                if (st && stopOn.indexOf(st) >= 0) { halt('status', e); return; }
                fails++;
                try { if (o.onError) o.onError(e, fails); } catch (err) { if (global.console) console.error(err); }
                if (fails >= failMax) { halt('fail', e); notify(); return; }
                schedule(again ? 0 : null);
            });
        }
        function notify() {
            if (o.failNotice === false || !global.TwToast) return;
            global.TwToast.warning(o.failNotice || NOTICE, { duration: 0, action: { label: '다시 시도', onClick: function (ev) {
                var slot = ev && ev.target && ev.target.closest ? ev.target.closest('.twt-slot') : null;
                var x = slot && slot.querySelector('.twt-close');
                if (x) x.click();                                 // 토스트 닫고 다시 시작
                resume();
            } } });
        }
        function onVisible() {
            if (stopped || runHidden || document.hidden || inflight) return;
            var wait = period() - (Date.now() - lastAt);
            if (wait <= 0) { clearTimeout(timer); tick(); } else if (!timer) schedule(wait);
        }
        function onHide(ev) { if (ev && ev.persisted) { clearTimeout(timer); timer = null; } }
        function onShow(ev) { if (ev && ev.persisted && !stopped) { clearTimeout(timer); tick(); } }
        function attach(on) {
            var f = on ? 'addEventListener' : 'removeEventListener';
            document[f]('visibilitychange', onVisible);
            global[f]('pagehide', onHide);
            global[f]('pageshow', onShow);
        }
        function halt(why, e) {
            if (stopped) return;
            stopped = true; api.running = false; seq++;
            clearTimeout(timer); timer = null; inflight = false; again = false;
            attach(false);
            try { if (o.onStop) o.onStop(why, e); } catch (err) { if (global.console) console.error(err); }
        }
        function now() {
            if (stopped) return;
            if (inflight) { again = true; return; }
            clearTimeout(timer); tick();
        }
        function resume() {
            if (!stopped) return;
            stopped = false; api.running = true; fails = 0;
            attach(true);
            schedule(0);
        }

        if (typeof o.run !== 'function') throw new Error('TwPoll.start: run 함수가 필요합니다');
        stopped = false; api.running = true;
        attach(true);
        schedule(o.immediate === false ? null : 0);
        return api;
    }

    global.TwPoll = { start: start };
})(window);

/* 수동 스캔 버튼 TwScan (2026-12-11 사용자 결정 — pkg 상용 버전·보안 취약점 수동 스캔을 공통으로)
 *   정기 작업(cron 수집·스캔·동기화)과 같은 작업을 관리자가 지금 한 번 돌리는 버튼. 서버가 관리자 권한을 다시 검사한다
 *   마크업(관리자에게만 렌더, 상단 버튼 묶음 윗줄 엑셀 왼쪽):
 *     <button type="button" class="btn btn-outline-danger btn-sm" id="twScanBtn" title="<정기 작업 이름>을 지금 실행합니다">
 *       <i class="bi bi-arrow-repeat"></i> <span>수동 스캔</span></button>
 *   TwScan.bind(btn, {
 *       url: '/api/scan',                 // POST → {success:true} | {success:false, error}(409 = 이미 진행 중)
 *       message: '확인창 본문',            // 무엇을·어떤 주기 작업을·얼마나 걸리는지
 *       title: '수동 스캔', confirmText: '스캔 시작',
 *       status: '/api/collecting',        // (선택) GET → {collecting, started_at, now, ok}. 주면 TwScan 이 끝날 때까지 5초마다 확인
 *                                         //   ok = 끝난 실행의 성공 여부(true 성공 알림 / false 오류 알림 / 없거나 null 이면 결과를 모르는 것으로 보고 중립 알림)
 *       onStarted: function () {},        // (선택) 시작 직후 — 화면의 수집 중 감시를 바로 깨울 때
 *       onDone: function () {}            // (선택, status 모드) 끝났을 때 — 표 다시 불러오기·새로고침
 *   })
 *   TwScan.busy(btn, true|false)          // 화면 자체 수집 감시(TwCollecting 폴링)가 버튼을 '수집 중…' 잠금/해제
 *   - 처음 붙일 때 status 가 있으면 한 번 물어 이미 수집 중이면 잠근 채 감시를 이어 간다
 *   - 시작 뒤 40초(Secondary 대기 30초 + 기동)는 잠금이 아직 안 잡혀도 끝난 것으로 보지 않는다
 */
(function (global) {
    'use strict';
    if (global.TwScan) return;
    var GRACE_MS = 40000, BUSY_MS = 5000, FAIL_MAX = 5;

    function busy(btn, on) {
        if (!btn) return;
        if (!btn.__twScanIdle) btn.__twScanIdle = btn.innerHTML;
        if (on) {
            if (btn.getAttribute('aria-busy') === 'true') return;
            btn.setAttribute('aria-busy', 'true');
            btn.disabled = true;
            btn.innerHTML = '<span class="tw-busy-spin" aria-hidden="true"></span> <span>수집 중…</span>';
        } else {
            if (btn.getAttribute('aria-busy') !== 'true') return;
            btn.removeAttribute('aria-busy');
            btn.disabled = false;
            btn.innerHTML = btn.__twScanIdle;
        }
    }

    function toast(kind, msg) { if (global.TwToast) global.TwToast[kind](msg); }

    // 끝남 알림 — onDone 이 바로 새로고침하는 화면에서는 알림이 지워지므로 새로 열린 화면에서 다시 띄운다
    function doneToast(ok) {
        var kind = ok === true ? 'success' : ok === false ? 'error' : 'info';
        var msg = ok === true ? '수동 스캔이 끝났습니다.'
            : ok === false ? '수동 스캔이 실패로 끝났습니다. 화면의 데이터가 최신이 아닐 수 있습니다.'
            : '수동 스캔이 끝났습니다. 결과는 화면에서 확인해 주세요.';
        toast(kind, msg);
        if (!global.TwToast || !global.TwToast.next) return;
        var keep = function () { global.TwToast.next(kind, msg); };
        global.addEventListener('pagehide', keep, { once: true });
        setTimeout(function () { global.removeEventListener('pagehide', keep); }, 3000);
    }

    // 끝날 때까지 BUSY_MS 마다 확인 — TwPoll(2026-12-19): 숨은 탭에서는 멈췄다가 돌아오면 바로 확인
    // 상태 확인 실패: 일시 오류는 다음 주기에 다시, 연속 FAIL_MAX 번이면 감시를 멈추고 알림(버튼이 '수집 중…'에 영영 묶이지 않게)
    // 401(로그인 만료)은 즉시 멈춤 — 로그인 안내 토스트는 공통 로그인 필요 처리가 띄운다
    function watch(btn, o, kickAt) {
        if (btn.__twScanPoll) btn.__twScanPoll.stop();
        btn.__twScanPoll = global.TwPoll.start({
            run: function () {
                return fetch(o.status, { credentials: 'same-origin' }).then(function (r) {
                    if (!r.ok) { var e = new Error('HTTP ' + r.status); e.status = r.status; throw e; }
                    return r.json();
                });
            },
            every: BUSY_MS, immediate: false, failMax: FAIL_MAX, failNotice: false,
            onData: function (res) {
                if (res && res.collecting) { busy(btn, true); return; }
                if (kickAt && Date.now() - kickAt < GRACE_MS) return;
                btn.__twScanPoll.stop();
                busy(btn, false);
                doneToast(res ? res.ok : null);
                if (o.onDone) o.onDone();
            },
            onStop: function (why) {
                if (why === 'manual') return;
                busy(btn, false);
                if (why === 'fail') toast('error', '수동 스캔이 끝났는지 확인하지 못했습니다. 잠시 후 화면을 새로고침해 주세요.');
            }
        });
    }

    function bind(btn, o) {
        if (typeof btn === 'string') btn = document.querySelector(btn);
        if (!btn || btn.__twScanBound) return;
        btn.__twScanBound = true;
        o = o || {};
        btn.__twScanIdle = btn.innerHTML;
        btn.addEventListener('click', async function () {
            if (btn.getAttribute('aria-busy') === 'true') return;
            var ok = global.TwConfirm ? await global.TwConfirm({
                title: o.title || '수동 스캔', message: o.message || '정기 작업을 지금 실행합니다.',
                confirmText: o.confirmText || '스캔 시작'
            }) : true;
            if (!ok) return;
            busy(btn, true);
            var res = null;
            try {
                res = await (await fetch(o.url, { method: 'POST', credentials: 'same-origin',
                    headers: { 'Content-Type': 'application/json' }, body: '{}' })).json();
            } catch (e) { res = null; }
            if (!res || !res.success) {
                busy(btn, false);
                toast('error', (res && res.error) || '수동 스캔을 시작하지 못했습니다. 잠시 후 다시 시도해 주세요.');
                return;
            }
            toast('success', '수동 스캔을 시작했습니다. 끝나면 화면을 새로 불러옵니다.');
            if (o.onStarted) o.onStarted();
            if (o.status) watch(btn, o, Date.now());
        });
        if (o.status) {
            fetch(o.status, { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (res) {
                if (res && res.collecting) { busy(btn, true); watch(btn, o, 0); }
            }).catch(function () { });
        }
    }

    global.TwScan = { bind: bind, busy: busy };
})(window);

/* 체크 드롭다운(복수 선택 필터) — TwCheckMenu (2026-12-13. pkg 빌드 이력·상용 버전·변경 이력이 각자 쓰던 모양을 공통으로)
 *
 *   <div class="dropdown tw-check-menu" data-empty="전체" data-all="RHEL 전체">
 *     <button class="btn btn-outline-secondary btn-sm dropdown-toggle w-100 form-control-sm" type="button"
 *             data-bs-toggle="dropdown" data-bs-auto-close="outside"><span class="tw-check-text">전체</span></button>
 *     <ul class="dropdown-menu">
 *       <li><label class="dropdown-item-text"><input type="checkbox" name="rhel" value="9"> RHEL 9</label></li> ...
 *     </ul>
 *   </div>
 *
 *   버튼 글자: 0개 = data-empty(기본 '전체') · 전부 = data-all(있을 때만) · 1개 = 그 항목 글자 · 여러 개 = 'N개 선택'
 *   체크를 바꾸면 글자를 저절로 맞춘다. JS 로 체크를 바꾼 뒤(TwFilterStore 복원·초기화)는 TwCheckMenu.sync(el) 또는 syncAll()
 *   TwCheckMenu.values(el) → 체크된 value 배열. 저장은 TwFilterStore 가 checkbox name+value 로 한다
 *
 *   선택지가 5개를 넘으면(2026-12-16 사용자 결정 D안) 목록 위에 저절로 붙음 — 서비스 코드 변경 없음
 *     글자 입력칸(친 글자로 항목 거름) · '전체 N / 선택됨 M' 탭 · 'N개 중 M개 선택 · 전체 선택 · 해제' 줄
 *     - 전체 선택·해제는 지금 보이는(걸러진) 항목만, change 는 한 번만 보냄(항목마다 조회가 돌지 않게)
 *     - 열 때 고른 항목을 위로 올림(원래 순서는 data-tw-ord 로 기억), 닫으면 입력·탭을 처음으로
 *     - 서비스가 목록을 다시 그려도(innerHTML) 감시해 다시 붙임. 입력칸은 id·name 이 없어 필터 기억(TwFilterStore)에 안 들어감
 *   OS 구분(2026-12-18): 루트에 data-tw-os 를 붙이면 항목 글자를 TwFmt.os 모양(아이콘+글자 색)으로 꾸밈 — 서비스 코드 변경 없음
 *     <div class="dropdown tw-check-menu" data-empty="OS 구분" data-tw-os> … <li><label class="dropdown-item-text"><input type="checkbox" value="Linux">Linux</label></li>
 *   서비스 표시 함수로 꾸미기(12-18): data-tw-fmt="전역함수이름" — 값 글자를 받아 HTML 을 돌려주는 함수(예: server divisionPill → 형상 구분 아이콘+색)
 *     - 나중에 그린 항목(innerHTML·appendChild)도 저절로 꾸밈. value·체크·필터 기억·검색은 그대로(검색은 꾸민 표시 글자 기준)
 *     - 버튼 글자: 1~2개 = 고른 항목을 같은 모양으로 쉼표 연결, 3개 이상 = 'N개 선택', 0개·전부(data-all)는 위 규칙 그대로
 *   모달 안(12-18): 목록을 화면 기준(Popper strategy fixed)으로 띄워 스크롤 모달 본문에 잘리지 않음 — 서비스 코드 변경 없음
 *   키보드(2026-12-16, 모든 체크 드롭다운): 입력칸·버튼에서 ↓ = 첫 항목, 항목에서 ↑↓ = 이동(맨 위에서 ↑ = 입력칸),
 *     스페이스 = 체크/해제(브라우저 기본), 엔터 = 완료(메뉴 닫고 버튼으로), Esc = 닫기(Bootstrap)
 */
(function (global) {
    'use strict';
    if (global.TwCheckMenu) return;
    var LIMIT = 5;   // 이 개수를 넘으면 검색·탭·전체 선택 줄

    function root(el) {
        if (typeof el === 'string') el = document.querySelector(el);
        return el && el.closest ? (el.classList.contains('tw-check-menu') ? el : el.closest('.tw-check-menu')) : null;
    }
    // 항목 = 메뉴 안 checkbox. 서비스가 숨긴 항목(hidden·d-none — 다른 대상용 등)은 세지도 고르지도 않음
    function itemOf(b) { return b.closest('li') || b.closest('label') || b; }
    function boxes(r) {
        return Array.prototype.slice.call(r.querySelectorAll('input[type="checkbox"]'))
            .filter(function (b) { var it = itemOf(b); return !b.closest('.tw-cm-head') && !it.hidden && !it.classList.contains('d-none'); });
    }
    function labelOf(b) { return ((b.closest('label') || b).textContent || '').replace(/\s+/g, ' ').trim() || b.value; }

    // 항목 꾸미기 — data-tw-os(=TwFmt.os) 또는 data-tw-fmt="전역 함수 이름"(예: divisionPill, 값 → HTML). 이미 꾸민 항목은 건너뜀
    function fmtOf(r) {
        if (r.hasAttribute('data-tw-os')) return global.TwFmt && typeof global.TwFmt.os === 'function' ? global.TwFmt.os : null;
        var n = r.getAttribute('data-tw-fmt'), f = n && global[n];
        return typeof f === 'function' ? f : null;
    }
    function decorate(r) {
        var f = fmtOf(r);
        if (!f) return;
        boxes(r).forEach(function (b) {
            var lab = b.closest('label');
            if (!lab || lab.querySelector('.tw-fmt-out')) return;
            var nodes = Array.prototype.filter.call(lab.childNodes, function (n) { return n !== b && !(n.nodeType === 1 && n.querySelector('input')); });
            var txt = nodes.map(function (n) { return n.textContent; }).join('').replace(/\s+/g, ' ').trim() || b.value;   // 템플릿 줄바꿈 공백 정리('VNF\n  VM')
            if (!txt) return;
            nodes.forEach(function (n) { lab.removeChild(n); });
            lab.insertAdjacentHTML('beforeend', '<span class="tw-fmt-out">' + f(txt) + '</span>');
        });
    }

    function sync(el) {
        var r = root(el);
        if (!r) return;
        var all = boxes(r), on = all.filter(function (b) { return b.checked; });
        var t = r.querySelector('.tw-check-text');
        if (t) {
            var html = null, fmt = fmtOf(r);   // 꾸미기(data-tw-os·data-tw-fmt) 1~2개는 같은 모양
            if (!on.length) t.textContent = r.getAttribute('data-empty') || '전체';
            else if (on.length === all.length && r.hasAttribute('data-all')) t.textContent = r.getAttribute('data-all');
            else if (fmt && on.length <= 2) html = '<span class="tw-fmt-out">' + on.map(function (b) { return fmt(labelOf(b)); }).join(', ') + '</span>';
            else if (on.length === 1) t.textContent = labelOf(on[0]);
            else t.textContent = on.length + '개 선택';
            if (html !== null && t.innerHTML !== html) t.innerHTML = html;   // 같으면 건드리지 않음(감시 반복 방지)
        }
        if (r._twCm) refresh(r);
    }
    function syncAll() { Array.prototype.forEach.call(document.querySelectorAll('.tw-check-menu'), sync); }
    function values(el) {
        var r = root(el);
        return r ? boxes(r).filter(function (b) { return b.checked; }).map(function (b) { return b.value; }) : [];
    }

    /* ── 5개 초과: 검색·탭·전체 선택 줄 ── */
    function menuOf(r) { return r.querySelector('.dropdown-menu'); }

    function ensure(r) {
        var menu = menuOf(r);
        if (!menu) return;
        var all = boxes(r);
        var head = menu.querySelector(':scope > .tw-cm-head');
        if (all.length <= LIMIT) {
            if (head) { head.remove(); menu.classList.remove('tw-cm-big'); }
            var em0 = menu.querySelector(':scope > .tw-cm-empty');
            if (em0) em0.remove();
            all.forEach(function (b) { itemOf(b).classList.remove('tw-cm-hide'); });
            r._twCm = null;
            return;
        }
        all.forEach(function (b, i) { var it = itemOf(b); if (!it.hasAttribute('data-tw-ord')) it.setAttribute('data-tw-ord', String(i)); });
        if (!r._twCm) r._twCm = { q: '', tab: 'all' };
        if (!head) {
            head = document.createElement(menu.tagName === 'UL' ? 'li' : 'div');
            head.className = 'tw-cm-head';
            head.innerHTML =
                '<div class="tw-cm-search"><i class="bi bi-search"></i>' +
                '<input type="text" class="form-control form-control-sm" autocomplete="off" placeholder="검색"></div>' +
                '<div class="tw-cm-tabs"><button type="button" data-tw-tab="all" class="on"></button><button type="button" data-tw-tab="sel"></button></div>' +
                '<div class="tw-cm-bar"><span class="tw-cm-count"></span>' +
                '<span><button type="button" data-tw-act="all">전체 선택</button> · <button type="button" data-tw-act="none">해제</button></span></div>';
            menu.insertBefore(head, menu.firstChild);
            menu.classList.add('tw-cm-big');
            var inp = head.querySelector('input');
            // 입력칸의 input·change 가 필터 줄(서비스 조회·필터 기억)로 번지지 않게
            ['input', 'change', 'keyup'].forEach(function (ev) {
                inp.addEventListener(ev, function (e) {
                    e.stopPropagation();
                    if (ev === 'input') { r._twCm.q = inp.value.trim(); refresh(r); }
                });
            });
            inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') e.preventDefault(); });
            head.addEventListener('click', function (e) {
                var btn = e.target.closest('button');
                if (!btn) return;
                e.preventDefault();
                if (btn.hasAttribute('data-tw-tab')) { r._twCm.tab = btn.getAttribute('data-tw-tab'); refresh(r); return; }
                var on = btn.getAttribute('data-tw-act') === 'all', last = null;
                visible(r).forEach(function (b) { if (!b.disabled && b.checked !== on) { b.checked = on; last = b; } });   // 막힌(disabled) 항목은 그대로
                if (last) last.dispatchEvent(new Event('change', { bubbles: true }));   // 한 번만 — 서비스 조회가 항목 수만큼 돌지 않게
                else refresh(r);
            });
        }
        // 안내 글자: data-search-placeholder > 위 이름표 + ' 검색' > 버튼 기본 글자(data-empty, '전체' 아니면) + ' 검색' > '검색'
        var ph = r.getAttribute('data-search-placeholder');
        if (!ph) {
            var lab = r.parentElement && r.parentElement.querySelector(':scope > label');
            var emp = r.getAttribute('data-empty');
            ph = lab ? lab.textContent.trim() + ' 검색' : (emp && emp !== '전체' ? emp + ' 검색' : '검색');
        }
        head.querySelector('input').placeholder = ph;
        refresh(r);
    }

    function matches(r, b) {
        var st = r._twCm;
        if (st.tab === 'sel' && !b.checked) return false;
        return global.TwMatch(labelOf(b), st.q);
    }
    function visible(r) { return boxes(r).filter(function (b) { return matches(r, b); }); }

    function refresh(r) {
        var st = r._twCm, menu = menuOf(r);
        if (!st || !menu) return;
        var all = boxes(r), shown = 0, on = 0;
        all.forEach(function (b) {
            var ok = matches(r, b);
            itemOf(b).classList.toggle('tw-cm-hide', !ok);
            if (ok) shown++;
            if (b.checked) on++;
        });
        var head = menu.querySelector(':scope > .tw-cm-head');
        if (head) {
            var tabs = head.querySelectorAll('[data-tw-tab]');
            tabs[0].textContent = '전체 ' + all.length;
            tabs[1].textContent = '선택됨 ' + on;
            Array.prototype.forEach.call(tabs, function (t) { t.classList.toggle('on', t.getAttribute('data-tw-tab') === st.tab); });
            head.querySelector('.tw-cm-count').textContent = (st.q || st.tab === 'sel') ? shown + ' / ' + all.length + '개' : all.length + '개 중 ' + on + '개 선택';
        }
        var em = menu.querySelector(':scope > .tw-cm-empty');
        if (!shown) {
            if (!em) {
                em = document.createElement(menu.tagName === 'UL' ? 'li' : 'div');
                em.className = 'tw-cm-empty';
                menu.appendChild(em);
            }
            em.textContent = st.tab === 'sel' && !st.q ? '고른 항목이 없습니다' : '맞는 항목이 없습니다';
        } else if (em) em.remove();
    }

    // 열 때: 고른 항목을 위로(그 안·나머지는 원래 순서) + 입력칸에 바로 입력
    function lift(r) {
        var all = boxes(r);
        if (!all.length) return;
        var parent = itemOf(all[0]).parentNode;
        var items = all.map(function (b) { return { el: itemOf(b), on: b.checked, ord: +(itemOf(b).getAttribute('data-tw-ord') || 0) }; })
            .filter(function (x) { return x.el.parentNode === parent; });
        items.sort(function (a, b) { return (b.on - a.on) || (a.ord - b.ord); });
        r._twCmMoving = true;
        items.forEach(function (x) { parent.appendChild(x.el); });
        var em = parent.querySelector(':scope > .tw-cm-empty');
        if (em) parent.appendChild(em);
        setTimeout(function () { r._twCmMoving = false; }, 0);   // 감시 콜백(마이크로태스크)이 지난 뒤 풂
    }
    // 모달 안 체크 드롭다운 — 목록을 화면 기준(fixed)으로 띄워 모달 본문 스크롤 영역(.modal-dialog-scrollable)에
    //   잘리지 않게 한다. 드롭다운 인스턴스가 이미 만들어진 뒤일 수 있어(data-bs-popper-config 는 생성 때만 읽힘)
    //   열기 직전(show — Bootstrap 은 이 이벤트 뒤에 Popper 를 새로 만든다) 인스턴스 설정의 popperConfig 를 바꾼다.
    //   fixed 면 공통 CSS 의 min-width:100% 가 화면 폭이 되므로 버튼 폭으로 맞춘다(서비스 코드 변경 없음)
    document.addEventListener('show.bs.dropdown', function (e) {
        var t = e.target;
        if (!t || !t.closest || !t.closest('.modal') || !t.closest('.tw-check-menu')) return;
        var inst = global.bootstrap && global.bootstrap.Dropdown && global.bootstrap.Dropdown.getInstance(t);
        if (inst && inst._config) inst._config.popperConfig = { strategy: 'fixed' };
        var m = t.parentNode.querySelector('.dropdown-menu');
        if (m) m.style.minWidth = Math.max(t.getBoundingClientRect().width, m.classList.contains('tw-cm-big') ? 240 : 0) + 'px';
    });
    document.addEventListener('shown.bs.dropdown', function (e) {
        var r = root(e.target);
        if (!r || !r._twCm) return;
        lift(r);
        var inp = r.querySelector('.tw-cm-head input');
        if (inp) inp.focus();
    });
    document.addEventListener('hidden.bs.dropdown', function (e) {
        var r = root(e.target);
        if (!r || !r._twCm) return;
        r._twCm.q = ''; r._twCm.tab = 'all';
        var inp = r.querySelector('.tw-cm-head input');
        if (inp) inp.value = '';
        refresh(r);
    });

    document.addEventListener('change', function (e) {
        if (e.target && e.target.type === 'checkbox' && e.target.closest('.tw-check-menu') && !e.target.closest('.tw-cm-head')) sync(e.target);
    });

    // 키보드 — 화살표로 항목 이동, 스페이스로 체크(기본 동작), 엔터로 완료
    function focusBox(b) {
        b.focus({ preventScroll: true });
        itemOf(b).scrollIntoView({ block: 'nearest' });   // 위 검색 머리에 가리지 않게 scroll-margin-top(css)
    }
    // window 캡처 — Bootstrap 은 드롭다운 버튼의 ↑↓ 를 document 캡처 단계에서 받아 전파를 끊으므로 그보다 먼저 받는다
    global.addEventListener('keydown', function (e) {
        var r = root(e.target);
        if (!r) return;
        var menu = menuOf(r);
        if (!menu || !menu.classList.contains('show')) return;
        var t = e.target, k = e.key;
        var toggle = r.querySelector('[data-bs-toggle="dropdown"]');
        var inp = menu.querySelector('.tw-cm-head input');
        var list = boxes(r).filter(function (b) { return !b.disabled && !itemOf(b).classList.contains('tw-cm-hide'); });
        var isBox = t.type === 'checkbox' && list.indexOf(t) >= 0;
        var isTop = t === inp || t === toggle;
        if (k === 'ArrowDown' || k === 'ArrowUp') {
            if (!isBox && !isTop) return;
            e.preventDefault();
            if (!list.length) return;
            var i = isBox ? list.indexOf(t) : -1;
            var ni = k === 'ArrowDown' ? Math.min(i + 1, list.length - 1) : i - 1;
            if (ni < 0) { if (isBox) (inp || toggle).focus(); return; }
            focusBox(list[ni]);
        } else if (k === 'Enter' && (isBox || t === inp)) {
            e.preventDefault();
            if (global.bootstrap && toggle) global.bootstrap.Dropdown.getOrCreateInstance(toggle).hide();
            if (toggle) toggle.focus();
        }
    }, true);

    // 처음 + 서비스가 항목을 그리거나 다시 그릴 때(데이터로 만드는 목록) 붙이기
    var pending = false;
    function scan() {
        pending = false;
        Array.prototype.forEach.call(document.querySelectorAll('.tw-check-menu'), function (r) { decorate(r); ensure(r); sync(r); });
    }
    function start() {
        scan();
        new MutationObserver(function (list) {
            if (pending) return;
            for (var i = 0; i < list.length; i++) {
                var m = list[i], t = m.target;
                if (!(t.closest && t.closest('.tw-check-menu'))) {
                    // 체크 드롭다운이 통째로 새로 생긴 경우
                    var added = Array.prototype.some.call(m.addedNodes, function (n) { return n.nodeType === 1 && (n.matches('.tw-check-menu, .tw-check-menu *') || n.querySelector('.tw-check-menu')); });
                    if (!added) continue;
                } else {
                    var r = root(t);
                    if (r && r._twCmMoving) continue;
                    // 항목(요소)이 들어오거나 빠진 경우만 — 글자 바뀜(버튼 글자·탭 숫자)과 우리가 붙인 머리·빈 줄은 무시(무한 반복 방지)
                    // OS 구분 꾸밈(.tw-os)·버튼 글자(.tw-check-text) 안 바뀜도 무시
                    var isItem = function (n) { return n.nodeType === 1 && !n.classList.contains('tw-cm-head') && !n.classList.contains('tw-cm-empty') && !n.classList.contains('tw-os') && !n.classList.contains('tw-fmt-out') && !(n.closest && n.closest('.tw-cm-head, .tw-fmt-out')); };
                    if (t.closest('.tw-cm-head') || t.closest('.tw-check-text') ||
                        !(Array.prototype.some.call(m.addedNodes, isItem) || Array.prototype.some.call(m.removedNodes, isItem))) continue;
                }
                pending = true;
                (global.queueMicrotask || setTimeout)(scan);
                return;
            }
        }).observe(document.body, { childList: true, subtree: true });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();

    global.TwCheckMenu = { sync: sync, syncAll: syncAll, values: values };
})(window);

/* 표 칸 '…' 즉시 툴팁 (2026-12-14 사용자 결정, 전 서비스 공통)
 *   모든 표의 td·th 에서 글자가 잘려 '…' 로 보이는 요소(칸 자체 또는 칸 안 말줄임 요소)에
 *   마우스를 올리면 지연 없이 전체 글자를 말풍선으로 보여 준다. 안 잘린 칸은 아무것도 안 함.
 *   - 잘린 요소나 그 위(칸까지)에 title 이 있으면 그 글자를 쓰고, 올려 둔 동안만 title 을 떼어 브라우저 기본 말풍선이 겹치지 않게 함
 *   - 입력칸·Bootstrap 말풍선(data-bs-toggle="tooltip")이 걸린 칸, 불러오는 중·빈 상태 행(.tw-state-row), data-tw-notip 을 단 표·칸은 제외
 */
(function (global) {
    if (global.__twCellTip) return;
    global.__twCellTip = true;
    var tip = null, curCell = null, curEl = null, curTitled = null;

    function clippedIn(target, cell) {
        for (var el = target; el && el.nodeType === 1 && cell.contains(el); el = el.parentElement) {
            if (el.scrollWidth > el.clientWidth + 1 && /^(hidden|clip)$/.test(getComputedStyle(el).overflowX)) return el;
        }
        return null;
    }
    function hide() {
        if (tip) tip.hidden = true;
        if (curTitled) {
            curTitled.setAttribute('title', curTitled.getAttribute('data-tw-tip-title'));
            curTitled.removeAttribute('data-tw-tip-title');
        }
        curCell = curEl = curTitled = null;
    }
    function show(cell, el) {
        // 잘린 요소나 그 위(칸까지)에 title 이 있으면 그 글자(예: 복사 칸의 전체 값)를 쓰고, 올려 둔 동안 떼어 기본 말풍선이 겹치지 않게
        var titled = el.closest('[title]');
        if (titled && !cell.contains(titled)) titled = null;
        var text = (titled && titled.getAttribute('title')) || (el.innerText || el.textContent || '');
        text = text.replace(/[ \t]+/g, ' ').trim();
        if (!text) return;
        if (titled) { titled.setAttribute('data-tw-tip-title', titled.getAttribute('title')); titled.removeAttribute('title'); curTitled = titled; }
        if (!tip) { tip = document.createElement('div'); tip.className = 'tw-cell-tip'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip); }
        curCell = cell; curEl = el;
        tip.textContent = text;
        tip.hidden = false;
        var r = el.getBoundingClientRect(), t = tip.getBoundingClientRect();
        var top = r.bottom + 6;
        if (top + t.height > window.innerHeight - 4) top = Math.max(4, r.top - t.height - 6);
        tip.style.top = top + 'px';
        tip.style.left = Math.max(8, Math.min(r.left, window.innerWidth - t.width - 8)) + 'px';
    }
    document.addEventListener('mouseover', function (e) {
        var t = e.target;
        var cell = t.closest && t.closest('td, th');
        if (!cell || !cell.closest('table') || cell.closest('[data-tw-notip], .tw-state-row')
            || t.closest('input, textarea, select, [data-bs-toggle="tooltip"]')) { if (curCell) hide(); return; }
        var el = clippedIn(t, cell);
        if (el === curEl) return;
        hide();
        if (el) show(cell, el);
    });
    document.addEventListener('mouseout', function (e) {
        if (curCell && !(e.relatedTarget && curCell.contains(e.relatedTarget))) hide();
    });
    // 키보드(2026-12-19 접근성) — Tab 으로 칸(복사 칸·정렬 머리글)에 오면 잘린 글자를 같은 말풍선으로
    document.addEventListener('focusin', function (e) {
        var cell = e.target;
        if (!cell.matches || !cell.matches('td, th') || !cell.closest('table') || cell.closest('[data-tw-notip], .tw-state-row')) return;
        var el = clippedIn(cell, cell);
        if (!el) Array.prototype.some.call(cell.querySelectorAll('*'), function (x) { return (el = clippedIn(x, cell) === x ? x : null); });
        hide();
        if (el) show(cell, el);
    });
    document.addEventListener('focusout', function (e) { if (curCell && e.target === curCell) hide(); });
    window.addEventListener('scroll', function () { if (curCell) hide(); }, true);
    window.addEventListener('blur', function () { if (curCell) hide(); });
})(window);

/* 조직도 부서 필터 TwDeptPicker (2026-12-15 사용자 선택 B안, 전 서비스 공통)
 *   다른 입력칸과 같은 모양의 선택 칸 → 드롭다운(검색칸 + '전체 부서' + 조직도 트리). 단일 선택, 고른 부서의 하위 부서까지 포함
 *   검색하면 트리 대신 상위 경로가 붙은 부서 목록. 선택 칸의 × 는 '전체 부서'로 되돌림
 *
 *   var dp = TwDeptPicker.create({
 *       el: 'deptPicker',            // 선택 칸을 그릴 빈 요소(id 또는 요소)
 *       input: 'filterDept',         // 값을 담는 숨은 입력칸(id 또는 요소) — TwFilterStore 가 이 칸으로 기억
 *       valueBy: 'seq',              // 숨은 칸에 넣을 값: 'seq'(DeptSeq, 기본) | 'name'(DeptName)
 *       load: '/api/departments',    // 주소(응답 배열 또는 {departments:[]}) 또는 Promise 를 돌려주는 함수
 *                                    //   부서: {DeptSeq, DeptName, UppDeptSeq, DispSeq} 평면 목록 또는 children 을 가진 트리
 *       defaultSeq: 70,              // (선택) 숨은 칸이 비었고 복원값도 없을 때 처음 고를 부서
 *       allLabel: '전체 부서',        // (선택)
 *       width: 220,                  // (선택) 선택 칸 폭(px)
 *       multi: true,                 // (선택, 2026-12-28) 여러 부서 고르기 — 체크박스, 고른 뒤에도 목록이 열려 있고 숨은 칸에는 쉼표로 이어 넣음.
 *                                    //   상위 부서를 고르면 하위는 포함된 것으로 표시되고 따로 고를 수 없음
 *       disabled: function (seq) {}, // (선택, multi 만) 고를 수 없는 부서면 까닭(글자), 고를 수 있으면 빈 값
 *       onChange: function (dp) {}   // 사용자가 고르거나 해제했을 때
 *   });
 *   multi 면 dp.selected() 는 배열(없으면 []), dp.set([seq, ...]) 로 고름. seqs()·names() 는 고른 부서 모두의 하위까지
 *   dp.selected()  → {seq, name, path:[상위..이름]} | null(전체)
 *   dp.seqs()      → 고른 부서 + 하위 전체 DeptSeq Set | null(전체)
 *   dp.names()     → 고른 부서 + 하위 전체 부서명 배열 | null(전체)
 *   dp.sync()      → 숨은 칸 값으로 다시 맞춤(TwFilterStore 복원 뒤 onRestore 에서 호출). 호출하면 '복원값 있음'으로 보아 defaultSeq 를 쓰지 않으므로
 *                    defaultSeq 를 쓰는 화면은 onRestore(saved) 의 saved 에 숨은 칸 키(#id)가 있을 때만 부를 것
 *   dp.set(seq) / dp.clear()  → 코드로 고르기·해제(onChange 는 부르지 않음)
 *   dp.ready       → 조직도를 받은 뒤 끝나는 Promise
 *   ★ 검색칸은 id·name 이 없어 TwFilterStore 가 저장하지 않음. 검색 중에는 목록만 다시 그려 한글 입력이 깨지지 않음
 */
(function (global) {
    if (global.TwDeptPicker) return;
    function $(x) { return typeof x === 'string' ? document.getElementById(x) : x; }
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function hl(s, q) {
        if (!q) return esc(s);
        var i = String(s).toLowerCase().indexOf(q.toLowerCase());
        if (i < 0) return esc(s);
        return esc(s.slice(0, i)) + '<mark class="tw-dp-mark">' + esc(s.slice(i, i + q.length)) + '</mark>' + esc(s.slice(i + q.length));
    }

    function create(opts) {
        var box = $(opts.el), hidden = $(opts.input);
        if (!box) return null;
        var byName = opts.valueBy === 'name';
        var allLabel = opts.allLabel || '전체 부서';
        var nodes = {}, roots = [], sel = null, open = false, q = '', exp = {}, loaded = false, restored = false;
        var multi = !!opts.multi, picks = [];   // multi 면 picks 가 고른 부서들, sel 은 그 첫째

        box.classList.add('tw-dp'); if (multi) box.classList.add('is-multi');
        box.innerHTML =
            '<button type="button" class="tw-dp-btn" aria-haspopup="true" aria-expanded="false"' + (opts.width ? ' style="width:' + (+opts.width) + 'px"' : '') + '></button>' +
            '<div class="tw-dp-menu" hidden>' +
            '<div class="tw-dp-search"><i class="bi bi-search"></i><input type="text" class="form-control" placeholder="부서명 검색" autocomplete="off"></div>' +
            '<div class="tw-dp-body"></div>' +
            '<div class="tw-dp-foot"><span>고른 부서의 하위 부서까지 포함</span><span class="tw-dp-count"></span></div>' +
            '</div>';
        var btn = box.querySelector('.tw-dp-btn'), menu = box.querySelector('.tw-dp-menu'),
            search = box.querySelector('.tw-dp-search input'), body = box.querySelector('.tw-dp-body');

        function build(list) {
            nodes = {}; roots = [];
            var flat = [];
            (function walk(arr, parent) {
                (arr || []).forEach(function (d) {
                    if (d == null || d.DeptSeq == null) return;
                    flat.push({ d: d, p: parent });
                    if (d.children && d.children.length) walk(d.children, d.DeptSeq);
                });
            })(list, null);
            flat.forEach(function (x) {
                var d = x.d;
                nodes[d.DeptSeq] = { seq: d.DeptSeq, name: d.DeptName, disp: +d.DispSeq || 0, up: x.p != null ? x.p : d.UppDeptSeq, kids: [] };
            });
            Object.keys(nodes).forEach(function (k) {
                var n = nodes[k], p = n.up != null ? nodes[n.up] : null;
                if (p && p !== n) { p.kids.push(n); n.parent = p; } else roots.push(n);
            });
            var sort = function (a, b) { return a.disp - b.disp || String(a.name).localeCompare(b.name); };
            roots.sort(sort);
            Object.keys(nodes).forEach(function (k) { nodes[k].kids.sort(sort); });
            (function depth(arr, lv) { arr.forEach(function (n) { n.lv = lv; if (lv < 2) exp[n.seq] = true; depth(n.kids, lv + 1); }); })(roots, 0);
        }
        function pathOf(n) { var p = []; for (var x = n; x; x = x.parent) p.unshift(x.name); return p; }
        function count(n) { return n.kids.reduce(function (s, k) { return s + 1 + count(k); }, 0); }
        function desc(n, out) { out.push(n); n.kids.forEach(function (k) { desc(k, out); }); return out; }
        function findByValue(v) {
            if (v == null || v === '') return null;
            if (!byName) return nodes[v] || nodes[+v] || null;
            for (var k in nodes) if (nodes[k].name === v) return nodes[k];
            return null;
        }

        // 여러 개 고르기 — 고른 부서, 상위가 이미 골라져 포함된 부서, 고를 수 없는 까닭
        function isSel(n) { return multi ? picks.indexOf(n) >= 0 : sel === n; }
        function covered(n) { for (var x = n.parent; x; x = x.parent) if (picks.indexOf(x) >= 0) return true; return false; }
        function why(n) { return !multi ? '' : covered(n) ? '상위 부서에 포함됨' : !isSel(n) && opts.disabled && opts.disabled(n.seq) || ''; }
        function mark(n) {   // 줄에 붙일 클래스·속성·체크박스
            var w = why(n);
            return { cls: (isSel(n) ? ' is-sel' : '') + (w ? ' is-off' : ''), attr: w ? ' title="' + esc(w) + '" aria-disabled="true"' : '',
                box: multi ? '<input type="checkbox" class="form-check-input tw-dp-ck" tabindex="-1" aria-hidden="true"' + (isSel(n) || covered(n) ? ' checked' : '') + (w ? ' disabled' : '') + '>' : '' };
        }
        function setPicks(list) {   // 상위가 함께 골라진 부서는 뺀다
            picks = list.filter(function (n, i) { return n && list.indexOf(n) === i; });
            picks = picks.filter(function (n) { return !covered(n); });
            sel = picks[0] || null;
        }
        function fromValue(v) {
            if (!multi) { sel = findByValue(v); return; }
            setPicks(String(v == null ? '' : v).split(',').map(function (x) { return findByValue(x.trim()); }));
        }

        function drawBtn() {
            btn.innerHTML = '<span class="tw-dp-name' + (sel ? '' : ' is-all') + '">' + esc(sel ? sel.name : (hidden && hidden.value && !loaded ? hidden.value : allLabel)) + '</span>' +
                (picks.length > 1 ? '<span class="tw-dp-sub">외 ' + (picks.length - 1) + '</span>' : sel && sel.kids.length ? '<span class="tw-dp-sub">하위 포함</span>' : '') +
                (sel ? '<i class="bi bi-x-circle-fill tw-dp-x" title="' + esc(allLabel) + '로"></i>' : '') +
                '<i class="bi bi-chevron-down tw-dp-ar"></i>';
            btn.title = multi ? picks.map(function (n) { return pathOf(n).join(' › '); }).join('\n') : sel ? pathOf(sel).join(' › ') : '';
            if (multi && loaded) box.querySelector('.tw-dp-count').textContent = picks.length + '개 선택';
            btn.classList.toggle('is-open', open);
            btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        }
        function treeHtml() {
            var html = '';
            (function rec(arr) {
                arr.forEach(function (n) {
                    var has = n.kids.length > 0, ex = !!exp[n.seq], m = mark(n);
                    html += '<div class="tw-dp-node' + m.cls + (has && ex ? ' is-exp' : '') + '" data-seq="' + esc(n.seq) + '" tabindex="-1"' + m.attr + (has ? ' aria-expanded="' + ex + '"' : '') + '>' +
                        '<span class="tw-dp-tg"' + (has ? ' data-tg="1"' : '') + '>' + (has ? '<i class="bi bi-chevron-right"></i>' : '') + '</span>' +
                        m.box + '<span class="tw-dp-nm">' + esc(n.name) + '</span>' + (has ? '<span class="tw-dp-cnt">' + count(n) + '</span>' : '') + '</div>';
                    if (has && ex) { html += '<div class="tw-dp-kids">'; rec(n.kids); html += '</div>'; }
                });
            })(roots);
            return html;
        }
        function drawBody() {
            if (!loaded) { body.innerHTML = '<div class="tw-dp-empty">조직도를 불러오는 중…</div>'; return; }
            var html = '';
            if (q) {
                Object.keys(nodes).map(function (k) { return nodes[k]; })
                    .filter(function (n) { return global.TwMatch(n.name, q); })
                    .sort(function (a, b) { return a.lv - b.lv || a.disp - b.disp; })
                    .forEach(function (n) {
                        var up = pathOf(n).slice(0, -1), m = mark(n);
                        html += '<div class="tw-dp-hit' + m.cls + '" data-seq="' + esc(n.seq) + '" tabindex="-1"' + m.attr + '><div class="tw-dp-hn">' + m.box + hl(n.name, q) + '</div>' +
                            '<div class="tw-dp-hp">' + (up.length ? esc(up.join(' › ')) : '최상위') + '</div></div>';
                    });
                body.innerHTML = html || '<div class="tw-dp-empty">일치하는 부서 없음</div>';
                return;
            }
            if (!multi && sel && sel.parent) html += '<div class="tw-dp-path">' + esc(pathOf(sel).slice(0, -1).join(' › ')) + ' › <b>' + esc(sel.name) + '</b></div>';
            if (!multi) html += '<div class="tw-dp-all' + (sel ? '' : ' is-sel') + '" data-all="1" tabindex="-1"><i class="bi bi-diagram-3"></i> ' + esc(allLabel) + '</div>';
            html += '<div class="tw-dp-tree">' + (roots.length ? treeHtml() : '<div class="tw-dp-empty">부서 정보 없음</div>') + '</div>';
            body.innerHTML = html;
            var cur = body.querySelector('.tw-dp-node.is-sel');
            if (cur && !multi) { var t = body.querySelector('.tw-dp-tree'); if (t) t.scrollTop = cur.offsetTop - t.offsetTop - 60; }
        }
        function setOpen(v) {
            open = v; menu.hidden = !v; q = ''; search.value = '';
            if (v) {
                (multi ? picks : sel ? [sel] : []).forEach(function (n) { for (var x = n.parent; x; x = x.parent) exp[x.seq] = true; });   // 고른 부서가 보이게 상위를 펼침
                drawBody(); search.focus();
            }
            drawBtn();
        }
        function writeHidden() {
            if (!hidden) return;
            hidden.value = (multi ? picks : sel ? [sel] : []).map(function (n) { return byName ? n.name : n.seq; }).join(',');
            hidden.dispatchEvent(new Event('change', { bubbles: true }));
        }
        function toggle(n) {   // 여러 개 고르기 — 목록을 연 채로 그 줄만 바꾼다
            if (why(n)) return;
            setPicks(isSel(n) ? picks.filter(function (x) { return x !== n; }) : picks.concat(n));
            writeHidden();
            var top = body.scrollTop;
            drawBody(); drawBtn();
            body.scrollTop = top;
            if (opts.onChange) opts.onChange(api);
        }
        function pick(n, user) {
            if (multi && n) { toggle(n); return; }
            picks = [];
            sel = n || null;
            writeHidden();
            setOpen(false);
            if (user && opts.onChange) opts.onChange(api);
        }

        btn.addEventListener('click', function (e) {
            if (e.target.closest('.tw-dp-x')) { e.stopPropagation(); pick(null, true); return; }
            setOpen(!open);
        });
        search.addEventListener('input', function () { q = search.value.trim(); drawBody(); });
        search.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') { e.preventDefault(); var f = body.querySelector('[data-seq]'); if (q && f) pick(nodes[f.dataset.seq], true); }
            else if (e.key === 'ArrowDown' && !e.isComposing) { var f1 = items()[0]; if (f1) { e.preventDefault(); f1.focus(); } }
        });
        // 키보드(2026-12-19 접근성) — 검색칸 ↓ 로 목록에 들어와 ↑↓ 이동, → 펼치기·← 접기, Enter·Space 고르기(맨 위에서 ↑ = 검색칸)
        function items() { return Array.prototype.slice.call(body.querySelectorAll('[data-seq], [data-all]')); }
        body.addEventListener('keydown', function (e) {
            var it = e.target.closest && e.target.closest('[data-seq], [data-all]');
            if (!it || e.isComposing) return;
            var k = e.key, list = items(), i = list.indexOf(it);
            if (k === 'ArrowDown' || k === 'ArrowUp') {
                e.preventDefault();
                var nx = list[i + (k === 'ArrowDown' ? 1 : -1)];
                if (nx) { nx.focus(); nx.scrollIntoView({ block: 'nearest' }); } else if (k === 'ArrowUp') search.focus();
            } else if (k === 'Enter' || k === ' ') {
                e.preventDefault();
                pick(it.hasAttribute('data-all') ? null : nodes[it.dataset.seq], true);
                if (multi) { if (items()[i]) items()[i].focus(); } else btn.focus();
            } else if ((k === 'ArrowRight' || k === 'ArrowLeft') && it.classList.contains('tw-dp-node') && it.querySelector('[data-tg]')) {
                e.preventDefault();
                var s = it.dataset.seq, want = k === 'ArrowRight';
                if (!!exp[s] === want) return;
                exp[s] = want; drawBody();
                items().some(function (x) { if (x.dataset.seq === s) { x.focus(); return true; } return false; });
            }
        });
        body.addEventListener('click', function (e) {
            var tg = e.target.closest('[data-tg]');
            if (tg) { var s = tg.parentElement.dataset.seq; exp[s] = !exp[s]; drawBody(); return; }
            if (e.target.closest('[data-all]')) { pick(null, true); return; }
            var it = e.target.closest('[data-seq]');
            if (it) { if (multi) e.preventDefault(); pick(nodes[it.dataset.seq], true); }
        });
        document.addEventListener('mousedown', function (e) { if (open && !box.contains(e.target)) setOpen(false); });
        document.addEventListener('keydown', function (e) { if (open && e.key === 'Escape') { setOpen(false); btn.focus(); } });

        function under() { return (multi ? picks : [sel]).reduce(function (out, n) { return desc(n, out); }, []); }

        var api = {
            selected: function () {
                var one = function (n) { return { seq: n.seq, name: n.name, path: pathOf(n) }; };
                return multi ? picks.map(one) : sel ? one(sel) : null;
            },
            seqs: function () { return sel ? new Set(under().map(function (n) { return n.seq; })) : null; },
            names: function () { return sel ? under().map(function (n) { return n.name; }) : null; },
            sync: function () { restored = true; if (loaded) { fromValue(hidden && hidden.value); if (hidden && hidden.value && !sel) hidden.value = ''; } drawBtn(); },
            set: function (seq) { if (multi) setPicks([].concat(seq == null ? [] : seq).map(function (x) { return nodes[x]; })); else sel = nodes[seq] || null; writeHidden(); drawBtn(); },
            clear: function () { picks = []; sel = null; writeHidden(); drawBtn(); }
        };

        drawBtn();
        var src = typeof opts.load === 'function' ? opts.load() : fetch(opts.load, { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
        api.ready = Promise.resolve(src).then(function (data) {
            build(Array.isArray(data) ? data : (data && (data.departments || data.data)) || []);
            loaded = true;
            box.querySelector('.tw-dp-count').textContent = Object.keys(nodes).length + '개 부서';
            var v = hidden ? hidden.value : '';
            fromValue(v);
            if (v && !sel && hidden) hidden.value = '';                       // 없어진 부서(조직개편)는 버림
            if (!sel && !v && !restored && opts.defaultSeq != null && nodes[opts.defaultSeq]) { sel = nodes[opts.defaultSeq]; picks = multi ? [sel] : []; writeHidden(); }
            drawBtn(); if (open) drawBody();
            return api;
        }).catch(function (err) {
            loaded = true; drawBtn();
            body.innerHTML = '<div class="tw-dp-empty">조직도를 불러오지 못했습니다.</div>';
            if (global.TwToast) TwToast.error('조직도를 불러오지 못했습니다.');
            throw err;
        });
        api.ready.catch(function () {});
        return api;
    }
    global.TwDeptPicker = { create: create };
})(window);

/* 날짜 칸 공통 달력 TwDate (2026-12-15 사용자 선택 A안, 전 서비스 공통)
 *   화면의 모든 <input type="date"> 를 자동으로 flatpickr(한국어) 달력으로 바꾼다. 서비스 코드는 바꿀 것 없음
 *   - 값은 그대로 'YYYY-MM-DD'. input.value 읽기·쓰기, change 이벤트, min·max 속성(나중에 바꿔도) 그대로 동작
 *   - 칸에 직접 입력 가능: 20261201 · 2026.12.01 · 2026-12-01 · 2026/12/1 모두 인식. 연도 두 자리(260101 · 26.1.1)는 2000년대(2026-01-01),
 *     월·일만(0101 · 1.1 · 12/25)은 올해, 일만(01 · 1)은 올해 이번 달
 *   - 일요일 빨강·토요일 파랑, 오늘 테두리, 아래 '오늘'·'지우기'(required 칸은 '오늘'만)
 *   - 바뀐 칸은 type="text" + data-tw-date. TwFilterStore 는 이 칸도 날짜로 보고 저장하지 않음
 *   - 제외: data-tw-native 를 단 칸(브라우저 기본 달력 유지)
 *   - 나중에 생기는 날짜 칸(표 편집·모달 등)도 자동으로 바꿈. 라이브러리는 처음 쓸 때 CDN 에서 불러옴
 */
(function (global) {
    if (global.TwDate) return;
    var FP = 'https://cdn.jsdelivr.net/npm/flatpickr@4.6.13/dist/';
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var ymd = function (d) { return d ? d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) : ''; };
    function parse(s) {
        var m = /^\s*(\d{4})[-.\/ ]?(\d{1,2})[-.\/ ]?(\d{1,2})\s*$/.exec(s || '');
        // 연도 두 자리는 2000년대: 숫자 여섯 자리(260101)는 언제나 YYMMDD(위 식이 2612-3-1 처럼 읽지 않게), 26.1.1 · 26-01-01 은 위 식이 못 읽을 때
        if (!m || /^\s*\d{6}\s*$/.test(s)) {
            var yy = /^\s*(\d{2})(?:(\d{2})(\d{2})|[-.\/ ](\d{1,2})[-.\/ ](\d{1,2}))\s*$/.exec(s || '');
            if (yy) m = [null, 2000 + +yy[1], yy[2] || yy[4], yy[3] || yy[5]];
        }
        // 연도 없이 월·일만(0101 · 1.1 · 01-01 · 12/25)이면 올해, 일만(1 · 01)이면 올해 이번 달(2026-12-25)
        if (!m) {
            var now = new Date();
            var md = /^\s*(?:(\d{2})(\d{2})|(\d{1,2})[-.\/ ](\d{1,2}))\s*$/.exec(s || '');
            var dd = /^\s*(\d{1,2})\s*$/.exec(s || '');
            if (md) m = [null, now.getFullYear(), md[1] || md[3], md[2] || md[4]];
            else if (dd) m = [null, now.getFullYear(), now.getMonth() + 1, dd[1]];
            else return null;
        }
        var d = new Date(+m[1], +m[2] - 1, +m[3]);
        return d.getMonth() === +m[2] - 1 ? d : null;
    }
    var loading = null;
    function load() {
        if (global.flatpickr && global.flatpickr.l10ns && global.flatpickr.l10ns.ko) return Promise.resolve();
        if (loading) return loading;
        var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = FP + 'flatpickr.min.css';
        document.head.insertBefore(css, document.head.firstChild);   // 공통 ui v1.css 다듬기가 뒤에서 이기도록 맨 앞
        var js = function (src) { return new Promise(function (ok, ng) { var t = document.createElement('script'); t.src = src; t.onload = ok; t.onerror = ng; document.head.appendChild(t); }); };
        loading = (global.flatpickr ? Promise.resolve() : js(FP + 'flatpickr.min.js')).then(function () { return js(FP + 'l10n/ko.js'); });
        return loading;
    }
    var valueDesc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');

    function enhance(input) {
        if (input._twDate || input.hasAttribute('data-tw-native') || input.type !== 'date') return;
        input._twDate = true;
        var v = input.value;
        input.type = 'text';
        input.setAttribute('data-tw-date', '');
        input.setAttribute('autocomplete', 'off');
        if (!input.placeholder) input.placeholder = 'YYYY-MM-DD';
        valueDesc.set.call(input, v);
        var fp = global.flatpickr(input, {
            locale: 'ko', dateFormat: 'Y-m-d', allowInput: true, disableMobile: true, monthSelectorType: 'static',
            defaultDate: parse(v) || null,
            minDate: parse(input.min) || null, maxDate: parse(input.max) || null,
            parseDate: function (s) { return parse(s); },
            onDayCreate: function (a, b, f, el) { var w = el.dateObj.getDay(); if (w === 0) el.classList.add('tw-sun'); if (w === 6) el.classList.add('tw-sat'); },
            onOpen: function (a, b, f) {
                var d = parse(valueDesc.get.call(input)); if (d) f.setDate(d, false); else f.clear(false);
                Promise.resolve().then(function () { belowError(f); });   // flatpickr 가 onOpen 바로 뒤에 위치를 잡으므로 그 다음에
            },
            onClose: function (a, b, f) {   // 직접 입력한 글자 확정(틀린 글자는 원래 값으로)
                var raw = valueDesc.get.call(input), d = parse(raw);
                if (raw && !d) valueDesc.set.call(input, ymd(f.selectedDates[0]));
                else if (d && ymd(d) !== ymd(f.selectedDates[0])) f.setDate(d, true);
            },
            onReady: function (a, b, f) {
                var foot = document.createElement('div');
                foot.className = 'tw-date-foot';
                foot.innerHTML = '<button type="button" data-k="t">오늘</button>' + (input.required ? '' : '<button type="button" data-k="c">지우기</button>');
                foot.addEventListener('click', function (e) {
                    var k = e.target.getAttribute('data-k'); if (!k) return;
                    if (k === 't') f.setDate(new Date(), true); else f.clear(true);
                    f.close();
                });
                f.calendarContainer.appendChild(foot);
            }
        });
        // 칸 아래에 TwField 오류 문구가 있으면 달력을 문구 아래로 내림(포커스로 열린 달력이 문구를 덮지 않게, 2026-12-20)
        //   위로 열린 달력(arrowBottom)은 그대로
        function belowError(f) {
            var cal = f.calendarContainer;
            if (!cal || cal.classList.contains('arrowBottom')) return;
            var ir = input.getBoundingClientRect(), gap = 0;
            (input.getAttribute('aria-describedby') || '').split(/\s+/).forEach(function (id) {
                var fb = id && document.getElementById(id);
                if (!fb || !fb.classList.contains('tw-fe')) return;
                var r = fb.getBoundingClientRect();
                if (r.height && r.top >= ir.bottom - 1) gap = Math.max(gap, r.bottom - ir.bottom + 2);
            });
            if (gap) cal.style.top = ((parseFloat(cal.style.top) || 0) + gap) + 'px';
        }
        input._twFp = fp;
        var syncing = false;
        // 코드가 input.value = '...' 로 넣어도 달력이 따라가게(달력이 스스로 넣는 값은 같으므로 건너뜀)
        Object.defineProperty(input, 'value', {
            configurable: true,
            get: function () { return valueDesc.get.call(this); },
            set: function (nv) {
                valueDesc.set.call(this, nv);
                if (syncing) return;            // 달력이 스스로 값을 넣는 중(clear 등)이면 되돌려 부르지 않음
                var d = parse(nv);
                if (ymd(d) === ymd(fp.selectedDates[0])) return;
                syncing = true;
                try { if (d) fp.setDate(d, false); else if (!nv) fp.clear(false); } finally { syncing = false; }
            }
        });
        // min·max 를 나중에 바꿔도 반영(예: 시작일을 고르면 종료일 min 을 맞추는 화면)
        new MutationObserver(function () {
            fp.set('minDate', parse(input.min) || null);
            fp.set('maxDate', parse(input.max) || null);
        }).observe(input, { attributes: true, attributeFilter: ['min', 'max'] });
    }

    function scan(root) {
        var list = (root.querySelectorAll ? root.querySelectorAll('input[type="date"]:not([data-tw-native])') : []);
        if (root.matches && root.matches('input[type="date"]')) list = [root];
        if (!list.length) return;
        load().then(function () { Array.prototype.forEach.call(list, enhance); }).catch(function () { /* 불러오기 실패면 브라우저 기본 달력 그대로 */ });
    }
    // 직접 입력 후 Enter 면 달력과 브라우저가 change 를 잇달아 한 번씩 보냄 → 같은 값으로 곧바로 온 두 번째 change 는 막아 조회가 두 번 돌지 않게
    document.addEventListener('change', function (e) {
        var t = e.target;
        if (!t || !t._twDate) return;
        var v = valueDesc.get.call(t), now = Date.now();
        if (v === t._twChg && now - t._twChgAt < 300) { e.stopImmediatePropagation(); return; }
        t._twChg = v; t._twChgAt = now;
    }, true);
    function start() {
        scan(document);
        new MutationObserver(function (ms) {
            ms.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1) scan(n); }); });
        }).observe(document.body, { childList: true, subtree: true });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
    global.TwDate = { scan: scan };
})(window);

/* OS 구분 표시 TwFmt.os (2026-12-18 사용자 선택 A안) — 아이콘 + 글자 색, 배경·테두리 없음(css .tw-os)
 *   TwFmt.os('Linux') → '<span class="tw-os tw-os-linux"><svg …/>Linux</span>'
 *   - 종류: Linux(초록·Tux) · Windows(파랑) · Unix(보라) · Solaris(호박·Oracle) · HP-UX(청록·HP) · AIX(남색·IBM) · 기타(회색)
 *   - 대소문자·별칭 너그럽게: linux/LINUX → Linux, hp-ux/HPUX → HP-UX, sunos → Solaris, win → Windows
 *     RHEL·CentOS·Rocky·Ubuntu 같은 배포판 이름은 Linux 모양 + 원래 글자, 모르는 값은 회색 + 원래 글자
 *   - 값이 없으면 '-'(TwFmt.none). 로고 SVG 는 문서에 한 번만 심고(<symbol>) 칸마다 <use> 로 가리킨다
 */
(function (global) {
    'use strict';
    if (!global.TwFmt || global.TwFmt.os) return;

    // Simple Icons(CC0) — Linux Tux · Oracle · HP · IBM
    var PATHS = {
        linux: "<path d=\"M12.504 0c-.155 0-.315.008-.48.021-4.226.333-3.105 4.807-3.17 6.298-.076 1.092-.3 1.953-1.05 3.02-.885 1.051-2.127 2.75-2.716 4.521-.278.832-.41 1.684-.287 2.489a.424.424 0 00-.11.135c-.26.268-.45.6-.663.839-.199.199-.485.267-.797.4-.313.136-.658.269-.864.68-.09.189-.136.394-.132.602 0 .199.027.4.055.536.058.399.116.728.04.97-.249.68-.28 1.145-.106 1.484.174.334.535.47.94.601.81.2 1.91.135 2.774.6.926.466 1.866.67 2.616.47.526-.116.97-.464 1.208-.946.587-.003 1.23-.269 2.26-.334.699-.058 1.574.267 2.577.2.025.134.063.198.114.333l.003.003c.391.778 1.113 1.132 1.884 1.071.771-.06 1.592-.536 2.257-1.306.631-.765 1.683-1.084 2.378-1.503.348-.199.629-.469.649-.853.023-.4-.2-.811-.714-1.376v-.097l-.003-.003c-.17-.2-.25-.535-.338-.926-.085-.401-.182-.786-.492-1.046h-.003c-.059-.054-.123-.067-.188-.135a.357.357 0 00-.19-.064c.431-1.278.264-2.55-.173-3.694-.533-1.41-1.465-2.638-2.175-3.483-.796-1.005-1.576-1.957-1.56-3.368.026-2.152.236-6.133-3.544-6.139zm.529 3.405h.013c.213 0 .396.062.584.198.19.135.33.332.438.533.105.259.158.459.166.724 0-.02.006-.04.006-.06v.105a.086.086 0 01-.004-.021l-.004-.024a1.807 1.807 0 01-.15.706.953.953 0 01-.213.335.71.71 0 00-.088-.042c-.104-.045-.198-.064-.284-.133a1.312 1.312 0 00-.22-.066c.05-.06.146-.133.183-.198.053-.128.082-.264.088-.402v-.02a1.21 1.21 0 00-.061-.4c-.045-.134-.101-.2-.183-.333-.084-.066-.167-.132-.267-.132h-.016c-.093 0-.176.03-.262.132a.8.8 0 00-.205.334 1.18 1.18 0 00-.09.4v.019c.002.089.008.179.02.267-.193-.067-.438-.135-.607-.202a1.635 1.635 0 01-.018-.2v-.02a1.772 1.772 0 01.15-.768c.082-.22.232-.406.43-.533a.985.985 0 01.594-.2zm-2.962.059h.036c.142 0 .27.048.399.135.146.129.264.288.344.465.09.199.14.4.153.667v.004c.007.134.006.2-.002.266v.08c-.03.007-.056.018-.083.024-.152.055-.274.135-.393.2.012-.09.013-.18.003-.267v-.015c-.012-.133-.04-.2-.082-.333a.613.613 0 00-.166-.267.248.248 0 00-.183-.064h-.021c-.071.006-.13.04-.186.132a.552.552 0 00-.12.27.944.944 0 00-.023.33v.015c.012.135.037.2.08.334.046.134.098.2.166.268.01.009.02.018.034.024-.07.057-.117.07-.176.136a.304.304 0 01-.131.068 2.62 2.62 0 01-.275-.402 1.772 1.772 0 01-.155-.667 1.759 1.759 0 01.08-.668 1.43 1.43 0 01.283-.535c.128-.133.26-.2.418-.2zm1.37 1.706c.332 0 .733.065 1.216.399.293.2.523.269 1.052.468h.003c.255.136.405.266.478.399v-.131a.571.571 0 01.016.47c-.123.31-.516.643-1.063.842v.002c-.268.135-.501.333-.775.465-.276.135-.588.292-1.012.267a1.139 1.139 0 01-.448-.067 3.566 3.566 0 01-.322-.198c-.195-.135-.363-.332-.612-.465v-.005h-.005c-.4-.246-.616-.512-.686-.71-.07-.268-.005-.47.193-.6.224-.135.38-.271.483-.336.104-.074.143-.102.176-.131h.002v-.003c.169-.202.436-.47.839-.601.139-.036.294-.065.466-.065zm2.8 2.142c.358 1.417 1.196 3.475 1.735 4.473.286.534.855 1.659 1.102 3.024.156-.005.33.018.513.064.646-1.671-.546-3.467-1.089-3.966-.22-.2-.232-.335-.123-.335.59.534 1.365 1.572 1.646 2.757.13.535.16 1.104.021 1.67.067.028.135.06.205.067 1.032.534 1.413.938 1.23 1.537v-.043c-.06-.003-.12 0-.18 0h-.016c.151-.467-.182-.825-1.065-1.224-.915-.4-1.646-.336-1.77.465-.008.043-.013.066-.018.135-.068.023-.139.053-.209.064-.43.268-.662.669-.793 1.187-.13.533-.17 1.156-.205 1.869v.003c-.02.334-.17.838-.319 1.35-1.5 1.072-3.58 1.538-5.348.334a2.645 2.645 0 00-.402-.533 1.45 1.45 0 00-.275-.333c.182 0 .338-.03.465-.067a.615.615 0 00.314-.334c.108-.267 0-.697-.345-1.163-.345-.467-.931-.995-1.788-1.521-.63-.4-.986-.87-1.15-1.396-.165-.534-.143-1.085-.015-1.645.245-1.07.873-2.11 1.274-2.763.107-.065.037.135-.408.974-.396.751-1.14 2.497-.122 3.854a8.123 8.123 0 01.647-2.876c.564-1.278 1.743-3.504 1.836-5.268.048.036.217.135.289.202.218.133.38.333.59.465.21.201.477.335.876.335.039.003.075.006.11.006.412 0 .73-.134.997-.268.29-.134.52-.334.74-.4h.005c.467-.135.835-.402 1.044-.7zm2.185 8.958c.037.6.343 1.245.882 1.377.588.134 1.434-.333 1.791-.765l.211-.01c.315-.007.577.01.847.268l.003.003c.208.199.305.53.391.876.085.4.154.78.409 1.066.486.527.645.906.636 1.14l.003-.007v.018l-.003-.012c-.015.262-.185.396-.498.595-.63.401-1.746.712-2.457 1.57-.618.737-1.37 1.14-2.036 1.191-.664.053-1.237-.2-1.574-.898l-.005-.003c-.21-.4-.12-1.025.056-1.69.176-.668.428-1.344.463-1.897.037-.714.076-1.335.195-1.814.12-.465.308-.797.641-.984l.045-.022zm-10.814.049h.01c.053 0 .105.005.157.014.376.055.706.333 1.023.752l.91 1.664.003.003c.243.533.754 1.064 1.189 1.637.434.598.77 1.131.729 1.57v.006c-.057.744-.48 1.148-1.125 1.294-.645.135-1.52.002-2.395-.464-.968-.536-2.118-.469-2.857-.602-.369-.066-.61-.2-.723-.4-.11-.2-.113-.602.123-1.23v-.004l.002-.003c.117-.334.03-.752-.027-1.118-.055-.401-.083-.71.043-.94.16-.334.396-.4.69-.533.294-.135.64-.202.915-.47h.002v-.002c.256-.268.445-.601.668-.838.19-.201.38-.336.663-.336zm7.159-9.074c-.435.201-.945.535-1.488.535-.542 0-.97-.267-1.28-.466-.154-.134-.28-.268-.373-.335-.164-.134-.144-.333-.074-.333.109.016.129.134.199.2.096.066.215.2.36.333.292.2.68.467 1.167.467.485 0 1.053-.267 1.398-.466.195-.135.445-.334.648-.467.156-.136.149-.267.279-.267.128.016.034.134-.147.332a8.097 8.097 0 01-.69.468zm-1.082-1.583V5.64c-.006-.02.013-.042.029-.05.074-.043.18-.027.26.004.063 0 .16.067.15.135-.006.049-.085.066-.135.066-.055 0-.092-.043-.141-.068-.052-.018-.146-.008-.163-.065zm-.551 0c-.02.058-.113.049-.166.066-.047.025-.086.068-.14.068-.05 0-.13-.02-.136-.068-.01-.066.088-.133.15-.133.08-.031.184-.047.259-.005.019.009.036.03.03.05v.02h.003z\"/>",
        solaris: "<path d=\"M16.412 4.412h-8.82a7.588 7.588 0 0 0-.008 15.176h8.828a7.588 7.588 0 0 0 0-15.176zm-.193 12.502H7.786a4.915 4.915 0 0 1 0-9.828h8.433a4.914 4.914 0 1 1 0 9.828z\"/>",
        hpux: "<path d=\"M12.0069 24h-.3572l2.459-6.7453h3.3796c.5907 0 1.2364-.4533 1.4424-1.0166l2.6652-7.3085c.4396-1.1952-.2473-2.1706-1.525-2.1706h-4.6983l-3.929 10.798-2.2255 6.127C3.929 22.434 0 17.6806 0 12.007 0 6.498 3.7092 1.8546 8.7647.4396L6.4705 6.759 2.6514 17.2547h2.5415L8.4488 8.339h1.9095l-3.2558 8.9158H9.644l3.0223-8.3251c.4396-1.1952-.2473-2.1706-1.525-2.1706h-2.143l2.459-6.7453C11.636 0 11.8145 0 11.9931 0 18.6285 0 24 5.3715 24 12.007c.0137 6.6216-5.3578 11.993-11.9931 11.993zM19.2742 8.325h-1.9096l-2.6789 7.336h1.9096l2.6789-7.336z\"/>",
        aix: "<path d=\"M23.544 15.993c.038 0 .06-.017.06-.053v-.036c0-.035-.022-.052-.06-.052h-.09v.14zm-.09.262h-.121v-.498h.225c.112 0 .169.066.169.157 0 .079-.036.129-.09.15l.111.19h-.133l-.092-.17h-.07zm.434-.222v-.062c0-.2-.157-.357-.363-.357a.355.355 0 00-.363.357v.062c0 .2.156.358.363.358a.355.355 0 00.363-.358zm-.838-.03c0-.28.212-.492.475-.492.264 0 .475.213.475.491 0 .279-.211.491-.475.491a.477.477 0 01-.475-.49zM16.21 8.13l-.216-.624h-3.56v.624zm.413 1.19l-.216-.623h-3.973v.624zm2.65 7.147h3.107v-.624h-3.108zm0-1.192h3.107v-.623h-3.108zm0-1.19h1.864v-.624h-1.865zm0-1.191h1.864v-.624h-1.865zm0-1.191h1.864v-.624h-3.555l-.175.504-.175-.504h-3.555v.624h1.865v-.574l.2.574h3.33l.2-.574zm1.864-1.815h-3.142l-.217.624h3.359zm-7.46 3.006h1.865v-.624h-1.865zm0 1.19h1.865v-.623h-1.865zm-1.243 1.191h3.108v-.623h-3.108zm0 1.192h3.108v-.624h-3.108zm6.386-8.961l-.216.624h3.776v-.624zm-.629 1.815h4.19v-.624h-3.974zm-4.514 1.19h3.359l-.216-.623h-3.143zm2.482 2.383h2.496l.218-.624h-2.932zm.417 1.19h1.662l.218-.623h-2.098zm.416 1.191h.83l.218-.623h-1.266zm.414 1.192l.217-.624h-.432zm-12.433-.006l4.578.006c.622 0 1.18-.237 1.602-.624h-6.18zm4.86-3v.624h2.092c0-.216-.03-.425-.083-.624zm-3.616.624h1.865v-.624H6.217zm3.617-3.573h2.008c.053-.199.083-.408.083-.624H9.834zm-3.617 0h1.865v-.624H6.217zM9.55 7.507H4.973v.624h6.18a2.36 2.36 0 00-1.602-.624zm2.056 1.191H4.973v.624h6.884a2.382 2.382 0 00-.25-.624zm-5.39 2.382v.624h4.87c.207-.176.382-.387.519-.624zm4.87 1.191h-4.87v.624h5.389a2.39 2.39 0 00-.519-.624zm-6.114 3.006h6.634c.11-.193.196-.402.25-.624H4.973zM0 8.13h4.352v-.624H0zm0 1.191h4.352v-.624H0zm1.243 1.191h1.865v-.624H1.243zm0 1.191h1.865v-.624H1.243zm0 1.19h1.865v-.623H1.243zm0 1.192h1.865v-.624H1.243zM0 15.276h4.352v-.623H0zm0 1.192h4.352v-.624H0Z\"/>"
    };
    var STYLE = {   // 정규화 키 → [표시 글자, 클래스, 아이콘(PATHS 키 또는 bi-*)]
        linux: ['Linux', 'linux', 'linux'],
        windows: ['Windows', 'windows', 'bi-windows'], win: ['Windows', 'windows', 'bi-windows'],
        unix: ['Unix', 'unix', 'bi-terminal'],
        solaris: ['Solaris', 'solaris', 'solaris'], sunos: ['Solaris', 'solaris', 'solaris'],
        hpux: ['HP-UX', 'hpux', 'hpux'],
        aix: ['AIX', 'aix', 'aix'],
        '기타': ['기타', 'etc', 'bi-hdd']
    };
    var DISTRO = /^(rhel|redhat|centos|rocky|ubuntu|debian|suse|sles|oracle ?linux|alma|fedora|amazon ?linux|amzn|hpe ?linux)/i;
    var esc = global.TwFmt.esc;

    function sprite() {
        if (document.getElementById('tw-os-sprite') || !document.body) return;
        var html = '<svg id="tw-os-sprite" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden">';
        Object.keys(PATHS).forEach(function (k) { html += '<symbol id="tw-os-' + k + '" viewBox="0 0 24 24">' + PATHS[k] + '</symbol>'; });
        document.body.insertAdjacentHTML('afterbegin', html + '</svg>');
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sprite); else sprite();

    function style(v) {
        var raw = String(v).trim();
        var key = raw.toLowerCase().replace(/[^a-z가-힣]/g, '');
        if (STYLE[key]) return STYLE[key];
        if (DISTRO.test(raw)) return [raw, 'linux', 'linux'];
        return [raw, 'etc', 'bi-hdd'];
    }
    function icon(name) {
        if (name.indexOf('bi-') === 0) return '<i class="bi ' + name + '" aria-hidden="true"></i>';
        sprite();
        return '<svg class="tw-os-i" aria-hidden="true"><use href="#tw-os-' + name + '"></use></svg>';
    }

    global.TwFmt.os = function (v) {
        if (global.TwFmt.isNone(v)) return global.TwFmt.none(v);
        var s = style(v);
        return '<span class="tw-os tw-os-' + s[1] + '">' + icon(s[2]) + esc(s[0]) + '</span>';
    };
    // 같은 종류끼리 묶을 때(요약·집계) 쓰는 표시 글자 — 'LINUX'·'linux' → 'Linux'
    global.TwFmt.osName = function (v) { return global.TwFmt.isNone(v) ? '' : style(v)[0]; };
    // 색 클래스 꼬리 — .tw-os-<꼬리>
    global.TwFmt.osKind = function (v) { return global.TwFmt.isNone(v) ? '' : style(v)[1]; };

    /* <select data-tw-os> (2026-12-18) — option 에는 아이콘을 못 넣으므로 글자색만
     *   값 있는 option 에 .tw-os-<꼬리>, 고른 값의 색은 css 가 :has(option:checked) 로 select 에 칠함(JS 로 value 를 바꿔도 따라감)
     *   나중에 그린 select·option 도 감시해 칠함 */
    function paint(sel) {
        Array.prototype.forEach.call(sel.options, function (o) {
            if (!o.value || /(^|\s)tw-os-/.test(o.className)) return;
            o.classList.add('tw-os-' + style(o.value)[1]);
        });
    }
    function paintIn(root) {
        if (root.matches && root.matches('select[data-tw-os]')) paint(root);
        else if (root.closest && root.closest('select[data-tw-os]')) paint(root.closest('select[data-tw-os]'));
        if (root.querySelectorAll) Array.prototype.forEach.call(root.querySelectorAll('select[data-tw-os]'), paint);
    }
    function startSelect() {
        paintIn(document);
        new MutationObserver(function (ms) {
            ms.forEach(function (m) {
                if (m.target.nodeName === 'SELECT' && m.target.hasAttribute('data-tw-os')) { paint(m.target); return; }
                Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1 && (n.nodeName === 'SELECT' || n.nodeName === 'OPTION' || n.querySelector('select'))) paintIn(n); });
            });
        }).observe(document.body, { childList: true, subtree: true });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startSelect); else startSelect();
})(window);

/* 대상 고르기 TwPicker (2026-12-18 사용자 승인 시안) — [목록 표] [끌기 막대] [오른쪽 대상 칸]
 *   행을 누르면 바로 대상에 들어감(이동 버튼 없음) · Shift+클릭 범위 · 머리 체크칸 = 지금 보이는(필터된) 행 전체
 *   필터를 바꿔도 고른 것은 유지 · '선택한 것만' 보기 · 오른쪽은 마지막에 고른 것이 위로, 줄을 누르면 빠짐
 *
 * 마크업(화면이 씀 — 머리 제목·필터·실행 버튼은 화면 몫, 끌기 막대는 JS 가 끼움)
 *   <div class="tw-picker" id="…">
 *     <section class="tw-picker-list">
 *       <div class="tw-picker-head"><h4>…</h4> … <button data-tw-picker-only>선택한 것만</button> …</div>
 *       <div class="tw-picker-filters">… 필터 줄(-sm) …</div>
 *       <div class="tw-picker-scroll"><table class="table table-sm">
 *         <thead><tr><th class="tw-picker-check"><input type="checkbox" class="form-check-input" data-tw-picker-all></th> …</tr></thead>
 *         <tbody></tbody></table></div>
 *       <div class="tw-picker-status" data-tw-picker-status></div>
 *     </section>
 *     <aside class="tw-picker-cart">
 *       <div class="tw-picker-head"><h4>변경 대상</h4><span class="tw-badge tw-badge-info" data-tw-picker-count>0대</span>
 *         <button class="btn btn-sm btn-outline-secondary ms-auto" data-tw-picker-clear title="대상 비우기"><i class="bi bi-x-lg"></i> 비우기</button></div>
 *       <div class="tw-picker-items" data-tw-picker-items></div>
 *       <div class="tw-picker-foot"><div class="tw-picker-sum" data-tw-picker-summary></div>
 *         <button class="btn btn-primary" data-tw-picker-need>실행<span data-tw-picker-n></span></button></div>
 *     </aside>
 *   </div>
 *
 * const picker = TwPicker.create({
 *     root,                      // .tw-picker 요소(또는 id)
 *     rows: () => 보이는 행 배열,   // 화면의 필터·정렬을 마친 순서 그대로
 *     all: () => 전체 행 배열,     // 다시 불러온 뒤 고른 행을 새 값으로 바꿀 때(없으면 rows)
 *     id: r => r.id,
 *     render: r => '<td>…</td>…',  // 체크칸 뒤 칸들
 *     cartItem: r => html,         // 오른쪽 한 줄 내용
 *     summaryKey: r => 묶을 값, summaryLabel: k => html(기본 글자),   // 오른쪽 아래 구성 요약(없으면 숨김)
 *     unit: '대', emptyText: '조건에 맞는 항목이 없습니다',
 *     onChange: rows => {},        // 고른 것이 바뀔 때마다(고른 순서)
 *     storeKey,                    // 오른쪽 폭 기억 키(기본 화면 경로) — TwStore, 없으면 localStorage
 *     fit                          // false 면 높이를 창에 맞추지 않음(기본: 창 아래 끝까지)
 * })
 *   .selected() 고른 행(고른 순서) · .ids() · .has(id) · .clear() · .set(행 또는 id 배열) · .refresh()(데이터·필터·정렬 바뀐 뒤)
 *   - [data-tw-picker-need] 버튼은 대상 0개면 비활성, [data-tw-picker-n] 에 ' (N대)'
 *   TwPicker.many(input, rows, valuesOf) — 검색칸에 IP·호스트명을 여러 개 넣었을 때(공백·쉼표·줄바꿈) 정확히 같은 행만 찾기
 *       값이 하나거나 목록의 값과 맞는 것이 없으면 null(화면이 하던 대로 부분 일치로 검색), 아니면 { has(row), show(보이는 행) }
 *       show 는 표 위에 'N개 중 M개 찾음 · 목록에 없음: …' 을 적는다. 못 찾은 장비를 모르고 실행하지 않게 꼭 부를 것. null 이면 TwPicker.many.hide(input)
 *   - set 에 행 객체를 주면 목록에 없는 행도 대상에 둠(저장된 작업의 대상 불러오기 등)
 */
(function (global) {
    'use strict';
    if (global.TwPicker) return;
    var esc = function (s) { return global.TwFmt ? global.TwFmt.esc(s) : String(s); };
    var store = global.TwStore || { get: function (k) { return localStorage.getItem(k); }, set: function (k, v) { localStorage.setItem(k, v); }, remove: function (k) { localStorage.removeItem(k); } };
    var RW_DEF = 340, RW_MIN = 260, LEFT_MIN = 420;

    function create(o) {
        var root = typeof o.root === 'string' ? document.getElementById(o.root) : o.root;
        if (!root) return null;
        var $ = function (sel) { return root.querySelector(sel); };
        var table = o.table ? (typeof o.table === 'string' ? document.getElementById(o.table) : o.table) : $('.tw-picker-list table');
        var tbody = table.tBodies[0] || table.appendChild(document.createElement('tbody'));
        var headAll = table.querySelector('[data-tw-picker-all]');
        var unit = o.unit || '대';
        var idOf = function (r) { return String(o.id(r)); };
        var all = o.all || o.rows;
        var sel = new Map();          // id → 행(고른 순서 = 넣은 순서)
        var onlySel = false, last = null;

        function visible() {
            var v = o.rows() || [];
            return onlySel ? v.filter(function (r) { return sel.has(idOf(r)); }) : v;
        }
        function changed() { draw(); if (o.onChange) o.onChange(api.selected()); }

        function drawList(v) {
            var cols = table.tHead ? table.tHead.rows[0].cells.length : 1;
            if (!v.length) {
                if (global.TwState) global.TwState.empty(tbody, cols, onlySel ? '고른 항목이 없습니다' : (o.emptyText || '조건에 맞는 항목이 없습니다'));
                else tbody.innerHTML = '<tr><td colspan="' + cols + '">' + esc(o.emptyText || '조건에 맞는 항목이 없습니다') + '</td></tr>';
                return;
            }
            tbody.innerHTML = v.map(function (r) {
                var id = idOf(r), on = sel.has(id);
                return '<tr data-tw-id="' + esc(id) + '"' + (on ? ' class="tw-picker-on"' : '') + '><td class="tw-picker-check"><input type="checkbox" class="form-check-input" aria-label="선택"' + (on ? ' checked' : '') + '></td>' + o.render(r) + '</tr>';
            }).join('');
        }
        function drawCart() {
            var list = api.selected().reverse(), n = list.length;
            var cnt = $('[data-tw-picker-count]'); if (cnt) cnt.textContent = n + unit;
            var box = $('[data-tw-picker-items]');
            if (box) box.innerHTML = n ? list.map(function (r) {
                return '<div class="tw-picker-item" data-tw-id="' + esc(idOf(r)) + '" title="눌러서 빼기" tabindex="0" role="button">' + o.cartItem(r) + '<i class="bi bi-x-lg tw-picker-x" aria-hidden="true"></i></div>';
            }).join('') : '<div class="tw-picker-empty"><i class="bi bi-hand-index" aria-hidden="true"></i>' + (o.cartEmpty || '왼쪽 목록에서 대상 선택') + '</div>';
            var sum = $('[data-tw-picker-summary]');
            if (sum) {
                if (!o.summaryKey || !n) { sum.hidden = true; sum.innerHTML = ''; }
                else {
                    var by = new Map();
                    api.selected().forEach(function (r) { var k = o.summaryKey(r); k = k == null || k === '' ? '-' : String(k); by.set(k, (by.get(k) || 0) + 1); });
                    sum.hidden = false;
                    sum.innerHTML = Array.from(by).map(function (e) {
                        return '<span class="tw-picker-sum-item">' + (o.summaryLabel ? o.summaryLabel(e[0]) : esc(e[0])) + ' <b>' + e[1] + '</b></span>';
                    }).join('<span class="tw-picker-sum-sep">·</span>');
                }
            }
            root.querySelectorAll('[data-tw-picker-need]').forEach(function (b) { b.disabled = !n; });
            root.querySelectorAll('[data-tw-picker-n]').forEach(function (s) { s.textContent = n ? ' (' + n + unit + ')' : ''; });
        }
        function draw() {
            var v = visible();
            drawList(v);
            var vs = v.filter(function (r) { return sel.has(idOf(r)); }).length;
            if (headAll) { headAll.checked = v.length > 0 && vs === v.length; headAll.indeterminate = vs > 0 && vs < v.length; }
            var st = $('[data-tw-picker-status]');
            if (st) st.innerHTML = '<span>보이는 ' + v.length + unit + ' 중 <b>' + vs + unit + '</b> 선택 · 전체 선택 <b>' + sel.size + unit + '</b></span><span class="tw-picker-hint"><kbd>Shift</kbd>+클릭 범위 선택</span>';
            var ob = $('[data-tw-picker-only]'); if (ob) { ob.classList.toggle('active', onlySel); ob.setAttribute('aria-pressed', onlySel ? 'true' : 'false'); }
            drawCart();
        }
        function rowById(id) {
            var v = o.rows() || [];
            for (var i = 0; i < v.length; i++) if (idOf(v[i]) === id) return v[i];
            return null;
        }
        function toggle(id, on) {
            if (on) { var r = rowById(id); if (r && !sel.has(id)) sel.set(id, r); }
            else sel.delete(id);
        }

        // 목록: 행 클릭 = 고르기/빼기, Shift = 범위(브라우저 글자 선택 막음)
        tbody.addEventListener('mousedown', function (e) { if (e.shiftKey) e.preventDefault(); });
        tbody.addEventListener('click', function (e) {
            var tr = e.target.closest('tr[data-tw-id]');
            if (!tr || !tbody.contains(tr) || e.target.closest('[data-tw-picker-skip]')) return;
            var id = tr.dataset.twId, on = !sel.has(id);
            if (e.shiftKey && last !== null) {
                var ids = visible().map(idOf), a = ids.indexOf(last), b = ids.indexOf(id);
                if (a < 0) a = b;
                ids.slice(Math.min(a, b), Math.max(a, b) + 1).forEach(function (x) { toggle(x, on); });
            } else toggle(id, on);
            last = id;
            // 키보드로 체크칸을 바꾼 경우(2026-12-19 접근성 — Space) 다시 그린 뒤에도 같은 행 체크칸에 포커스
            var kb = e.target.matches && e.target.matches('input[type="checkbox"]') && document.activeElement === e.target;
            changed();
            if (kb) Array.prototype.some.call(tbody.rows, function (x) {
                if (x.dataset.twId !== id) return false;
                var cb = x.querySelector('.tw-picker-check input'); if (cb) cb.focus({ preventScroll: true });
                return true;
            });
        });
        if (headAll) headAll.addEventListener('change', function () {
            var on = headAll.checked;
            visible().forEach(function (r) { toggle(idOf(r), on); });
            last = null;
            changed();
        });
        var items = $('[data-tw-picker-items]');
        if (items) items.addEventListener('click', function (e) {
            var it = e.target.closest('.tw-picker-item');
            if (it) { sel.delete(it.dataset.twId); changed(); }
        });
        // 키보드(2026-12-19 접근성) — 대상 칸 항목에서 Enter·Space = 빼기, 포커스는 같은 자리 항목(없으면 비우기 버튼)으로
        if (items) items.addEventListener('keydown', function (e) {
            if ((e.key !== 'Enter' && e.key !== ' ') || e.isComposing) return;
            var it = e.target.closest('.tw-picker-item');
            if (!it || it !== e.target) return;
            e.preventDefault();
            var i = Array.prototype.indexOf.call(items.querySelectorAll('.tw-picker-item'), it);
            sel.delete(it.dataset.twId); changed();
            var rest = items.querySelectorAll('.tw-picker-item'), nx = rest[Math.min(i, rest.length - 1)] || $('[data-tw-picker-clear]');
            if (nx) nx.focus();
        });
        var clr = $('[data-tw-picker-clear]');
        if (clr) clr.addEventListener('click', function () { sel.clear(); last = null; changed(); });
        var only = $('[data-tw-picker-only]');
        if (only) only.addEventListener('click', function () { onlySel = !onlySel; last = null; draw(); });

        // 끌기 막대 — 오른쪽 폭 260px ~ 화면 60%(왼쪽 최소 420px), 두 번 누르면 기본 340px, 화면별 기억
        var KEY = 'twPicker:rw:' + (o.storeKey || location.pathname);
        var cart = $('.tw-picker-cart');
        var split = $('.tw-picker-split');
        if (!split && cart) {
            split = document.createElement('div');
            split.className = 'tw-picker-split';
            split.title = '끌어서 폭 조절 · 두 번 눌러 기본 폭';
            split.setAttribute('role', 'separator');
            cart.parentNode.insertBefore(split, cart);
        }
        function clamp(w) {
            var max = Math.min(Math.round(root.clientWidth * 0.6), root.clientWidth - LEFT_MIN - 12);
            return Math.max(RW_MIN, Math.min(w, max));
        }
        function setW(w) { root.style.setProperty('--tw-picker-rw', clamp(w) + 'px'); }
        function curW() { return parseInt(getComputedStyle(root).getPropertyValue('--tw-picker-rw'), 10) || RW_DEF; }
        var saved = parseInt(store.get(KEY), 10);
        if (saved) setW(saved);
        if (split) {
            split.addEventListener('pointerdown', function (e) {
                e.preventDefault();
                split.setPointerCapture(e.pointerId);
                split.classList.add('tw-picker-drag');
                document.body.classList.add('tw-picker-resizing');
                // 끄는 동안 폭 계산값은 처음에 한 번만 읽고(매번 읽으면 큰 표가 강제로 다시 그려짐), 그리기는 화면 한 번(rAF)에 한 번만
                var right = root.getBoundingClientRect().right, half = split.offsetWidth / 2, rw = root.clientWidth;
                var max = Math.min(Math.round(rw * 0.6), rw - LEFT_MIN - 12), want = null, raf = 0, last = curW();
                var apply = function () { raf = 0; if (want === null) return; last = Math.max(RW_MIN, Math.min(want, max)); root.style.setProperty('--tw-picker-rw', last + 'px'); want = null; };
                var move = function (ev) { want = right - ev.clientX - half; if (!raf) raf = requestAnimationFrame(apply); };
                var up = function () {
                    if (raf) { cancelAnimationFrame(raf); apply(); }
                    split.classList.remove('tw-picker-drag');
                    document.body.classList.remove('tw-picker-resizing');
                    root.classList.remove('tw-picker-dragging');
                    split.removeEventListener('pointermove', move);
                    store.set(KEY, String(last));
                };
                root.classList.add('tw-picker-dragging');
                split.addEventListener('pointermove', move);
                split.addEventListener('pointerup', up, { once: true });
                split.addEventListener('pointercancel', up, { once: true });
            });
            split.addEventListener('dblclick', function () { root.style.removeProperty('--tw-picker-rw'); store.remove(KEY); });
        }
        // 높이: 창 아래 끝까지(16px 여백, 최소 420) — o.fit === false 면 CSS(--tw-picker-h) 그대로
        function fitH() {
            if (o.fit === false) return;
            var top = root.getBoundingClientRect().top + global.scrollY;
            root.style.setProperty('--tw-picker-h', Math.max(420, global.innerHeight - top - 16) + 'px');
        }
        fitH();
        global.addEventListener('resize', function () { fitH(); if (root.style.getPropertyValue('--tw-picker-rw')) setW(curW()); });

        var api = {
            el: root,
            selected: function () { return Array.from(sel.values()); },
            ids: function () { return Array.from(sel.keys()); },
            has: function (id) { return sel.has(String(id)); },
            clear: function () { sel.clear(); last = null; changed(); },
            // 행 객체 또는 id 배열로 대상을 통째로 바꿈 — id 는 전체 목록(all)에서 찾고, 없으면 뺌
            set: function (list) {
                var src = all() || [], byId = new Map(src.map(function (r) { return [idOf(r), r]; }));
                sel.clear();
                (list || []).forEach(function (x) {
                    if (x != null && typeof x === 'object') sel.set(idOf(x), byId.get(idOf(x)) || x);
                    else if (byId.has(String(x))) sel.set(String(x), byId.get(String(x)));
                });
                last = null;
                changed();
            },
            // 다시 불러온 뒤: 고른 행을 새 값으로 바꾸고(목록에 없으면 그대로 둠) 다시 그림
            refresh: function () {
                var byId = new Map((all() || []).map(function (r) { return [idOf(r), r]; }));
                sel.forEach(function (r, id) { if (byId.has(id)) sel.set(id, byId.get(id)); });
                draw();
            }
        };
        draw();
        return api;
    }

    function words(text) { return String(text || '').split(/[\s,;]+/).filter(Boolean).filter(function (w, i, a) { return a.indexOf(w) === i; }); }
    function note(input, make) {
        var root = input.closest('.tw-picker'), scroll = root && root.querySelector('.tw-picker-scroll');
        if (!scroll) return null;
        var el = root.querySelector('.tw-picker-many');
        if (!el && make) { el = document.createElement('div'); el.className = 'tw-picker-many'; el.setAttribute('role', 'status'); scroll.before(el); }
        return el;
    }
    // 여러 줄을 붙여 넣으면 한 줄 입력칸이 줄바꿈을 지워 값끼리 붙으므로 공백으로 바꿔 넣는다
    function spacePaste(input) {
        if (input._twMany) return;
        input._twMany = true;
        input.addEventListener('paste', function (e) {
            var t = e.clipboardData ? e.clipboardData.getData('text') : '';
            if (!/[\r\n\t]/.test(t.trim())) return;
            e.preventDefault();
            input.setRangeText(t.trim().replace(/[\s,;]+/g, ' '), input.selectionStart, input.selectionEnd, 'end');
            input.dispatchEvent(new Event('input', { bubbles: true }));
            input.dispatchEvent(new Event('change', { bubbles: true }));
        });
    }
    function many(input, rows, valuesOf) {
        spacePaste(input);
        var w = words(input.value.toLowerCase());
        var vals = function (r) { return valuesOf(r).join(' ').toLowerCase().split(/[\s,]+/).filter(Boolean); };
        if (w.length < 2) return null;
        var want = new Set(w);
        if (!w.some(function (x) { return /^\d+(\.\d+){3}$/.test(x); }) && !rows.some(function (r) { return vals(r).some(function (v) { return want.has(v); }); })) return null;
        return {
            has: function (r) { return vals(r).some(function (v) { return want.has(v); }); },
            show: function (shown) {
                var have = new Set();
                shown.forEach(function (r) { vals(r).forEach(function (v) { have.add(v); }); });
                var miss = w.filter(function (x) { return !have.has(x); }), el = note(input, true);
                if (!el) return;
                el.hidden = false;
                el.classList.toggle('is-miss', miss.length > 0);
                el.textContent = w.length + '개 중 ' + (w.length - miss.length) + '개 찾음' +
                    (miss.length ? ' · 목록에 없음: ' + miss.slice(0, 10).join(', ') + (miss.length > 10 ? ' 외 ' + (miss.length - 10) + '개' : '') : '');
                el.title = miss.length > 10 ? miss.join(', ') : '';
            }
        };
    }
    many.hide = function (input) { spacePaste(input); var el = note(input, false); if (el) el.hidden = true; };

    global.TwPicker = { create: create, many: many };
})(window);

/* 로그인 필요 공통 처리 (2026-12-19) — 세션 만료·비로그인 상태에서 화면이 아무 표시 없이 비거나 '저장했습니다'로 거짓 성공하지 않게
 *   같은 사이트로 보낸 fetch 가
 *     ① 401 을 받거나
 *     ② 로그인 화면(/login, /mobile/login)으로 리다이렉트돼 로그인 HTML 을 받으면(API 가 302 로 로그인 화면을 주는 서비스)
 *   → ② 는 응답을 401 JSON {success:false, error, message} 로 바꿔 돌려준다(res.ok·data.success·data.error 를 보는 화면 코드가 실패로 처리)
 *   → 화면 코드가 0.4초 안에 오류·경고 토스트를 직접 띄우지 않았으면 '로그인이 필요합니다' 경고 토스트 + [로그인] 버튼(지금 화면을 next 로)
 *   고친 입력 창(data-tw-guard)이 열려 있으면 화면이 오류를 직접 띄웠어도 안내하고, 로그인은 새 탭으로 연다(로그인 쿠키는 공용이라 돌아와 다시 저장하면 됨)
 *   로그인 화면 자체(비밀번호 틀림 401 등)·로그인 요청 주소·로그인 여부 확인 주소(/profile, /api/auth/user — 비로그인 방문자도 부름)는 건드리지 않는다
 *   TwFetch.json(url, opts) : 새 코드용 — 성공이면 JSON, 실패(HTTP 오류·JSON 아님·{success:false}/{error}·연결 실패)는 한글 문구의 Error 로 reject
 */
(function (global) {
    'use strict';
    if (global.__twAuthFetch || !global.fetch) return;
    global.__twAuthFetch = true;
    var LOGIN_PATH = /^\/(mobile\/)?login\/?$/;
    var SKIP_REQ = /^\/((api\/)?(mobile\/)?login|profile|api\/auth\/user)\/?$/;
    var MSG = '로그인이 필요합니다. 로그인 후 다시 시도해 주세요.';
    var lastAt = 0, lastNotice = 0;

    function wrapToast() {
        var t = global.TwToast;
        if (!t || t.__twAuthWrapped) return;
        ['error', 'warning'].forEach(function (k) {
            var orig = t[k];
            if (typeof orig === 'function') t[k] = function () { lastAt = Date.now(); return orig.apply(t, arguments); };
        });
        t.__twAuthWrapped = true;
    }
    function onLoginPage() { return LOGIN_PATH.test(location.pathname); }
    function loginHref() {
        var base = /^\/mobile(\/|$)/.test(location.pathname) ? '/mobile/login' : '/login';
        return base + '?next=' + encodeURIComponent(location.pathname + location.search);
    }
    function notice() {
        var since = Date.now();
        setTimeout(function () {
            var keep = !!(global.TwGuard && global.TwGuard.dirty());   // 쓰던 내용이 있음
            if (lastAt >= since && !keep) return;              // 화면 코드가 이미 알림
            if (Date.now() - lastNotice < 10000) return;       // 폴링 등 반복 방지
            lastNotice = Date.now();
            if (keep && global.TwToast) {
                global.TwToast.warning('로그인이 만료되었습니다. 입력한 내용은 그대로 있으니, 새 탭에서 로그인한 뒤 이 화면에서 다시 저장해 주세요.',
                    { duration: 0, action: { label: '새 탭에서 로그인', onClick: function () { global.open(loginHref(), '_blank'); } } });
            } else if (global.TwToast) global.TwToast.warning(MSG, { duration: 0, action: { label: '로그인', href: loginHref() } });
        }, 400);
    }
    function sameOrigin(u) { try { return new URL(u, location.href).origin === location.origin; } catch (e) { return false; } }
    function reqPath(input) {
        try { return new URL(typeof input === 'string' ? input : (input && input.url) || '', location.href).pathname; } catch (e) { return ''; }
    }

    wrapToast();
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wrapToast);

    // 저장 요청이 성공했는지 입력 보호(TwGuard)에 알린다 — 200 이어도 {success:false}·{error} 면 저장 안 됨
    function watchSave(res, path, input, opts) {
        var method = String((opts && opts.method) || (input && input.method) || 'GET').toUpperCase();
        if (!global.TwGuard || method === 'GET' || method === 'HEAD' || !res || !res.ok || res.redirected || path.indexOf('/api/pref') === 0 || !sameOrigin(res.url || location.href)) return;
        global.TwGuard.saved(true);
        if (/json/.test(res.headers.get('Content-Type') || '')) res.clone().json().then(function (d) {
            if (d && (d.success === false || d.error)) global.TwGuard.saved(false);
        }).catch(function () { /* 무시 */ });
    }

    var orig = global.fetch.bind(global);
    global.fetch = function (input, opts) {
        var p = orig.apply(null, arguments);
        if (onLoginPage()) return p;
        var path = reqPath(input);
        p = p.then(function (res) { watchSave(res, path, input, opts); return res; });
        if (SKIP_REQ.test(path)) return p;
        return p.then(function (res) {
            if (!res || !sameOrigin(res.url || location.href)) return res;
            var toLogin = res.redirected && LOGIN_PATH.test(new URL(res.url).pathname);
            if (res.status !== 401 && !toLogin) return res;
            wrapToast();
            notice();
            if (!toLogin) return res;
            return new Response(JSON.stringify({ success: false, error: MSG, message: MSG, login_required: true }),
                { status: 401, statusText: 'Unauthorized', headers: { 'Content-Type': 'application/json' } });
        });
    };

    global.TwFetch = {
        json: function (url, opts) {
            return global.fetch(url, opts).then(function (r) {
                return r.text().then(function (txt) {
                    var d = null;
                    try { d = txt ? JSON.parse(txt) : null; } catch (e) { d = null; }
                    var err = d && (d.success === false || d.error) ? (d.error || d.message) : '';
                    if (!r.ok || err || d == null) {
                        var msg = err && /[가-힣]/.test(err) ? err
                            : r.status === 401 ? MSG
                            : r.status === 403 ? '권한이 없습니다. 관리자에게 권한을 요청해 주세요.'
                            : '요청을 처리하지 못했습니다(HTTP ' + r.status + '). 잠시 후 다시 시도해 주세요.';
                        var e = new Error(msg); e.status = r.status; e.data = d;
                        if (r.status === 401) e.handled = true;        // 로그인 안내는 위에서 이미 띄움
                        throw e;
                    }
                    return d;
                });
            }, function (e) {
                if (e && e.name === 'AbortError') throw e;
                throw new Error('서버에 연결할 수 없습니다. 네트워크 상태를 확인하고 잠시 후 다시 시도해 주세요.');
            });
        }
    };
})(window);

/* 표 행 체크 Shift 범위 선택 (2026-12-20 사용자 결정, 전 서비스 공통)
 *   따로 부를 것 없음. 머리글에 전체 선택 체크박스가 있는 표의 행 체크박스를 하나 누른 뒤
 *   Shift+클릭하면 두 행 사이의 행을 모두 방금 누른 칸과 같은 상태(선택 또는 해제)로 맞춘다
 *   - 사이 행은 checkbox.click() 으로 바꾼다 → 서비스의 click·change 처리(선택 수·버튼 상태)가 그대로 돈다
 *     한 번 누를 때마다 표를 다시 그리는 화면도 되도록 매번 다시 찾는다(같은 열·같은 tbody 순번 기준)
 *   - 대상: thead 의 같은 열에 체크박스가 있는 표의 tbody 체크박스. 머리글 체크박스가 없는 표는 table 에 data-tw-range 를 붙이면 대상
 *   - 제외: TwPicker(.tw-picker — 자체 Shift 범위), table 에 data-tw-range="off"(서비스 자체 처리), 비활성·숨은 행
 *   - Shift+클릭 때 글자가 끌려 선택되는 것도 막는다
 */
(function (global) {
    'use strict';
    if (global.__twRange) return;
    global.__twRange = true;
    var last = new WeakMap();   // tbody → 마지막으로 누른 체크박스의 행 순번
    var busy = false;

    function ctx(cb) {
        if (!cb || cb.type !== 'checkbox') return null;
        var td = cb.closest('td'), tbody = td && td.parentElement && td.parentElement.parentElement;
        var table = tbody && tbody.tagName === 'TBODY' && tbody.parentElement;
        if (!table || table.tagName !== 'TABLE' || table.closest('.tw-picker')) return null;
        var opt = table.getAttribute('data-tw-range');
        if (opt === 'off') return null;
        var col = td.cellIndex;
        if (opt == null) {
            var hr = table.tHead && table.tHead.rows[table.tHead.rows.length - 1];
            var th = hr && hr.cells[col];
            if (!th || !th.querySelector('input[type="checkbox"]')) return null;
        }
        return { tbody: tbody, col: col };
    }
    function boxes(c) {
        var out = [];
        Array.prototype.forEach.call(c.tbody.rows, function (tr) {
            var td = tr.cells[c.col];
            var cb = td && td.querySelector('input[type="checkbox"]');
            out.push(cb && !cb.disabled && tr.offsetParent !== null ? cb : null);
        });
        return out;
    }

    document.addEventListener('mousedown', function (e) {
        if (e.shiftKey && ctx(e.target)) e.preventDefault();
    }, true);
    document.addEventListener('click', function (e) {
        if (busy) return;
        var cb = e.target, c = ctx(cb);
        if (!c) return;
        var list = boxes(c), idx = list.indexOf(cb);
        if (idx < 0) return;
        var from = last.get(c.tbody);
        last.set(c.tbody, idx);
        if (!e.shiftKey || from == null || from === idx) return;
        var on = cb.checked, a = Math.min(from, idx), b = Math.max(from, idx);
        busy = true;
        try {
            for (var i = a; i <= b; i++) {
                if (i === idx) continue;
                var x = boxes(c)[i];             // 다시 그리는 화면 대비 매번 다시 찾음
                if (x && x.checked !== on) x.click();
            }
        } finally { busy = false; }
        try { global.getSelection().removeAllRanges(); } catch (err) { /* 무시 */ }
    });
})(window);

/* ── 휴대폰 표 → 카드(2026-12-25): 표에 .tw-mcard 를 붙이고 칸마다 머리글 이름(data-label)을 단다.
 *   모양은 theme v1.css 의 좁은 화면 규칙이 바꾼다(PC 는 영향 없음). 묶음 머리(두 줄)는 '묶음 이름 칸 이름', 본문 칸을 세로로 합친 표만 제외
 *   빼려면 <table data-tw-mcard="off">. 다시 그리는 표는 MutationObserver 로 따라간다 */
(function (global) {
    'use strict';
    var TABLE = '.app-main table.table';
    // 머리글 글자 — 안에 줄을 나눠 넣은 글자(<br>·작은 글씨)는 띄어 씀('형상 구분클라우드' → '형상 구분 클라우드')
    function thText(th) {
        var out = [];
        (function walk(n) {
            if (n.nodeType === 3) { var t = n.textContent.trim(); if (t) out.push(t); return; }
            if (n.nodeType !== 1 || n.tagName === 'SCRIPT' || n.tagName === 'STYLE') return;
            for (var i = 0; i < n.childNodes.length; i++) walk(n.childNodes[i]);
        })(th);
        return out.join(' ').replace(/\s+/g, ' ');
    }
    // 머리글 칸 이름을 열마다 펼친다 — 묶음 머리(두 줄, colspan·rowspan)는 '묶음 이름 + 칸 이름'
    function headNames(t) {
        var grid = [], rows = t.tHead.rows;
        for (var r = 0; r < rows.length; r++) {
            grid[r] = grid[r] || [];
            var c = 0;
            Array.prototype.forEach.call(rows[r].cells, function (th) {
                while (grid[r][c] !== undefined) c++;
                var txt = thText(th);
                for (var dr = 0; dr < th.rowSpan; dr++) {
                    grid[r + dr] = grid[r + dr] || [];
                    for (var dc = 0; dc < th.colSpan; dc++) grid[r + dr][c + dc] = txt;
                }
                c += th.colSpan;
            });
        }
        var n = Math.max.apply(null, grid.map(function (g) { return g.length; }));
        var out = [];
        for (var i = 0; i < n; i++) {
            var parts = [];
            grid.forEach(function (g) { var v = g[i]; if (v && parts[parts.length - 1] !== v) parts.push(v); });
            out.push(parts.join(' '));
        }
        return out;
    }
    function eligible(t) {
        if (t.getAttribute('data-tw-mcard') === 'off' || t.closest('.modal')) return false;
        if (!t.tHead || !t.tHead.rows.length) return false;
        return !t.querySelector(':scope > tbody > tr > td[rowspan]:not([rowspan="1"])');   // 본문 칸을 세로로 합친 표는 칸 이름을 맞출 수 없음
    }
    function label(t) {
        if (!eligible(t)) { t.classList.remove('tw-mcard'); return; }
        t.classList.add('tw-mcard');
        var heads = headNames(t);
        Array.prototype.forEach.call(t.tBodies, function (tb) {
            Array.prototype.forEach.call(tb.rows, function (tr) {
                var col = 0;
                Array.prototype.forEach.call(tr.cells, function (td) {
                    if (td.colSpan > 1 && tr.cells.length === 1) { td.classList.add('tw-mcard-full'); col += td.colSpan; return; }   // '결과 없음'·펼친 상세 행
                    var h = heads[col] || '';
                    if (td.getAttribute('data-label') !== h) td.setAttribute('data-label', h);
                    col += td.colSpan;
                });
            });
        });
    }
    var seen = new WeakSet();
    function scan() {
        document.querySelectorAll(TABLE).forEach(function (t) {
            label(t);
            if (seen.has(t)) return;
            seen.add(t);
            // 칸 추가·교체(childList)만 본다 — data-label·class 변경은 속성이라 다시 부르지 않음.
            // 여러 번 바뀌어도 한 번으로 모아 마지막 모양에 단다(버리면 머리글을 다시 그리는 중의 빈 이름이 남음)
            var timer = 0;
            new MutationObserver(function () {
                clearTimeout(timer);
                timer = setTimeout(function () { label(t); }, 0);
            }).observe(t, { childList: true, subtree: true, characterData: true });
        });
    }
    // 버튼 칸 위의 빈 라벨(&nbsp; — PC 에서 버튼 높이를 맞추는 용도)은 휴대폰에서 줄만 차지하므로 표시해 둠(CSS 가 숨김)
    function markEmptyLabels() {
        document.querySelectorAll('.app-main .form-label').forEach(function (l) {
            if (!l.textContent.replace(/\u00a0/g, ' ').trim() && !l.children.length) l.classList.add('tw-mlabel-empty');
        });
    }
    function start() {
        markEmptyLabels();
        scan();
        // 나중에 붙는 표(탭 전환·조회 뒤 그리기)
        new MutationObserver(function (ms) {
            for (var i = 0; i < ms.length; i++) {
                for (var j = 0; j < ms[i].addedNodes.length; j++) {
                    var n = ms[i].addedNodes[j];
                    if (n.nodeType === 1 && (n.matches('table.table') || n.querySelector('table.table'))) { scan(); return; }
                }
            }
        }).observe(document.body, { childList: true, subtree: true });
    }
    // 좁은 화면에서만 일한다(PC 는 아무것도 하지 않음). 창을 좁히면 그때 시작
    var mq = global.matchMedia ? global.matchMedia('(max-width: 767.98px)') : null, started = false;
    function maybe() { if (!started && mq && mq.matches) { started = true; start(); } }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', maybe);
    else maybe();
    if (mq) (mq.addEventListener ? mq.addEventListener('change', maybe) : mq.addListener(maybe));
    global.TwMobileCard = { refresh: function () { if (started) scan(); } };
})(window);

/* 탭(2026-12-26) — 공통 탭(.tw-tabs, 도움말 창 .tw-help-tabs)
 *   1) 항목을 가장 긴 글자 기준 같은 너비로(선택 탭은 굵어지므로 굵은 글자 기준). 빼려면 <ul class="nav tw-tabs" data-tw-tabs-equal="off">
 *   2) 선택 탭(.nav-link.active) 아래 파란 밑줄(.tw-tabs-ind)과 연한 파랑 바탕(.tw-tabs-bg)을 미끄러지게 옮김(G2안+S5). Bootstrap 탭·서비스 JS 어느 쪽으로 active 를 바꿔도 따라감
 *   숨은 탭 줄(창·접힌 영역)은 보일 때 다시 잰다. 서비스는 TwTabs.refresh(root) 로 다시 맞출 수 있음 */
(function (global) {
    'use strict';
    var SEL = '.tw-tabs, .modal.tw-help .tw-help-tabs';
    function links(ul) {
        return Array.prototype.filter.call(ul.querySelectorAll('.nav-link'), function (a) { return a.closest('.nav') === ul; });
    }
    function mark(ul, cls) {
        var el = ul.querySelector(':scope > .' + cls);
        if (!el) {
            el = document.createElement('li');
            el.className = cls + ' tw-tabs-ind-now';
            el.setAttribute('aria-hidden', 'true');
            el.setAttribute('role', 'presentation');
            ul.appendChild(el);
        }
        return el;
    }
    function marks(ul) {
        var r = [mark(ul, 'tw-tabs-bg'), mark(ul, 'tw-tabs-ind')];
        ul.classList.add('tw-tabs-js');
        return r;
    }
    function place(ul, now) {
        if (!ul.getClientRects().length) return;
        var ms = marks(ul), on = links(ul).filter(function (a) { return a.classList.contains('active'); })[0];
        if (now) ms.forEach(function (el) { el.classList.add('tw-tabs-ind-now'); });
        if (!on) { ms.forEach(function (el) { el.style.width = '0px'; }); return; }
        // 창이 열리며 커지는 중(transform)에도 맞게 레이아웃 값(offset)으로 잰다 — ul 이 position: relative 라 offsetParent 가 ul
        var left = 0, top = 0, n = on;
        while (n && n !== ul) { left += n.offsetLeft; top += n.offsetTop; n = n.offsetParent; }
        ms.forEach(function (el) { el.style.transform = 'translateX(' + left + 'px)'; el.style.width = on.offsetWidth + 'px'; });   // left 대신 transform(화면이 바빠도 끊기지 않게)
        ms[0].style.top = top + 'px';
        ms[0].style.height = on.offsetHeight + 'px';
        if (now) ms.forEach(function (el) { void el.offsetWidth; el.classList.remove('tw-tabs-ind-now'); });
    }
    function fit(ul) {
        if (!ul.getClientRects().length) return;
        var ls = links(ul), max = 0;
        if (ul.dataset.twTabsEqual !== 'off' && ls.length > 1) {
            ls.forEach(function (a) { a.style.minWidth = ''; });
            ls.forEach(function (a) {
                var w0 = a.style.fontWeight;
                a.style.fontWeight = '700';
                max = Math.max(max, a.offsetWidth);   // transform(창 열림 애니메이션) 영향 없는 레이아웃 너비
                a.style.fontWeight = w0;
            });
            if (max) ls.forEach(function (a) { a.style.minWidth = Math.ceil(max) + 'px'; });
        }
        place(ul, true);
    }
    var ro = global.ResizeObserver ? new ResizeObserver(function (es) {
        es.forEach(function (e) { if (e.contentRect.width) fit(e.target); });
    }) : null;
    function scan(root) {
        var r = root && root.querySelectorAll ? root : document;
        var list = Array.prototype.slice.call(r.querySelectorAll(SEL));
        if (r.matches && r.matches(SEL)) list.push(r);
        list.forEach(function (ul) {
            if (!ul.__twTabs) { ul.__twTabs = 1; if (ro) ro.observe(ul); }
            fit(ul);
        });
    }
    function start() {
        scan();
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { scan(); });
        if (!global.MutationObserver) return;
        new MutationObserver(function (ms) {
            var redo = new Set(), move = new Set(), add = false;
            ms.forEach(function (m) {
                var t = m.target.nodeType === 1 ? m.target : m.target.parentElement;
                var ul = t && t.closest ? t.closest(SEL) : null;
                if (m.type === 'attributes') { if (ul && t.classList.contains('nav-link')) move.add(ul); return; }
                if (ul) { if (!(m.addedNodes.length === 1 && m.addedNodes[0].classList && (m.addedNodes[0].classList.contains('tw-tabs-ind') || m.addedNodes[0].classList.contains('tw-tabs-bg')))) redo.add(ul); return; }
                for (var j = 0; j < m.addedNodes.length; j++) {
                    var n = m.addedNodes[j];
                    if (n.nodeType === 1 && (n.matches(SEL) || n.querySelector(SEL))) { add = true; break; }
                }
            });
            if (add) scan();
            redo.forEach(function (ul) { fit(ul); });
            move.forEach(function (ul) { if (!redo.has(ul)) place(ul, false); });
        }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class'] });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
    global.TwTabs = { refresh: function (root) { scan(root); } };
})(window);

(function () {
    // 본문 폭 전환(12-26) — 한 화면 안에서 탭 등으로 .app-main 의 tw-main-narrow 가 붙거나 떨어질 때 폭을 부드럽게 바꾼다.
    //   서비스는 지금처럼 클래스만 바꾸면 된다. 사용자가 누른 직후에만 움직이고(첫 로딩 때는 바로), '동작 줄이기' 설정이면 바로 바뀐다
    var acted = 0;
    ['pointerdown', 'keydown'].forEach(function (t) { document.addEventListener(t, function () { acted = Date.now(); }, true); });
    function watch() {
        var main = document.querySelector('.app-main');
        if (!main || !main.animate || !window.MutationObserver) return;
        var narrow = main.classList.contains('tw-main-narrow'), width = main.offsetWidth, anim = null;
        window.addEventListener('resize', function () { if (!anim) width = main.offsetWidth; });
        new MutationObserver(function () {
            var now = main.classList.contains('tw-main-narrow');
            if (now === narrow) return;
            narrow = now;
            var from = anim ? main.offsetWidth : width;
            if (anim) { anim.cancel(); anim = null; }
            var to = width = main.offsetWidth;
            if (from === to || Date.now() - acted > 1000 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
            var a = anim = main.animate(
                [{ maxWidth: from + 'px', marginInline: 'auto' }, { maxWidth: to + 'px', marginInline: 'auto' }],
                { duration: 200, easing: 'cubic-bezier(.4, 0, .2, 1)' });
            a.onfinish = function () { if (anim === a) { anim = null; width = main.offsetWidth; } };
        }).observe(main, { attributes: true, attributeFilter: ['class'] });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
})();

/* 회사 이메일 입력(2026-12-27) — input[data-tw-mail-domain]: data-tw-mail-preview 로 지정한 요소에 '계정명@도메인'(빈 칸이면 '-')을
   보이고, 전체 주소를 넣으면 @ 뒤를 잘라 계정명만 남긴다. 자르기는 붙여 넣기·칸을 떠날 때·제출할 때만
   (치는 중에 '@' 에서 자르면 뒤에 친 글자가 계정명에 붙는다). 서버(tw_auth)도 @ 뒤를 버린다. 모양은 auth/v1.css 의 .tw-mail-suffix */
(function () {
    var SEL = 'input[data-tw-mail-domain]';
    function preview(inp) {
        var out = inp.getAttribute('data-tw-mail-preview');
        var el = out && document.getElementById(out);
        var v = inp.value.split('@')[0].trim();
        if (el) el.textContent = v ? v + '@' + inp.getAttribute('data-tw-mail-domain') : '-';
    }
    function cut(inp) {
        if (inp.value.indexOf('@') >= 0) inp.value = inp.value.split('@')[0].trim();
        preview(inp);
    }
    function match(t) { return t && t.matches && t.matches(SEL); }
    document.addEventListener('input', function (e) { if (match(e.target)) preview(e.target); });
    document.addEventListener('change', function (e) { if (match(e.target)) cut(e.target); });
    document.addEventListener('paste', function (e) { if (match(e.target)) { var t = e.target; setTimeout(function () { cut(t); }, 0); } });
    document.addEventListener('submit', function (e) {
        if (e.target && e.target.querySelectorAll) e.target.querySelectorAll(SEL).forEach(cut);
    }, true);
    function init() { document.querySelectorAll(SEL).forEach(preview); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

/* 검색 너그럽게 맞추기 TwMatch (2027-01-02)
 *   TwMatch(칸 글자, 검색어) → true/false. 검색어가 비면 true
 *   ① 대소문자 무시하고 그대로 들어 있으면 맞음(예전 결과는 그대로 나옴)
 *   ② 아니면 띄어 쓴 단어가 모두 들어 있으면 맞음(순서 무관). 단어는 공백·-·_ 차이를 무시하고 비교 — 'skt udm' · 'udm skt' · 'skt-udm' 모두 'SKT_UDM' 을 찾음
 *   ★ IP·버전·경로 칸에는 쓰지 말 것(기호가 뜻을 가짐) — 예전처럼 includes
 */
(function (global) {
    'use strict';
    if (global.TwMatch) return;
    function squash(s) { return s.replace(/[\s_-]+/g, ''); }
    global.TwMatch = function (text, query) {
        var q = String(query == null ? '' : query).trim().toLowerCase();
        if (!q) return true;
        var t = String(text == null ? '' : text).toLowerCase();
        if (t.indexOf(q) >= 0) return true;
        var flat = squash(t);
        return q.split(/\s+/).every(function (w) {
            var f = squash(w);
            return f ? flat.indexOf(f) >= 0 : t.indexOf(w) >= 0;      // 기호뿐인 단어는 그대로 비교
        });
    };
})(window);

/* 긴 표의 머리글 고정 (2027-01-02) — 가로로 넘치지 않는 표 묶음은 스크롤 상자를 풀어(.tw-hfit) 머리글(theme v1 의 sticky)이 화면 위에 붙게 한다
 *   .table-responsive·.table-container 는 overflow-x: auto 라 그 안에서 고정이 풀린다. 표가 묶음보다 넓으면 예전처럼 가로 스크롤
 *   높이를 정해 안에서 세로로 스크롤하는 묶음과 창(modal) 안 표는 건드리지 않음. 빼려면 묶음에 data-tw-hfit="off"
 */
(function (global) {
    'use strict';
    if (global.__twHfit || !global.ResizeObserver) return;
    global.__twHfit = true;
    var SEL = '.app-main .table-responsive, .app-main .table-container';
    var seen = new WeakSet(), timer = null;

    function heads(box, on) {       // 머리글이 여러 줄이면 둘째 줄부터 윗줄 높이만큼 내려 붙인다
        box.querySelectorAll('table > thead').forEach(function (h) {
            var y = 0;
            if (h.rows.length < 2 || h.closest('.modal')) return;
            Array.prototype.forEach.call(h.rows, function (r, i) {
                if (i) Array.prototype.forEach.call(r.cells, function (c) {
                    if (on && (c._twTop || getComputedStyle(c).top === '0px')) { c._twTop = true; c.style.top = y + 'px'; }
                    else if (!on && c._twTop) { c._twTop = false; c.style.top = ''; }
                });
                // 줄 높이 = 그 줄의 합치지 않은 칸 높이(rowspan 칸은 아랫줄까지 포함하므로 제외)
                var one = Array.prototype.filter.call(r.cells, function (c) { return c.rowSpan === 1 && c.offsetHeight; })[0];
                y += one ? one.offsetHeight : r.offsetHeight;
            });
        });
    }
    function check(box) {
        if (!box.clientWidth) return;
        var cs = getComputedStyle(box);
        var ok = box.getAttribute('data-tw-hfit') !== 'off' && cs.maxHeight === 'none' && !box.closest('.modal')
            && box.scrollWidth <= box.clientWidth + 1 && (box.classList.contains('tw-hfit') || box.scrollHeight <= box.clientHeight + 1);
        if (ok !== box.classList.contains('tw-hfit')) box.classList.toggle('tw-hfit', ok);
        heads(box, ok);
    }
    var ro = new ResizeObserver(function (es) {
        var set = new Set();
        es.forEach(function (e) { var b = e.target.closest('.table-responsive, .table-container'); while (b) { set.add(b); b = b.parentElement && b.parentElement.closest('.table-responsive, .table-container'); } });
        requestAnimationFrame(function () { set.forEach(check); });
    });
    function scan() {
        timer = null;
        document.querySelectorAll(SEL).forEach(function (box) {
            if (!seen.has(box)) { seen.add(box); ro.observe(box); }
            box.querySelectorAll('table').forEach(function (t) { if (!seen.has(t)) { seen.add(t); ro.observe(t); } });
        });
    }
    function start() {
        scan();
        new MutationObserver(function () { if (!timer) timer = setTimeout(scan, 300); }).observe(document.body, { childList: true, subtree: true });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})(window);
