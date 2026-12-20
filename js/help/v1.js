/* 사내 서비스 공통 사용 팁 v1 — nav 오른쪽 ? 버튼 + 공통 기능 안내(실제 화면 시연)
 *
 * 로더(js/loader/v1.js)의 pref 부분이 css/help/v1.css·js/help/v1.js 를 넣는다 → 서비스 수정 없음
 *
 * ★ 버튼: 글꼴(Aa) 버튼 왼쪽. 아직 안 연 항목이 있으면 퀘스트 마커(!)·금빛 맥박·말풍선, 한 번 열면 평범한 ?
 *   '다시 보지 않음'으로 닫으면 ? 숨김 → 사용자 칩 메뉴의 '사용 팁 보기'로 언제든 열고 '? 버튼 다시 켜기'로 되살림
 * ★ 안내 화면: help/index.html 을 iframe 모달로 띄운다(Pages). postMessage 로 주고받음
 *     부모 → {type:'tw-help:init', seen:[id], off:0|1, dept:[부서]|null}
 *     자식 → {type:'tw-help:ready'} / {type:'tw-help:seen', id} / {type:'tw-help:close', off:bool}
 * ★ 사용자별 기록: 쿠키 tw_help(.telcoware.com — 모든 서비스 공유, pref 와 같은 방식) + TwStore 공통 값 'tw-help'(admin 서버 사본)
 *     {k:[안내를 열 때 있던 항목], s:[끝까지 본 항목], o:다시 보지 않음}
 *     마커 = IDS 중 k 에 없는 항목이 있을 때(처음 방문 또는 항목이 새로 늘었을 때)
 * ★ 부서 필터 시연의 실시간 조직도: 이 화면(사내 도메인, SSO 쿠키가 실림)이 areport 조직도를 받아 iframe 에 넘긴다
 *     Pages(iframe)에서는 SameSite=Lax 쿠키가 실리지 않아 직접 못 받음. 못 받으면 시연이 예시 조직도를 씀
 * ★ 항목을 늘리거나 id 를 바꾸면 help/demos.js 와 아래 IDS 를 같이 고친다
 */
