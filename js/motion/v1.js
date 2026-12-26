/* 사내 서비스 공통 움직임 v1 (2026-12-26 사용자 결정) — css/motion/v1.css 와 함께 쓴다. 로더 body 파트가 js/pager/v1.js 뒤에 넣는다
 *
 * 서비스가 부르는 함수(반드시 존재 확인 후: window.TwMotion && TwMotion.flashRow(tr))
 *   TwMotion.flashRow(el)        10. tr 또는 카드(요소·선택자). 1.6초 노란 빛 — 저장 성공 뒤 그 행을 다시 그린 다음 호출
 *                                (TwFlash 는 기존 파랑 '바뀐 행' 강조로 그대로 둠 — 저장 강조는 flashRow)
 *   TwMotion.count(el, n, opts)  12+29. el 의 숫자를 n 으로. 바뀌면 숫자 자리만 굴림(글자·쉼표·접두·접미는 고정, 새로 생긴 자리는 굴리지 않고 나타남),
 *                                늘면 초록으로 톡 튐. opts.format(n) → 문자열(기본 천 단위 쉼표, 예: n => '총 ' + n.toLocaleString() + '대')
 *                                첫 호출: 화면에 이미 있던 글자에 숫자가 있으면('0' 포함) 그것을 이전 값으로 보고 굴림, '-'·빈칸·숫자 없음이면 그냥 표시
 *   TwMotion.shake(input)        16. 흔들고 is-invalid 추가(입력·변경하면 is-invalid 제거)
 *   TwMotion.paneIn(el, dir)     4. 탭 칸 전환을 직접(display) 하는 화면 — 새로 보인 칸을 dir = 1(오른쪽에서) | -1(왼쪽에서) 밀어 넣음
 *   TwMotion.collapse(el, open)  30. 자체 접기 대신(열기·닫기 모두 이 함수만). Promise 반환
 *                                open=true : hidden 속성·d-none 클래스·style display:none 을 모두 풀고 높이를 부드럽게 펼침
 *                                open=false: 높이를 부드럽게 줄인 뒤 원래 쓰던 방식으로 숨김(d-none 이 붙어 있던 요소면 d-none, 아니면 hidden.
 *                                            hidden 이 CSS 에 막히면 display:none 도). 이미 그 상태면 아무것도 안 함
 *
 * 공통이 자동으로 하는 것(서비스 수정 없음)
 *   2 보기 전환(.tw-view-toggle) 칩 미끄러짐 · 3 nav 밑줄이 마우스를 따라감 · 4 .tw-tabs Bootstrap 탭 칸이 방향 따라 밀려 들어옴
 *   6 TwState.loading 뒤 첫 데이터 행이 차례로 떠오름(앞 12행, 0.16초·8ms 간격 — 12-26 D안) · 7 th.sortable 정렬 때 화살표 회전 + 행 이동(FLIP, 300행 이하)
 *   11 스크롤 상자 안 sticky 머리글 아래 그림자 · 16 .is-invalid 가 새로 붙은 입력칸 흔들림 · 24 title 툴팁(0.25초)
 *   29 .tw-tab-cnt 값이 바뀌면 자리마다 굴림 · 30 Bootstrap collapse 머리(button·a·div)의 chevron 회전(aria-expanded 기준) · 32 새로고침 아이콘 한 바퀴
 * '동작 줄이기' 설정이면 움직임은 모두 하지 않는다(함수는 값·상태만 즉시 바꿈)
 */