(function (global) {
    'use strict';
    if (global.TwHelp || global.TW_HELP_OFF) return;
    // 사용 팁 안의 시연 화면(help/stage.html)은 window.TW_HELP_STAGE — ? 와 퀘스트 마커(!)는 그대로, 말풍선만 안 띄우고 눌러도 열지 않음
    var STAGE = !!global.TW_HELP_STAGE;

    // 안내 화면 주소 — 시험할 때만 window.TW_HELP_BASE 로 바꿔 끼운다
    var BASE = global.TW_HELP_BASE || 'https://yklovett.github.io/common/help/';
    var ORIGIN = new URL(BASE, location.href).origin;
    var IDS = ['cols', 'sort', 'ellip', 'copy', 'rowrefresh', 'pager', 'pos', 'excel', 'remark',
        'filter', 'date', 'dd', 'dept', 'enter', 'collect', 'link', 'pref'];
    var COOKIE = 'tw_help', LS = 'tw-help', G = { global: true };
    var DEPT_API = 'https://areport.telcoware.com/api/department-hierarchy';
    var VER = (function () {
        var s = document.currentScript && document.currentScript.src;
        var m = s && s.match(/[?&]v=([^&]+)/);
        return m ? m[1] : '1';
    })();

    function cookieDomain() {
        var h = location.hostname;
        return (h === 'telcoware.com' || /\.telcoware\.com$/.test(h)) ? '; domain=.telcoware.com' : '';
    }
    function parse(v) {
        try {
            var o = JSON.parse(v);
            return { k: Array.isArray(o.k) ? o.k : [], s: Array.isArray(o.s) ? o.s : [], o: o.o ? 1 : 0 };
        } catch (e) { return null; }
    }
    function readCookie() {
        var m = document.cookie.match(new RegExp('(?:^|;\\s*)' + COOKIE + '=([^;]*)'));
        if (!m) return null;
        try { return parse(decodeURIComponent(m[1])); } catch (e) { return null; }
    }
    function readLocal() {
        try { return parse(global.TwStore ? global.TwStore.get(LS, G) : localStorage.getItem(LS)); } catch (e) { return null; }
    }
    // 쿠키가 기준(서브도메인이 달라도 같은 값). 쿠키가 없으면 localStorage·서버 사본
    function read() { return readCookie() || readLocal() || { k: [], s: [], o: 0 }; }
    function write(st) {
        var v = JSON.stringify({ k: st.k, s: st.s, o: st.o });
        try {
            document.cookie = COOKIE + '=' + encodeURIComponent(v) + cookieDomain() +
                '; path=/; max-age=157680000; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
        } catch (e) { /* 쿠키 차단 — localStorage 만 */ }
        try { if (global.TwStore) global.TwStore.set(LS, v, G); else localStorage.setItem(LS, v); } catch (e) { /* 무시 */ }
    }
    function state(st) {
        if (st.o) return 'off';
        return IDS.some(function (id) { return st.k.indexOf(id) < 0; }) ? 'new' : 'seen';
    }

    var box = null, btn = null;
    function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

    function apply() {
        var st = read(), s = STAGE ? 'new' : state(st);
        if (box) {
            box.setAttribute('data-state', s);
            box.classList.remove('callout-on');
            if (s === 'new' && !STAGE && !sessionStorage.getItem('tw-help-callout-x')) {
                setTimeout(function () { if (box.getAttribute('data-state') === 'new') box.classList.add('callout-on'); }, 700);
            }
        }
        var on = document.querySelector('.tw-user-menu .tw-help-on');
        if (on) on.hidden = s !== 'off';
    }

    function build() {
        var nav = document.querySelector('nav.navbar');
        if (!nav || nav.querySelector('.tw-help')) return;
        // 끼울 자리: 글꼴(Aa) 버튼 앞 → 없으면 사용자 칩·로그아웃 앞
        var before = nav.querySelector('.tw-pref') || nav.querySelector('.tw-user');
        if (!before) {
            var links = nav.querySelectorAll('a[href]');
            for (var i = links.length - 1; i >= 0; i--) {
                if (/\/(logout|login)(\?|#|$)/.test(links[i].getAttribute('href'))) { before = links[i].closest('li') || links[i]; break; }
            }
        }
        if (!before || !before.parentNode) return;
        var tag = /^(UL|OL)$/.test(before.parentNode.tagName) ? 'li' : 'div';
        box = el(tag, 'tw-help');
        btn = el('button', 'tw-help-btn', '<i class="bi bi-question-lg"></i><span class="tw-quest" aria-hidden="true">!</span>');
        btn.type = 'button';
        btn.title = '사용 팁 — 모든 사내 서비스 공통 기능';
        btn.setAttribute('aria-label', '사용 팁');
        var callout = el('div', 'tw-help-callout',
            '<button type="button" class="tw-help-x" aria-label="닫기"><i class="bi bi-x"></i></button>' +
            '<b>사내 서비스 공통 기능</b>을 짧은 영상으로 보여 드립니다.');
        callout.setAttribute('role', 'status');
        box.appendChild(btn);
        box.appendChild(callout);
        before.parentNode.insertBefore(box, before);
        if (!STAGE) btn.addEventListener('click', open);
        callout.addEventListener('click', function (e) {
            if (e.target.closest('.tw-help-x')) {
                e.stopPropagation();
                box.classList.remove('callout-on');
                try { sessionStorage.setItem('tw-help-callout-x', '1'); } catch (x) { /* 무시 */ }
                return;
            }
            open();
        });
        apply();
    }

    // 사용자 칩 메뉴(nav v1 이 /api/me 응답 뒤 그림)에 '사용 팁 보기'·'? 버튼 다시 켜기'
    function addMenu() {
        var menu = document.querySelector('.tw-user-menu');
        if (!menu || menu.querySelector('.tw-help-menu')) return;
        var hr = menu.querySelector('hr.dropdown-divider');
        var anchor = hr ? hr.closest('li') : null;
        var li1 = el('li', 'tw-help-menu', '<a class="dropdown-item" href="#"><i class="bi bi-question-circle me-2"></i>사용 팁 보기</a>');
        var li2 = el('li', 'tw-help-menu tw-help-on', '<a class="dropdown-item" href="#"><i class="bi bi-eye me-2"></i>? 버튼 다시 켜기</a>');
        li1.querySelector('a').addEventListener('click', function (e) { e.preventDefault(); open(); });
        li2.querySelector('a').addEventListener('click', function (e) {
            e.preventDefault();
            var st = read(); st.o = 0; write(st); apply();
        });
        if (anchor) { menu.insertBefore(li1, anchor.nextSibling); menu.insertBefore(li2, li1.nextSibling); }
        else { menu.appendChild(li1); menu.appendChild(li2); }
        apply();
    }

    function loadDept() {
        var t = new Promise(function (r) { setTimeout(function () { r(null); }, 2500); });
        var f = global.fetch(DEPT_API, { credentials: 'include' })
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (d) { return Array.isArray(d) ? d : (d && (d.departments || d.hierarchy)) || null; })
            .catch(function () { return null; });
        return Promise.race([f, t]);
    }

    var overlay = null, frame = null, dept = null, lastFocus = null;
    function open() {
        if (overlay) return;
        var st = read();
        st.k = IDS.slice();   // 열었으면 지금 항목은 '안내함' — 마커 끔
        write(st); apply();
        lastFocus = document.activeElement;
        overlay = el('div', 'tw-help-overlay');
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-label', '사용 팁');
        frame = el('iframe', 'tw-help-frame');
        frame.title = '사용 팁';
        frame.setAttribute('allow', 'clipboard-read; clipboard-write');
        frame.src = BASE + 'index.html?v=' + encodeURIComponent(VER);
        overlay.appendChild(frame);
        overlay.addEventListener('click', function (e) { if (e.target === overlay) close(read().o); });
        document.body.appendChild(overlay);
        document.documentElement.classList.add('tw-help-open');
        dept = loadDept();
    }
    function close(off) {
        if (!overlay) return;
        var st = read(); st.o = off ? 1 : 0; write(st);
        overlay.remove(); overlay = null; frame = null;
        document.documentElement.classList.remove('tw-help-open');
        apply();
        if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) { /* 무시 */ }
    }

    global.addEventListener('message', function (e) {
        if (!frame || e.origin !== ORIGIN || e.source !== frame.contentWindow) return;
        var d = e.data || {};
        if (d.type === 'tw-help:ready') {
            var st = read(), win = frame.contentWindow;
            Promise.resolve(dept).then(function (list) {
                if (win) win.postMessage({ type: 'tw-help:init', seen: st.s, off: st.o, dept: list }, ORIGIN);
            });
        } else if (d.type === 'tw-help:seen' && typeof d.id === 'string') {
            var s2 = read();
            if (s2.s.indexOf(d.id) < 0) { s2.s.push(d.id); write(s2); }
        } else if (d.type === 'tw-help:close') {
            close(!!d.off);
        }
    });
    document.addEventListener('keydown', function (e) { if (overlay && e.key === 'Escape') close(read().o); });

    function init() {
        build();
        addMenu();
        var nav = document.querySelector('nav.navbar');
        if (nav && global.MutationObserver) {
            new MutationObserver(function () { if (!nav.querySelector('.tw-help')) build(); addMenu(); })
                .observe(nav, { childList: true, subtree: true });
        }
    }
    // pref v1 이 DOMContentLoaded 에 글꼴·테마 버튼을 만든 뒤에 끼운다(같은 이벤트, 나중에 등록)
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();

    global.TwHelp = { open: open, ids: IDS };
})(window);