(function (global) {
    'use strict';
    if (global.TwMotion) return;

    var doc = document;
    var mq = global.matchMedia ? global.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var EASE = 'cubic-bezier(.3, .7, .2, 1)';
    var canAnim = typeof Element !== 'undefined' && typeof Element.prototype.animate === 'function';
    function reduced() { return !!(mq && mq.matches); }
    function moving() { return canAnim && !reduced(); }
    function resolve(el) { return typeof el === 'string' ? doc.querySelector(el) : el; }
    function visible(el) { return !!(el && el.getClientRects().length); }
    function hasCls(s, c) { return (' ' + (s || '') + ' ').indexOf(' ' + c + ' ') >= 0; }

    /* ── 10 저장한 행 노란 빛 ── */
    function flashOne(c) {
        c.classList.remove('tw-m-flash-a', 'tw-m-flash-b', 'tw-m-rel');
        clearTimeout(c.__twFlashT);
        var cls = getComputedStyle(c, '::after').content === 'none' ? 'tw-m-flash-a'
            : getComputedStyle(c, '::before').content === 'none' ? 'tw-m-flash-b' : '';
        if (!cls) {   // 칸의 ::before·::after 를 이미 쓰고 있으면(복사 칸 + 휴대폰 카드) 바탕색으로
            c.animate([{ backgroundColor: 'rgba(253, 176, 34, .22)' }, { backgroundColor: 'transparent' }], { duration: 1600, easing: 'ease' });
            return;
        }
        var rel = getComputedStyle(c).position === 'static';
        void c.offsetWidth;
        if (rel) c.classList.add('tw-m-rel');
        c.classList.add(cls);
        c.__twFlashT = setTimeout(function () { c.classList.remove(cls, 'tw-m-rel'); }, 1700);
    }
    function flashRow(el) {
        el = resolve(el);
        if (!el || !moving()) return;
        if (el.tagName === 'TR') Array.prototype.forEach.call(el.cells, flashOne);
        else flashOne(el);
    }

    /* ── 12·29 숫자 ── */
    function hasDigit(s) { return !!s && /\d/.test(s); }
    function digits(s) { return String(s).replace(/\D/g, ''); }
    function toNum(s) { return Number(digits(s) || 0); }
    function fmt(n, opts) {
        if (opts && typeof opts.format === 'function') return String(opts.format(n));
        return typeof n === 'number' && isFinite(n) ? n.toLocaleString('ko-KR') : String(n == null ? '' : n);
    }
    function finish(el, txt) {
        clearTimeout(el.__twOdoT);
        el.__twOdo = null;
        el.textContent = txt;
    }
    // 숫자 자리는 오른쪽 끝부터 짝을 지어 옛 자리 → 새 자리로 굴림. 짝이 없는(새로 생긴) 자리와 숫자 아닌 글자는 고정
    function roll(el, a, b, up) {
        clearTimeout(el.__twOdoT);
        if (!moving() || !visible(el)) { finish(el, b); return; }
        var od = digits(a), nd = digits(b), total = nd.length, k = 0;
        var box = doc.createElement('span');
        box.className = 'tw-m-odo';
        box.setAttribute('aria-label', b);
        var cols = [];
        for (var i = 0; i < b.length; i++) {
            var ch = b.charAt(i);
            if (!/\d/.test(ch)) {
                var s = doc.createElement('span');
                s.textContent = ch === ' ' ? '\u00a0' : ch;
                box.appendChild(s);
                continue;
            }
            var fromRight = total - 1 - k++, oi = od.length - 1 - fromRight;
            if (oi < 0) {   // 새로 생긴 자리 — 굴리지 않고 그냥 나타남
                var n = doc.createElement('span');
                n.textContent = ch;
                box.appendChild(n);
                continue;
            }
            var col = doc.createElement('span');
            col.className = 'tw-m-odo-col';
            col.setAttribute('aria-hidden', 'true');
            for (var d = 0; d < 10; d++) { var x = doc.createElement('span'); x.textContent = d; col.appendChild(x); }
            col.style.transition = 'none';
            col.style.transform = 'translateY(' + (-1.2 * +od.charAt(oi)) + 'em)';
            cols.push([col, +ch]);
            box.appendChild(col);
        }
        el.__twOdo = box;
        el.textContent = '';
        el.appendChild(box);
        void box.offsetWidth;
        cols.forEach(function (c) { c[0].style.transition = ''; c[0].style.transform = 'translateY(' + (-1.2 * c[1]) + 'em)'; });
        if (up) {
            el.classList.remove('tw-m-up');
            void el.offsetWidth;
            el.classList.add('tw-m-up');
            clearTimeout(el.__twUpT);
            el.__twUpT = setTimeout(function () { el.classList.remove('tw-m-up'); }, 700);
        }
        el.__twOdoT = setTimeout(function () { if (el.__twOdo === box && box.parentNode === el) finish(el, b); }, 540);
    }
    function count(el, n, opts) {
        el = resolve(el);
        if (!el) return;
        var txt = fmt(n, opts), old = el.__twCountT;
        if (old === undefined) {               // 첫 호출 — 화면에 있던 글자에 숫자가 있으면 그것에서 굴림
            var cur = el.__twOdo ? '' : el.textContent.trim();
            old = hasDigit(cur) ? cur : null;
        }
        el.__twCountT = txt;
        if (old === txt) {
            if (!el.__twOdo && el.textContent !== txt) el.textContent = txt;
            return;
        }
        if (!hasDigit(old) || !hasDigit(txt)) { finish(el, txt); return; }
        roll(el, old, txt, toNum(txt) > toNum(old));
    }
    // .tw-tab-cnt — 서비스가 글자를 바꾸면 이전 글자와 비교해 굴림(처음 그린 배지·숫자가 없는 값은 그대로)
    function tabCnt(t, m) {
        if (t.__twOdo && t.contains(t.__twOdo)) return;
        var nt = t.textContent.trim();
        if (nt === t.__twCountT) return;
        var old = t.__twCountT;
        if (old === undefined) old = Array.prototype.map.call(m.removedNodes, function (x) { return x.textContent; }).join('').trim();
        t.__twCountT = nt;
        if (!hasDigit(old) || !hasDigit(nt)) return;
        roll(t, old, nt, toNum(nt) > toNum(old));
    }

    /* ── 16 입력 오류 흔들림 ── */
    function shakeTarget(el) {
        if (visible(el)) return el;
        var s = el.nextElementSibling;   // select2 로 가린 select
        return s && s.classList.contains('select2') && visible(s) ? s : null;
    }
    function doShake(el) {
        var t = shakeTarget(el);
        if (!t || !moving()) return;
        t.classList.remove('tw-m-shake');
        void t.offsetWidth;
        t.classList.add('tw-m-shake');
        clearTimeout(t.__twShakeT);
        t.__twShakeT = setTimeout(function () { t.classList.remove('tw-m-shake'); }, 420);
    }
    function shake(el) {
        el = resolve(el);
        if (!el) return;
        el.__twShakeAt = Date.now();
        el.classList.add('is-invalid');
        doShake(el);
        if (el.focus && doc.activeElement !== el) { try { el.focus({ preventScroll: false }); } catch (e) { el.focus(); } }   // 틀린 칸으로 초점
        if (!el.__twShakeOff) {
            el.__twShakeOff = function () {
                el.classList.remove('is-invalid');
                el.removeEventListener('input', el.__twShakeOff);
                el.removeEventListener('change', el.__twShakeOff);
                el.__twShakeOff = null;
            };
            el.addEventListener('input', el.__twShakeOff);
            el.addEventListener('change', el.__twShakeOff);
        }
    }
    function autoShake(t) {
        if (Date.now() - (t.__twShakeAt || 0) < 150) return;
        if (!t.matches('input, select, textarea, .form-control, .form-select')) return;
        doShake(t);
    }

    /* ── 4 탭 칸 방향 전환 ── */
    function clipX(p, ms) {
        if (!p || getComputedStyle(p).overflowY !== 'visible') return;   // 이미 스크롤 상자면 그 상자가 자름
        if (p.__twClipT) clearTimeout(p.__twClipT); else p.__twClipPrev = p.style.overflowX;
        p.style.overflowX = 'clip';   // 밀려 들어오는 동안 가로 스크롤바가 생기지 않게
        p.__twClipT = setTimeout(function () { p.style.overflowX = p.__twClipPrev; p.__twClipT = 0; }, ms);
    }
    function paneIn(el, dir) {
        el = resolve(el);
        if (!el || !moving() || !visible(el)) return;
        clipX(el.parentElement, 300);
        el.animate([{ opacity: 0, transform: 'translateX(' + (dir < 0 ? -24 : 24) + 'px)' }, { opacity: 1, transform: 'none' }],
            { duration: 260, easing: EASE });
    }
    doc.addEventListener('shown.bs.tab', function (e) {
        var t = e.target, prev = e.relatedTarget;
        var ul = t && t.closest && t.closest('.tw-tabs, .tw-help-tabs');
        if (!ul || !prev || !ul.contains(prev)) return;
        var sel = t.getAttribute('data-bs-target') || t.getAttribute('href');
        var pane = null;
        try { pane = sel && sel.charAt(0) === '#' ? doc.querySelector(sel) : null; } catch (err) { pane = null; }
        if (!pane) return;
        var ls = Array.prototype.slice.call(ul.querySelectorAll('.nav-link'));
        if (pane.classList.contains('fade')) pane.classList.add('show');   // Bootstrap fade 가 뒤늦게 다시 흐려지지 않게
        paneIn(pane, ls.indexOf(t) > ls.indexOf(prev) ? 1 : -1);
    });

    /* ── 30 접기 ── */
    function shown(el) { return !el.hidden && !el.classList.contains('d-none') && getComputedStyle(el).display !== 'none'; }
    function showIt(el) {
        if (el.classList.contains('d-none')) el.__twHideWay = 'd-none';
        else if (el.hidden) el.__twHideWay = 'hidden';
        el.hidden = false;
        el.classList.remove('d-none');
        if (el.style.display === 'none') el.style.display = '';
        if (getComputedStyle(el).display === 'none') el.style.display = 'block';   // CSS 가 처음부터 숨겨 둔 요소
    }
    function hideIt(el) {
        if (el.__twHideWay === 'd-none') { el.classList.add('d-none'); return; }
        el.hidden = true;
        if (getComputedStyle(el).display !== 'none') el.style.display = 'none';    // display 를 정한 CSS 가 hidden 을 이기는 경우
    }
    function collapse(el, open) {
        el = resolve(el);
        if (!el) return Promise.resolve(false);
        open = !!open;
        if (el.__twCollapseEnd) {
            if (el.__twCollapseOpen === open) return el.__twCollapseP;
            el.__twCollapseEnd(true);
        } else if (shown(el) === open) {
            return Promise.resolve(false);
        }
        if (!moving()) { if (open) showIt(el); else hideIt(el); return Promise.resolve(true); }
        // 자식을 옮기지 않고(안쪽 입력칸 초점·input-group 모양 유지) 요소 높이·위아래 여백·투명도만 움직인다(30 은 높이 예외 허용)
        if (open) showIt(el);
        var cs = getComputedStyle(el);
        var full = { height: el.scrollHeight + 'px', paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, opacity: 1 };
        if (open) full.height = el.getBoundingClientRect().height + 'px';
        var zero = { height: '0px', paddingTop: '0px', paddingBottom: '0px', opacity: 0 };
        var prevOverflow = el.style.overflow;
        el.style.overflow = 'hidden';
        var anim = el.animate(open ? [zero, full] : [full, zero], { duration: 280, easing: EASE });
        el.__twCollapseOpen = open;
        el.__twCollapseP = new Promise(function (res) {
            function end(cut) {
                if (el.__twCollapseEnd !== end) return;
                el.__twCollapseEnd = null;
                if (cut) anim.cancel();
                el.style.overflow = prevOverflow;
                if (!open && !cut) hideIt(el);
                res(!cut);
            }
            el.__twCollapseEnd = end;
            anim.onfinish = function () { end(false); };
            anim.oncancel = function () { end(true); };
        });
        return el.__twCollapseP;
    }
    // Bootstrap collapse 머리(button·a·div 모두)의 chevron — aria-expanded 가 처음 상태와 달라지면 회전(tw-m-open).
    // 처음 접힌 머리는 aria-expanded=true 일 때 회전. 서비스가 열고 닫을 때 아이콘 자체를 바꾸면(chevron-down ↔ up) 회전하지 않음
    var COL_ICO = '.bi-chevron-down, .bi-chevron-right, .bi-chevron-up';
    function colToggles(target) {
        return Array.prototype.filter.call(doc.querySelectorAll('[data-bs-toggle="collapse"]'), function (t) {
            var s = t.getAttribute('data-bs-target') || t.getAttribute('href');
            try { return !!s && s !== '#' && target.matches(s); } catch (e) { return false; }
        });
    }
    function colBase(t) {
        if (t.__twColBase !== undefined) return;
        var i = t.querySelector(COL_ICO), ae = t.getAttribute('aria-expanded');
        t.__twColBase = i ? i.className : null;
        t.__twColInit = ae === null ? !t.classList.contains('collapsed') : ae === 'true';
    }
    function colSync(t) {
        var i = t.querySelector(COL_ICO);
        if (!i || t.__twColBase === null || i.className !== t.__twColBase) { t.classList.remove('tw-m-open'); return; }
        t.classList.toggle('tw-m-open', (t.getAttribute('aria-expanded') === 'true') !== t.__twColInit);
    }
    function colScan() { Array.prototype.forEach.call(doc.querySelectorAll('[data-bs-toggle="collapse"]'), colBase); }
    ['show.bs.collapse', 'hide.bs.collapse'].forEach(function (name) {
        doc.addEventListener(name, function (e) {
            var ts = colToggles(e.target);
            ts.forEach(colBase);
            setTimeout(function () { ts.forEach(colSync); }, 0);   // Bootstrap 이 aria-expanded 를 바꾼 뒤
        });
    });
    ['shown.bs.collapse', 'hidden.bs.collapse'].forEach(function (name) {
        doc.addEventListener(name, function (e) { colToggles(e.target).forEach(colSync); });   // 끝난 뒤 아이콘을 바꾸는 서비스
    });

    /* ── 6 데이터 도착 때 행이 차례로 떠오름 — TwState.loading 뒤 첫 그림에만 ── */
    function disarm(tb) {
        if (!tb || !tb.__twArm) return;
        tb.__twArm.disconnect();
        clearTimeout(tb.__twArmT);
        tb.__twArm = null;
    }
    function rise(tb) {
        var rows = tb.rows;
        for (var i = 0, n = 0; i < rows.length && n < 12; i++) {
            if (rows[i].classList.contains('tw-state-row')) continue;
            rows[i].animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }],
                { duration: 160, delay: n * 8, easing: EASE, fill: 'backwards' });
            n++;
        }
    }
    function arm(tb) {
        if (!tb || !moving() || !global.MutationObserver) return;
        tb.__twLoadedAt = Date.now();
        if (tb.__twArm) return;
        tb.__twArm = new MutationObserver(function () {
            var rows = tb.rows;
            if (!rows.length) return;
            if (rows[0].classList.contains('tw-state-row')) {
                if (!rows[0].classList.contains('tw-state-loading')) disarm(tb);
                return;
            }
            disarm(tb);
            if (visible(tb)) { rise(tb); return; }
            // 모달을 열면서 불러온 표는 응답이 창보다 먼저 와 아직 안 보임 — 창이 다 열린 뒤 떠오르게(12-26 점검)
            var m = tb.closest('.modal');
            if (m) m.addEventListener('shown.bs.modal', function () { if (visible(tb)) rise(tb); }, { once: true });
        });
        tb.__twArm.observe(tb, { childList: true });
        tb.__twArmT = setTimeout(function () { disarm(tb); }, 60000);
    }
    function wrapState() {
        var S = global.TwState;
        if (!S || S.__twMotion) return;
        S.__twMotion = true;
        var L = S.loading;
        S.loading = function (tbody) { var r = L.apply(this, arguments); arm(tbody); return r; };
        ['empty', 'error'].forEach(function (k) {
            var f = S[k];
            S[k] = function (tbody) { disarm(tbody); return f.apply(this, arguments); };
        });
    }
    wrapState();

    /* ── 7 정렬: 화살표 회전 + 행이 새 자리로 이동(FLIP, 행 300개 이하) ── */
    function rowKey(r) { return r.textContent.replace(/\s+/g, ' ').trim(); }
    function shownRows(tb) { return Array.prototype.filter.call(tb.rows, function (r) { return r.getClientRects().length; }); }
    function sortOf(th) { return th.classList.contains('sort-asc') ? 'asc' : th.classList.contains('sort-desc') ? 'desc' : ''; }
    doc.addEventListener('click', function (e) {
        var th = e.target.closest && e.target.closest('th.sortable');
        if (!th || !moving() || !global.MutationObserver) return;
        var table = th.closest('table');
        if (!table) return;
        var at = Date.now(), was = sortOf(th);
        // 화살표 — 오름↔내림이 바뀔 때 ::after 를 반 바퀴 돌림(서비스가 클래스를 바꾼 뒤)
        if (was) {
            var ao = new MutationObserver(function () {
                var now = sortOf(th);
                if (!now || now === was) return;
                ao.disconnect();
                try { th.animate([{ transform: 'rotate(180deg)' }, { transform: 'none' }], { duration: 250, easing: EASE, pseudoElement: '::after' }); } catch (err) { /* 미지원 브라우저 */ }
            });
            ao.observe(th, { attributes: true, attributeFilter: ['class'] });
            setTimeout(function () { ao.disconnect(); }, 3000);
        }
        var tb = table.tBodies[0];
        var vis = tb ? shownRows(tb) : [];
        if (vis.length < 2 || vis.length > 300) return;
        var first = new Map();
        vis.forEach(function (r) {
            var k = rowKey(r);
            if (!first.has(k)) first.set(k, []);
            first.get(k).push(r.getBoundingClientRect().top);
        });
        var moT = 0;
        var mo = new MutationObserver(function () {
            var body = table.tBodies[0];
            if (!body) return;
            var rows = body.rows;
            if (!rows.length || rows[0].classList.contains('tw-state-row')) return;   // 서버 정렬: 불러오는 중 행은 지나간다
            mo.disconnect();
            clearTimeout(moT);
            if ((body.__twLoadedAt || 0) >= at) return;                               // 불러오는 중 표시 뒤 첫 그림은 6 이 맡음
            var now = shownRows(body);
            if (now.length > 300) return;
            var vh = global.innerHeight;
            now.forEach(function (r) {
                var list = first.get(rowKey(r));
                if (!list || !list.length) return;
                var from = list.shift(), to = r.getBoundingClientRect().top, d = from - to;
                if (Math.abs(d) < 1 || ((from < -60 || from > vh + 60) && (to < -60 || to > vh + 60))) return;
                r.animate([{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], { duration: 320, easing: EASE });
            });
        });
        mo.observe(table, { childList: true, subtree: true });
        moT = setTimeout(function () { mo.disconnect(); }, 3000);
    }, true);

    /* ── 11 sticky 머리글 스크롤 그림자 — 스크롤 상자(.table-container·.table-responsive 등) 안 첫 sticky 머리글 표 ── */
    function stickyTable(b) {
        var ts = b.querySelectorAll('table');
        for (var i = 0; i < ts.length && i < 3; i++) {
            var h = ts[i].tHead, c = h && h.rows[0] && h.rows[0].cells[0];
            if (c && getComputedStyle(c).position === 'sticky') { ts[i].classList.add('tw-m-shead'); return ts[i]; }
        }
        return null;
    }
    var pageT = null, pageAt = 0;
    function pageShadow() {
        if (!pageT || Date.now() - pageAt > 2000) {
            pageAt = Date.now();
            pageT = Array.prototype.filter.call(doc.querySelectorAll('table'), function (t) {
                var c = t.tHead && t.tHead.rows[0] && t.tHead.rows[0].cells[0];
                return c && t.getClientRects().length && getComputedStyle(c).position === 'sticky';
            }).slice(0, 5);
            pageT.forEach(function (t) { t.classList.add('tw-m-shead'); });
        }
        pageT.forEach(function (t) {
            var c = t.tHead.rows[0].cells[0];
            var on = c.getBoundingClientRect().top - t.getBoundingClientRect().top > 1;
            if (on !== !!t.__twPageScrolled) { t.__twPageScrolled = on; if (!t.__twScrolled) t.classList.toggle('tw-m-scrolled', on); }
        });
    }
    doc.addEventListener('scroll', function (e) {
        var b = e.target;
        if (b === doc) { pageShadow(); return; }
        if (!b || b.nodeType !== 1) return;
        var t = b.__twSTable;
        if (t && !b.contains(t)) t = undefined;
        if (t === undefined || (t === null && Date.now() - (b.__twSTableAt || 0) > 2000)) {
            t = b.__twSTable = stickyTable(b);
            b.__twSTableAt = Date.now();
        }
        if (!t) return;
        var on = b.scrollTop > 0;
        if (on !== !!t.__twScrolled) { t.__twScrolled = on; t.classList.toggle('tw-m-scrolled', on || !!t.__twPageScrolled); }
    }, { capture: true, passive: true });

    /* ── 2 보기 전환 칩 — 사용자가 누르거나 키보드로 바꿀 때만(코드로 바꾼 복원 값은 움직이지 않음) ── */
    function toggleActive(g) {
        return g.querySelector(':scope > .btn.active') || g.querySelector(':scope > .btn-check:checked + .btn');
    }
    function chipOf(g) {
        var c = g.querySelector(':scope > .tw-m-chip');
        if (!c) { c = doc.createElement('span'); c.className = 'tw-m-chip'; c.setAttribute('aria-hidden', 'true'); g.appendChild(c); }
        return c;
    }
    function slide(g) {
        var to = toggleActive(g), from = g.__twPrev;
        if (!to || !from || from === to) return;
        g.__twPrev = null;
        if (!from.isConnected || !moving() || !visible(g)) return;
        var c = chipOf(g);
        c.style.transition = 'none';
        c.style.width = to.offsetWidth + 'px';
        c.style.transform = 'translateX(' + from.offsetLeft + 'px)';
        void c.offsetWidth;
        c.style.transition = '';
        g.classList.add('tw-m-moving');
        c.style.transform = 'translateX(' + to.offsetLeft + 'px)';
        clearTimeout(g.__twChipT);
        g.__twChipT = setTimeout(function () { g.classList.remove('tw-m-moving'); }, 260);
    }
    ['pointerdown', 'keydown'].forEach(function (n) {
        doc.addEventListener(n, function (e) {
            var g = e.target.closest && e.target.closest('.btn-group.tw-view-toggle');
            if (g) g.__twPrev = toggleActive(g);
        }, true);
    });
    doc.addEventListener('change', function (e) {
        var t = e.target;
        if (t && t.classList && t.classList.contains('btn-check') && t.parentElement && t.parentElement.classList.contains('tw-view-toggle')) slide(t.parentElement);
    });

    /* ── 3 nav 밑줄이 마우스를 따라감(넓은 화면) ── */
    function initNav() {
        var nav = doc.querySelector('nav.navbar.bg-primary');
        if (!nav || nav.__twMotion) return;
        nav.__twMotion = true;
        var wide = global.matchMedia ? global.matchMedia('(min-width: 992px)') : { matches: true };
        var ind = doc.createElement('span');
        ind.className = 'tw-m-nav-ind';
        ind.setAttribute('aria-hidden', 'true');
        nav.appendChild(ind);
        var cur = null, timer = 0;
        function isLink(a) { return !!a && a.matches('.nav-link') && !a.matches('.navbar-brand, .tw-user-chip') && !a.closest('.dropdown-menu') && visible(a); }
        function active() { return Array.prototype.filter.call(nav.querySelectorAll('.nav-link.active'), isLink)[0] || null; }
        function put(a, now) {
            var nr = nav.getBoundingClientRect(), r = a.getBoundingClientRect();
            if (now) ind.style.transition = 'none';
            ind.style.transform = 'translate(' + (r.left - nr.left) + 'px, ' + (r.bottom - nr.top - 2) + 'px) scaleX(' + (r.width / 100) + ')';
            if (now) { void ind.offsetWidth; ind.style.transition = ''; }
        }
        nav.addEventListener('mouseover', function (e) {
            if (!wide.matches || !moving()) return;
            var a = e.target.closest && e.target.closest('.nav-link');
            if (!isLink(a) || a === cur) return;
            clearTimeout(timer);
            if (!nav.classList.contains('tw-m-nav-on')) { put(active() || a, true); nav.classList.add('tw-m-nav-on'); }
            cur = a;
            put(a);
        });
        nav.addEventListener('mouseleave', function () {
            if (!nav.classList.contains('tw-m-nav-on')) return;
            cur = null;
            var act = active();
            if (!act) { nav.classList.remove('tw-m-nav-on'); return; }
            put(act);
            timer = setTimeout(function () { nav.classList.remove('tw-m-nav-on'); }, 260);
        });
    }

    /* ── 32 새로고침 아이콘 한 바퀴(계속 도는 로딩 아이콘은 건드리지 않음) ── */
    doc.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('button, .btn, [role="button"]');
        if (!b || b.disabled || !moving()) return;
        var i = b.querySelector(':scope > i.bi-arrow-clockwise, :scope > i.bi-arrow-repeat');
        if (!i || i.__twSpin || getComputedStyle(i).animationName !== 'none') return;
        i.__twSpin = i.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 600, easing: EASE });
        i.__twSpin.onfinish = i.__twSpin.oncancel = function () { i.__twSpin = null; };
    });

    /* ── 24 툴팁 — title 을 가진 버튼·아이콘·배지·[data-tw-tip] 에 0.25초 머물면 공통 말풍선 ──
     *   올리는 순간 title 을 data-tw-m-title 로 옮겨 브라우저 기본 말풍선을 막고, 떠나거나 누르거나 스크롤하면 되돌린다
     *   제외: 입력칸류·표 칸 자체, 표 안 글자 없는 작은 버튼(pref v1 즉시 말풍선), '…' 로 잘린 표 칸(ui v1 칸 말풍선), Bootstrap 말풍선, 터치 */
    var TIP_SEL = 'button[title], a[title], .btn[title], [role="button"][title], [role="tab"][title], i[title], .bi[title], svg[title], img[title], ' +
        '.badge[title], .tw-badge[title], span[title], label[title], [data-tw-tip], [data-tw-m-title]';
    var tip = null, owner = null, tipT = 0, hideT = 0;
    function tipText(el) { return el.getAttribute('title') || el.getAttribute('data-tw-m-title') || el.getAttribute('data-tw-tip') || ''; }
    function tipTarget(node) {
        var el = node && node.closest ? node.closest(TIP_SEL) : null;
        if (!el || el.matches('input, select, textarea, option, iframe, td, th, tr, table')) return null;
        if (el.closest('[data-bs-toggle="tooltip"], .tw-m-tip, .tw-tip, .tw-cell-tip')) return null;
        if (el.matches('table .btn-sm') && !el.textContent.trim()) return null;
        if (el.matches('span, label') && !el.matches('.badge, .tw-badge, [data-tw-tip], [role="button"], .tw-tab-cnt') && !el.querySelector('i, svg, img')) return null;
        if (el.closest('td, th') && el.scrollWidth > el.clientWidth + 1) return null;
        return tipText(el).trim() ? el : null;
    }
    function hideTip() {
        clearTimeout(tipT);
        if (owner) {
            var s = owner.getAttribute('data-tw-m-title');
            if (s !== null && !owner.hasAttribute('title')) owner.setAttribute('title', s);
            owner.removeAttribute('data-tw-m-title');
            if (owner.__twTipAria) { owner.removeAttribute('aria-label'); owner.__twTipAria = false; }
            owner = null;
        }
        if (tip && tip.classList.contains('tw-m-on')) {
            tip.classList.remove('tw-m-on');
            clearTimeout(hideT);
            hideT = setTimeout(function () { if (!owner) tip.hidden = true; }, 180);
        }
    }
    function renderTip() {
        if (!owner || !owner.isConnected || !visible(owner)) { hideTip(); return; }
        if (owner.hasAttribute('title')) { owner.setAttribute('data-tw-m-title', owner.getAttribute('title')); owner.removeAttribute('title'); }
        if (!tip) {
            tip = doc.createElement('div');
            tip.className = 'tw-m-tip';
            tip.setAttribute('role', 'tooltip');
            tip.hidden = true;
            doc.body.appendChild(tip);
        }
        clearTimeout(hideT);
        tip.textContent = tipText(owner);
        tip.hidden = false;
        tip.classList.remove('tw-m-on', 'tw-m-below');
        var r = owner.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight, gap = 6;
        var top = r.top - h - gap;
        if (top < 4) { top = r.bottom + gap; tip.classList.add('tw-m-below'); }
        var left = Math.max(4, Math.min(r.left + r.width / 2 - w / 2, doc.documentElement.clientWidth - w - 4));
        tip.style.left = left + 'px';
        tip.style.top = top + 'px';
        void tip.offsetWidth;
        tip.classList.add('tw-m-on');
    }
    function startTip(el) {
        hideTip();
        owner = el;
        if (el.hasAttribute('title')) { el.setAttribute('data-tw-m-title', el.getAttribute('title')); el.removeAttribute('title'); }
        if (!el.hasAttribute('aria-label') && !el.textContent.trim()) { el.setAttribute('aria-label', tipText(el)); el.__twTipAria = true; }
        tipT = setTimeout(renderTip, 250);
    }
    doc.addEventListener('pointerover', function (e) {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        var el = tipTarget(e.target);
        if (el === owner) return;
        if (el) startTip(el); else if (owner) hideTip();
    });
    doc.addEventListener('pointerout', function (e) {
        if (owner && !(e.relatedTarget && owner.contains(e.relatedTarget))) hideTip();
    });
    doc.addEventListener('focusin', function (e) {
        var el = tipTarget(e.target);
        if (!el || el !== e.target) return;
        try { if (!el.matches(':focus-visible')) return; } catch (err) { return; }
        startTip(el);
    });
    doc.addEventListener('focusout', function (e) { if (owner && e.target === owner) hideTip(); });
    doc.addEventListener('pointerdown', hideTip, true);
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && owner) hideTip(); }, true);
    global.addEventListener('scroll', function () { if (owner) hideTip(); }, true);
    global.addEventListener('blur', function () { if (owner) hideTip(); });

    /* ── 감시 하나: 16 is-invalid 새로 붙음 · 2 보기 전환 active 변화 · 29 .tw-tab-cnt 글자 변화 ──
     *   class 속성 변화와 자식 교체만 보고, 대상 확인은 target 의 클래스로만(표 수천 행을 그려도 기록마다 상수 비용) */
    function watch() {
        if (!global.MutationObserver || !doc.body) return;
        new MutationObserver(function (ms) {
            for (var i = 0; i < ms.length; i++) {
                var m = ms[i], t = m.target;
                if (!t.classList) continue;
                if (m.type === 'attributes') {
                    if (t.classList.contains('is-invalid') && !hasCls(m.oldValue, 'is-invalid')) autoShake(t);
                    else if (t.classList.contains('tw-field-invalid') && !hasCls(m.oldValue, 'tw-field-invalid')) doShake(t);
                    else if (t.classList.contains('active') && !hasCls(m.oldValue, 'active') && t.classList.contains('btn') &&
                        t.parentElement && t.parentElement.classList.contains('tw-view-toggle')) slide(t.parentElement);
                } else if (t.classList.contains('tw-tab-cnt')) {
                    tabCnt(t, m);
                }
            }
        }).observe(doc.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
    }

    function start() { wrapState(); colScan(); initNav(); watch(); }
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();

    global.TwMotion = { flashRow: flashRow, count: count, shake: shake, paneIn: paneIn, collapse: collapse };
})(window);
