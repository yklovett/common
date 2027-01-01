/* 사내 서비스 공통 사용자 설정 v1 — 글꼴(기본·Fustat·Bitstream)·테마(Auto·Light·Dark)
 *
 * <link rel="stylesheet" href="https://yklovett.github.io/common/css/pref/v1.css">  (서비스·공통 CSS 맨 뒤)
 * <script src="https://yklovett.github.io/common/js/pref/v1.js"></script>          (head 에, nav/v1.js 뒤, defer 없이)
 *
 * ★ head 에서 바로 실행해 첫 그리기 전에 html 속성을 붙인다(다크 깜박임 방지)
 *     data-tw-font        = default | fustat | vera
 *     data-tw-os          = win                      (Windows 일 때만 — '기본' 글꼴을 맑은 고딕으로)
 *     data-tw-theme-mode  = auto | light | dark      (사용자가 고른 값)
 *     data-tw-theme       = light | dark             (지금 적용 중인 값 — auto 는 일출·일몰로 결정)
 *     data-bs-theme       = data-tw-theme 와 같게      (Bootstrap 부품도 같이 바뀜)
 * ★ 저장: .telcoware.com 쿠키(tw_pref) + localStorage(tw-pref). 쿠키가 기준 — 서브도메인이 달라도
 *   모든 서비스가 같은 값을 읽는다. 쿠키를 못 쓰는 곳(IP 접속·로컬 개발)은 localStorage 만으로 동작
 *   localStorage 사본은 TwStore(공통 값)로 admin 서버에도 보관 → 쿠키·캐시를 지워도 로그인하면 되살아남
 * ★ 이 파일 앞부분에 TwStore(사용자별 화면 설정 서버 보관)가 같이 들어 있다 — 모든 서비스가 head 에서 먼저 읽는 파일이라서
 * ★ Auto 는 서울(37.5665N, 126.9780E) 기준 일출·일몰을 브라우저에서 계산한다(외부 API·위치 권한 없음).
 *   일출 ~ 일몰 = Light, 나머지 = Dark. 경계 시각에 화면을 연 채로 있어도 저절로 바뀐다
 * ★ 다른 서비스 탭에서 바꾼 값은 이 탭으로 돌아올 때(visibilitychange·focus) 다시 읽어 맞춘다
 * ★ 바뀔 때 document 에 'tw:pref' 이벤트(detail = {font, mode, theme, zoom, pet}) — 차트처럼 색을 JS 로 그리는 화면용
 * ★ 고양이(2026-12-27): pet = off(기본)·털색 7가지, 쿠키 값 p= (켰을 때만). nav 빈 칸 고양이는 pet v1 이 그림. '기본값으로'는 고양이를 건드리지 않음
 * ★ 글자 크기(2026-12-20): html[data-tw-zoom] = 80·90·110·120 (100 이면 속성 없음), 쿠키 값 z= — 본문·창만 css zoom
 * ★ 설정 UI(2026-12-20, 3안): 로그인 화면이면 사용자 칩 메뉴(.tw-user-menu) 안에 테마·글꼴·글자 크기·기본값으로.
 *   칩이 없는 화면(로그인 전)은 설정을 보이지 않는다(누구인지 몰라 사람별 저장 불가, 12-20 사용자 결정). '사용 팁 보기'는 help v1 이 같은 메뉴에 넣는다
 */
/* 사용자별 화면 설정 서버 보관 — TwStore (2026-12-11)
 *
 *   TwStore.get(key)                  localStorage.getItem 과 같음(동기). 값이 없으면 null
 *   TwStore.set(key, value[, opts])   localStorage.setItem + 서버 사본 저장(1.5초 모아서 바뀐 키만)
 *   TwStore.remove(key[, opts])       localStorage.removeItem + 서버 사본 삭제
 *   opts.global = true                모든 서비스가 같이 쓰는 값(글꼴·테마). 기본은 이 서비스(호스트)에만 속한 값
 *
 * ★ 읽기는 언제나 localStorage 에서 바로 한다 → 화면 그리기가 서버를 기다리지 않는다
 * ★ 화면을 열 때마다(15초 안에 다시 열면 건너뜀) admin /api/pref 에서 이 서비스 값 + 공통 값을 받아 맞춘다(2026-12-27 변경).
 *   서버 값이 이긴다 — 다른 브라우저·PC 에서 나중에 바꾼 값이 이 브라우저의 예전 값을 덮음. 예외: 이 브라우저에서 바꿨는데
 *   아직 못 보낸 값, 이 화면이 열리면서 스스로 쓴 값(원래 비어 있던 키는 서버가 이김).
 *   바뀐 키가 있고 사용자가 아직 아무것도 안 만졌으면 화면을 한 번 새로 연다. 창으로 돌아올 때(1분 지남)도 확인하되 새로 열지 않고
 *   'tw:store-restored' 이벤트만 — TwStore.onRestore(키, fn, opts) 로 바로 반영할 수 있음(테마·글자 크기·고양이는 pref 가 반영)
 * ★ 원래 있던 localStorage 값은 서버에 그 키가 없을 때만 올린다(첫 적용 때 기존 값 이전, 다른 브라우저의 예전 값이 서버를 덮지 않게)
 * ★ 로그인 전·admin 장애·IP 접속(로컬 개발)이면 localStorage 만으로 동작. 못 보낸 변경은 다음 화면에서 다시 보낸다
 * ★ 기기에 따라 다른 값(행 높이 측정값)·보안 값(로그인 잠금)은 localStorage 를 그대로 쓸 것
 */
(function (global) {
    'use strict';
    if (global.TwStore) return;

    var HOST = location.hostname;
    var ON = /(^|\.)telcoware\.com$/.test(HOST) && location.protocol === 'https:';
    var API = 'https://admin.telcoware.com/api/pref';
    var Q_KEY = 'tw-store:q';        // 못 보낸 변경 { 서버키: 값 | null(삭제) }
    var IDX_KEY = 'tw-store:idx';    // 서버에 올린 적 있는 키 { 서버키: 1 }
    var SYNC_KEY = 'tw-store:synced';   // sessionStorage — 마지막으로 서버 값을 받은 시각(ms)
    var DELAY = 1500, AGAIN_MS = 15000, BACK_MS = 60000;
    var timer = null, touched = false, synced = false, syncing = false;
    var migrate = {};                // 서버 값을 받기 전에 get 한 예전 값 → 서버에 그 키가 없을 때만 올림
    var hooks = {};                  // onRestore — { 서버키: [fn] }
    var early = {};                  // 동기화 전·사용자 조작 전에 화면이 스스로 쓴 키 → 1 = 그 전에 이 브라우저에 값이 없었음(서버 값이 이김)

    function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
    function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { /* 무시 */ } }
    function obj(k) { try { var v = JSON.parse(lsGet(k) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
    function full(k, opts) { return (opts && opts.global ? '*' : HOST) + '|' + k; }

    function queue(fk, v) {
        if (!ON) return;
        var q = obj(Q_KEY);
        q[fk] = v;
        lsSet(Q_KEY, JSON.stringify(q));
        if (!timer) timer = setTimeout(flush, DELAY);
    }

    function flush() {
        timer = null;
        if (!ON || !synced) return;      // 서버 값을 받기 전에는 보내지 않는다(기본값이 서버 값을 덮지 않게)
        var q = obj(Q_KEY), keys = Object.keys(q);
        if (!keys.length) return;
        var body = { set: {}, del: [] };
        keys.slice(0, 100).forEach(function (fk) { if (q[fk] === null) body.del.push(fk); else body.set[fk] = q[fk]; });
        try {
            // text/plain = 단순 요청(사전 요청 없음) → 화면을 떠날 때 keepalive 로도 보내진다
            fetch(API, { method: 'POST', credentials: 'include', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(body) })
                .then(function (r) {
                    if (!r.ok) return;
                    var now = obj(Q_KEY), idx = obj(IDX_KEY);
                    keys.slice(0, 100).forEach(function (fk) {
                        if (now[fk] === q[fk]) delete now[fk];
                        if (q[fk] === null) delete idx[fk]; else idx[fk] = 1;
                    });
                    lsSet(Q_KEY, JSON.stringify(now));
                    lsSet(IDX_KEY, JSON.stringify(idx));
                    if (Object.keys(now).length && !timer) timer = setTimeout(flush, DELAY);
                }).catch(function () { /* 다음 화면에서 다시 */ });
        } catch (e) { /* 무시 */ }
    }

    function get(k, opts) {
        var v = lsGet(k);
        if (v !== null && ON) {
            var fk = full(k, opts), idx = obj(IDX_KEY);
            if (!idx[fk] && !(fk in obj(Q_KEY))) {               // 예전부터 있던 값 → 서버로 이전
                if (synced) queue(fk, v); else migrate[fk] = v;
            }
        }
        return v;
    }

    function mark(k, opts) {
        var fk = full(k, opts);
        if (!synced && !touched && !(fk in early)) early[fk] = lsGet(k) === null ? 1 : 0;
    }

    function set(k, v, opts) {
        v = String(v);
        mark(k, opts);
        var same = lsGet(k) === v;
        lsSet(k, v);
        if (!same || !obj(IDX_KEY)[full(k, opts)]) queue(full(k, opts), v);
    }

    function remove(k, opts) {
        mark(k, opts);
        lsDel(k);
        queue(full(k, opts), null);
    }

    function lastSync() { try { return +(sessionStorage.getItem(SYNC_KEY) || 0); } catch (e) { return 0; } }

    // first = 화면을 열 때(바뀐 키가 있고 사용자가 안 만졌으면 새로 연다), 아니면 창으로 돌아올 때(새로 열지 않음)
    function sync(first) {
        if (!ON || syncing) return;
        var last = lastSync();
        if (Date.now() - last < (first ? AGAIN_MS : BACK_MS)) {     // 방금 받았음(새로 연 직후 등)
            if (first && last) { synced = true; sendMigrate(null); flush(); }
            return;
        }
        syncing = true;
        var q0 = obj(Q_KEY);             // 물어본 때 못 보낸 변경 — 답이 오기 전에 다른 탭이 보내 목록에서 빠져도 답은 옛 값일 수 있음
        fetch(API + '?host=' + encodeURIComponent(HOST), { credentials: 'include' })
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (data) {
                syncing = false;
                if (!data || !data.items) return;      // 로그인 전 — 로그인 뒤 화면에서 다시
                try { sessionStorage.setItem(SYNC_KEY, String(Date.now())); } catch (e) { /* 무시 */ }
                synced = true;
                var q = obj(Q_KEY), idx = obj(IDX_KEY), changed = [];
                Object.keys(data.items).forEach(function (fk) {
                    var k = fk.slice(fk.indexOf('|') + 1), sv = data.items[fk], cur = lsGet(k);
                    idx[fk] = 1;
                    delete migrate[fk];
                    var wiped = first && early[fk] === 1;                    // 첫 동기화 때만 — 그 뒤의 변경은 사용자가 바꾼 값
                    if (!wiped) {
                        if (fk in q || fk in q0) return;                     // 이 브라우저(다른 탭 포함)에서 바꿨는데 아직 못 보낸 값이 우선
                        if (early[fk] === 0) return;                         // 이 화면이 열리면서 스스로 쓴 값(원래 값이 있던 키)
                    }
                    if (fk in q) delete q[fk];
                    if (cur !== sv && lsSet(k, sv)) changed.push(fk);
                });
                lsSet(Q_KEY, JSON.stringify(q));
                lsSet(IDX_KEY, JSON.stringify(idx));
                sendMigrate(data.items);
                flush();
                if (!changed.length) return;
                changed.forEach(function (fk) {
                    (hooks[fk] || []).forEach(function (fn) { try { fn(data.items[fk]); } catch (e) { /* 무시 */ } });
                });
                if (first && !touched && document.visibilityState !== 'hidden') location.reload();
                else document.dispatchEvent(new CustomEvent('tw:store-restored', { detail: { count: changed.length, keys: changed } }));
            }).catch(function () { syncing = false; /* admin 장애 — localStorage 만 */ });
    }

    // 서버 값을 받기 전에 get 한 예전 값: 서버에 그 키가 없으면 올린다(items 가 null 이면 서버를 모름 → 이미 올린 적 없는 것만)
    function sendMigrate(items) {
        Object.keys(migrate).forEach(function (fk) {
            if (!items || !(fk in items)) queue(fk, migrate[fk]);
        });
        migrate = {};
    }

    function onRestore(k, fn, opts) {
        var fk = full(k, opts);
        (hooks[fk] = hooks[fk] || []).push(fn);
    }

    document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'visible') { if (synced) sync(false); }
        else if (timer) { clearTimeout(timer); flush(); }      // 다른 탭·서비스로 갈 때 바로 보냄 — 그쪽이 서버의 옛 값을 받지 않게
    });

    ['pointerdown', 'keydown'].forEach(function (t) { addEventListener(t, function () { touched = true; }, { capture: true, passive: true }); });
    addEventListener('pagehide', function () { if (timer) { clearTimeout(timer); flush(); } });

    // setLocal: 이 브라우저에만 쓴다(서버로 보내지 않음) — 같은 브라우저의 다른 서비스가 이미 서버에 올린 값을 맞출 때(pref 쿠키)
    function setLocal(k, v) { lsSet(k, String(v)); }

    global.TwStore = { get: get, set: set, remove: remove, flush: flush, setLocal: setLocal, onRestore: onRestore };
    sync(true);
})(window);

(function (global) {
    'use strict';

    if (global.TwPref) {
        return;
    }

    var COOKIE = 'tw_pref';
    var LS_KEY = 'tw-pref';
    var G = { global: true };        // 모든 서비스 공통 값
    var FONTS = ['default', 'fustat', 'vera'];
    var MODES = ['auto', 'light', 'dark'];
    var ZOOMS = ['80', '90', '100', '110', '120'];   // 글자 크기(%) — 본문·창만(nav 그대로), css 의 data-tw-zoom
    var PETS = ['off', 'tuxedo', 'orange', 'calico', 'siamese-seal', 'black', 'silver', 'ragdoll'];   // nav 고양이(pet v1) 털색, off = 숨김
    var PET_KO = { off: '끔', tuxedo: '턱시도', orange: '치즈', calico: '삼색', 'siamese-seal': '샴', black: '검정', silver: '은색', ragdoll: '랙돌' };
    var DEFAULT = { font: 'default', mode: 'light', zoom: '100', pet: 'off' };
    var LAT = 37.5665, LNG = 126.9780;     // 서울
    var root = document.documentElement;
    var timer = null;

    // Windows 표시 — '기본' 글꼴일 때 pref v1.css 가 맑은 고딕으로 바꾼다(웹 글꼴은 Windows 의 ClearType 이 거의 안 먹어
    // 12~13px 글자가 흐리게 보임, 2026-12-09). 맥·리눅스는 그대로 Pretendard
    try {
        var plat = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || navigator.userAgent || '';
        if (/win/i.test(plat)) root.setAttribute('data-tw-os', 'win');
    } catch (e) { /* 무시 */ }
    var current = null;

    // ── 저장소 ─────────────────────────────────────────
    function sanitize(p) {
        p = p || {};
        return {
            font: FONTS.indexOf(p.font) >= 0 ? p.font : DEFAULT.font,
            mode: MODES.indexOf(p.mode) >= 0 ? p.mode : DEFAULT.mode,
            zoom: ZOOMS.indexOf(String(p.zoom)) >= 0 ? String(p.zoom) : DEFAULT.zoom,
            pet: PETS.indexOf(p.pet) >= 0 ? p.pet : DEFAULT.pet
        };
    }

    function parse(s) {
        // "f=fustat&m=auto"
        if (!s) {
            return null;
        }
        var out = {};
        s.split('&').forEach(function (kv) {
            var i = kv.indexOf('=');
            if (i < 0) {
                return;
            }
            var k = kv.slice(0, i), v = kv.slice(i + 1);
            if (k === 'f') {
                out.font = v;
            } else if (k === 'm') {
                out.mode = v;
            } else if (k === 'z') {
                out.zoom = v;
            } else if (k === 'p') {
                out.pet = v;
            }
        });
        return (out.font || out.mode) ? out : null;
    }

    // "f=fustat&m=auto&z=110&p=tuxedo" — 글자 크기는 100% 가 아닐 때만, 고양이는 켰을 때만 붙인다(기존 값과 같은 모양 유지)
    function serialize(p) {
        return 'f=' + p.font + '&m=' + p.mode + (p.zoom && p.zoom !== '100' ? '&z=' + p.zoom : '') +
            (p.pet && p.pet !== 'off' ? '&p=' + p.pet : '');
    }

    function cookieDomain() {
        var h = location.hostname;
        return (h === 'telcoware.com' || /\.telcoware\.com$/.test(h)) ? '; domain=.telcoware.com' : '';
    }

    function readCookie() {
        var m = document.cookie.match(new RegExp('(?:^|;\\s*)' + COOKIE + '=([^;]*)'));
        if (!m) {
            return null;
        }
        try {
            return parse(decodeURIComponent(m[1]));
        } catch (e) {
            return null;
        }
    }

    function readLocal() {
        try {
            return parse(TwStore.get(LS_KEY, G));
        } catch (e) {
            return null;
        }
    }

    function write(p) {
        var v = serialize(p);
        try {
            document.cookie = COOKIE + '=' + encodeURIComponent(v) + cookieDomain() +
                '; path=/; max-age=157680000; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
        } catch (e) { /* 쿠키 차단 — localStorage 만 */ }
        TwStore.set(LS_KEY, v, G);
    }

    // 쿠키가 기준. 쿠키가 없고 localStorage 만 있으면(쿠키 만료·삭제) 쿠키를 되살린다
    function read() {
        var c = readCookie();
        var l = readLocal();
        if (c) {
            c = sanitize(c);
            if (!l || serialize(sanitize(l)) !== serialize(c)) {
                // 쿠키 = 이 브라우저의 다른 서비스에서 바꾼 값(그때 이미 서버로 보냄) → 여기서는 이 서비스 localStorage 만 맞춘다.
                // 서버로 다시 보내면 다른 브라우저에서 나중에 바꾼 서버 값을 이 브라우저의 예전 쿠키가 덮는다(2026-12-27)
                TwStore.setLocal(LS_KEY, serialize(c));
            }
            return c;
        }
        if (l) {
            l = sanitize(l);
            write(l);
            return l;
        }
        return sanitize(DEFAULT);
    }

    // ── 일출·일몰 (SunCalc 와 같은 천문 근사식, 오차 1~2분) ─────
    var RAD = Math.PI / 180, DAY_MS = 86400000, J1970 = 2440588, J2000 = 2451545, J0 = 0.0009;
    var OBLIQ = RAD * 23.4397;

    function sunTimes(date) {
        var lw = RAD * -LNG, phi = RAD * LAT;
        var d = date.valueOf() / DAY_MS - 0.5 + J1970 - J2000;
        var n = Math.round(d - J0 - lw / (2 * Math.PI));
        var ds = J0 + lw / (2 * Math.PI) + n;
        var M = RAD * (357.5291 + 0.98560028 * ds);
        var C = RAD * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M));
        var L = M + C + RAD * 102.9372 + Math.PI;
        var dec = Math.asin(Math.sin(OBLIQ) * Math.sin(L));
        var jNoon = J2000 + ds + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
        var w = Math.acos((Math.sin(RAD * -0.833) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec)));
        var a = J0 + (w + lw) / (2 * Math.PI) + n;
        var jSet = J2000 + a + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
        var jRise = jNoon - (jSet - jNoon);
        function toDate(j) {
            return new Date((j + 0.5 - J1970) * DAY_MS);
        }
        return { rise: toDate(jRise), set: toDate(jSet) };
    }

    // 지금 기준 오늘의 일출·일몰과 다음 전환 시각
    function sunState(now) {
        now = now || new Date();
        var noon = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
        var t = sunTimes(noon);
        var day = now >= t.rise && now < t.set;
        var next;
        if (now < t.rise) {
            next = t.rise;
        } else if (now < t.set) {
            next = t.set;
        } else {
            next = sunTimes(new Date(noon.valueOf() + DAY_MS)).rise;
        }
        return { rise: t.rise, set: t.set, theme: day ? 'light' : 'dark', next: next };
    }

    // ── 적용 ───────────────────────────────────────────
    function resolve(mode) {
        return mode === 'auto' ? sunState().theme : mode;
    }

    function apply(p) {
        var theme = resolve(p.mode);
        var look = !current || current.font !== p.font || current.mode !== p.mode || current.theme !== theme ||
            current.zoom !== p.zoom;
        var changed = look || current.pet !== p.pet;
        var first = !current;
        current = { font: p.font, mode: p.mode, theme: theme, zoom: p.zoom, pet: p.pet };
        schedule();
        function paint() {
            if (p.font === 'default') {
                root.removeAttribute('data-tw-font');
            } else {
                root.setAttribute('data-tw-font', p.font);
            }
            root.setAttribute('data-tw-theme-mode', p.mode);
            root.setAttribute('data-tw-theme', theme);
            root.setAttribute('data-bs-theme', theme);
            if (p.zoom === '100') {
                root.removeAttribute('data-tw-zoom');
            } else {
                root.setAttribute('data-tw-zoom', p.zoom);
            }
            refreshUi();
            if (changed) {
                try {
                    document.dispatchEvent(new CustomEvent('tw:pref', { detail: { font: p.font, mode: p.mode, theme: theme, zoom: p.zoom, pet: p.pet } }));
                } catch (e) { /* 오래된 브라우저 — 이벤트 없이 */ }
            }
        }
        if (first || !look) {   // 고양이만 바꿀 때는 화면 전환 효과 없이
            paint();
            return;
        }
        // 바꿀 때(사용자·Auto·다른 탭): 요소별 transition 은 끄고(큰 표에서 수만 개가 돌아 버벅임)
        // View Transition 으로 새 화면을 이전 화면 위에 0.5초 동안 드러낸다(css ::view-transition-new(root))
        function release() {
            (window.requestIdleCallback || setTimeout)(function () { root.classList.remove('tw-pref-switching'); });
        }
        var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (document.startViewTransition && !reduce && !document.hidden) {
            document.startViewTransition(function () {
                root.classList.add('tw-pref-switching');
                paint();
            }).finished.then(release, release);
        } else {
            root.classList.add('tw-pref-switching');
            paint();
            requestAnimationFrame(function () { requestAnimationFrame(release); });
        }
    }

    // Auto 일 때 다음 일출·일몰에 다시 적용(잠자기 등으로 늦어져도 깨어날 때 visibilitychange 가 맞춘다)
    function schedule() {
        if (timer) {
            clearTimeout(timer);
            timer = null;
        }
        if (!current || current.mode !== 'auto') {
            return;
        }
        var wait = sunState().next.valueOf() - Date.now() + 1000;
        timer = setTimeout(function () { apply(read()); }, Math.min(Math.max(wait, 1000), 2147483000));
    }

    function set(p) {
        p = sanitize({
            font: p && p.font !== undefined ? p.font : current.font,
            mode: p && p.mode !== undefined ? p.mode : current.mode,
            zoom: p && p.zoom !== undefined ? p.zoom : current.zoom,
            pet: p && p.pet !== undefined ? p.pet : current.pet
        });
        write(p);
        apply(p);
    }

    // 다른 탭·다른 서비스에서 바꾼 값 맞추기
    function resync() {
        var p = read();
        if (!current || current.font !== p.font || current.mode !== p.mode || current.theme !== resolve(p.mode) ||
            current.zoom !== p.zoom || current.pet !== p.pet) {
            apply(p);
        }
    }

    // ── nav 버튼 ───────────────────────────────────────
    var ICON = {
        auto: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 15A7 7 0 1 0 8 1v14zm0 1A8 8 0 1 1 8 0a8 8 0 0 1 0 16z"/></svg>',
        light: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm0 1a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM8 0a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2A.5.5 0 0 1 8 0zm0 13a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2A.5.5 0 0 1 8 13zm8-5a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1 0-1h2a.5.5 0 0 1 .5.5zM3 8a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1 0-1h2A.5.5 0 0 1 3 8zm10.66-5.66a.5.5 0 0 1 0 .71l-1.42 1.41a.5.5 0 1 1-.7-.7l1.41-1.42a.5.5 0 0 1 .71 0zM4.46 11.54a.5.5 0 0 1 0 .71l-1.41 1.41a.5.5 0 0 1-.71-.7l1.41-1.42a.5.5 0 0 1 .71 0zm9.2 2.12a.5.5 0 0 1-.7 0l-1.42-1.41a.5.5 0 1 1 .71-.71l1.41 1.41a.5.5 0 0 1 0 .71zM4.46 4.46a.5.5 0 0 1-.71 0L2.34 3.05a.5.5 0 1 1 .7-.71l1.42 1.41a.5.5 0 0 1 0 .71z"/></svg>',
        dark: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 .278a.77.77 0 0 1 .08.858 7.2 7.2 0 0 0-.878 3.46c0 4.021 3.278 7.277 7.318 7.277q.792-.001 1.533-.16a.79.79 0 0 1 .81.316.73.73 0 0 1-.031.893A8.35 8.35 0 0 1 8.344 16C3.734 16 0 12.286 0 7.71 0 4.266 2.114 1.312 5.124.06A.75.75 0 0 1 6 .278z"/></svg>'
    };
    var FONT_SUB = { 'default': 'Pretendard', fustat: '영문·숫자 Fustat, 한글 Pretendard', vera: '영문·숫자 Bitstream, 한글 Pretendard' };

    function hhmm(d) {
        return (d.getHours() < 10 ? '0' : '') + d.getHours() + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes();
    }

    function modeSub(m) {
        if (m === 'auto') {
            var s = sunState();
            return '일출 ' + hhmm(s.rise) + ' · 일몰 ' + hhmm(s.set) + ' (서울)';
        }
        return m === 'light' ? '밝은 화면' : '어두운 화면';
    }

    function el(tag, cls, html) {
        var e = document.createElement(tag);
        if (cls) {
            e.className = cls;
        }
        if (html !== undefined) {
            e.innerHTML = html;
        }
        return e;
    }

    // ── 사용자 칩 메뉴 안 설정 칸(2026-12-20 사용자 결정 3안) ──────────────
    //   로그인 상태(access_token)면 nav v1 이 그리는 사용자 칩 메뉴(.tw-user-menu) 머리글 아래에 테마·글꼴·글자 크기·기본값으로.
    //   '사용 팁 보기'는 help v1 이 같은 메뉴 구분선 뒤에 넣는다. 칩이 없는 화면(로그인 전)은 설정을 보이지 않는다
    var FONT_SHORT = { 'default': '기본', fustat: 'Fustat', vera: 'Bitstream' };
    var MODE_KO = { auto: '자동', light: '밝게', dark: '어둡게' };

    function seg(kind, label, opts) {
        var row = el('div', 'tw-pref-row');
        row.appendChild(el('span', 'tw-pref-row-label', label));
        var g = el('div', 'tw-pref-seg tw-pref-seg-' + kind);
        g.setAttribute('role', 'radiogroup');
        g.setAttribute('aria-label', label);
        opts.forEach(function (o) {
            var b = el('button', 'tw-pref-opt', o.html);
            b.type = 'button';
            b.setAttribute('role', 'radio');
            b.setAttribute('data-tw-pref', kind);
            b.setAttribute('data-value', o.value);
            if (o.title) {
                b.setAttribute('title', o.title);
                b.setAttribute('aria-label', o.title);
            }
            g.appendChild(b);
        });
        row.appendChild(g);
        return row;
    }

    // 선택 칩이 누른 칸으로 미끄러짐 — 움직이는 동안만 칩을 보이고, 멈추면 선택 버튼 자체의 바탕이 보인다
    function slideChip(g, from, to) {
        if (!from || from === to || !to.classList.contains('active')) {
            return;
        }
        if (global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }
        var c = g.querySelector(':scope > .tw-pref-chip');
        if (!c) {
            c = el('span', 'tw-pref-chip');
            c.setAttribute('aria-hidden', 'true');
            g.appendChild(c);
        }
        c.style.transition = 'none';
        c.style.width = from.offsetWidth + 'px';
        c.style.transform = 'translateX(' + from.offsetLeft + 'px)';
        void c.offsetWidth;
        c.style.transition = '';
        g.classList.add('tw-pref-moving');
        c.style.width = to.offsetWidth + 'px';
        c.style.transform = 'translateX(' + to.offsetLeft + 'px)';
        clearTimeout(g.__twChipT);
        g.__twChipT = setTimeout(function () {
            g.classList.remove('tw-pref-moving');
        }, 260);
    }

    function buildPanel() {
        var menu = document.querySelector('nav.navbar .tw-user-menu');
        if (!menu) {
            return false;
        }
        if (menu.querySelector('.tw-pref-panel')) {
            return true;
        }
        var li = el('li', 'tw-pref-panel');
        li.appendChild(seg('mode', '테마', MODES.map(function (m) {
            return { value: m, html: ICON[m], title: MODE_KO[m] };
        })));
        li.appendChild(seg('font', '글꼴', FONTS.map(function (f) {
            return { value: f, html: '<span class="tw-pref-fpv tw-pref-fpv-' + f + '"></span>', title: FONT_SHORT[f] + ' — ' + FONT_SUB[f] };
        })));
        li.appendChild(seg('zoom', '글자 크기', ZOOMS.map(function (z) {
            return { value: z, html: z, title: '글자 크기 ' + z + '%' };
        })));
        var petRow = seg('pet', '고양이', PETS.map(function (v) {   // nav 빈 칸 고양이(pet v1), 기본 끔
            return { value: v, html: v === 'off' ? '끔' : '<span class="tw-pref-pet tw-pref-pet-' + v + '"></span>', title: v === 'off' ? '고양이 끔' : '고양이 — ' + PET_KO[v] };
        }));
        petRow.classList.add('tw-pref-row-pet');
        li.appendChild(petRow);
        var foot = el('div', 'tw-pref-foot', '<span class="tw-pref-saved">모든 TW 서비스에 적용</span>');
        var reset = el('button', 'tw-pref-reset', '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3a5 5 0 1 1-4.546 2.914.5.5 0 0 0-.908-.417A6 6 0 1 0 8 2v1z"/><path d="M8 4.466V.534a.25.25 0 0 0-.41-.192L5.23 2.308a.25.25 0 0 0 0 .384l2.36 1.966A.25.25 0 0 0 8 4.466z"/></svg>기본값으로');
        reset.type = 'button';
        reset.title = '밝은 테마, 기본 글꼴, 글자 크기 100%로 바꿈';
        foot.appendChild(reset);
        li.appendChild(foot);
        li.querySelectorAll('.tw-pref-fpv').forEach(function (s) {
            s.textContent = FONT_SHORT[s.className.split('tw-pref-fpv-')[1]];
        });
        // 메뉴 안 클릭은 Bootstrap 이 메뉴를 닫지 않게 여기서 멈춘다(여러 칸을 이어서 고를 수 있게)
        li.addEventListener('click', function (e) {
            e.stopPropagation();
            var b = e.target.closest('.tw-pref-opt');
            if (b) {
                var k = b.getAttribute('data-tw-pref'), v = b.getAttribute('data-value');
                var g = b.parentElement, from = g.querySelector('.tw-pref-opt.active');
                set(k === 'font' ? { font: v } : k === 'mode' ? { mode: v } : k === 'pet' ? { pet: v } : { zoom: v });
                slideChip(g, from, b);
            } else if (e.target.closest('.tw-pref-reset')) {
                set({ font: DEFAULT.font, mode: DEFAULT.mode, zoom: DEFAULT.zoom });
            }
        });
        var head = menu.querySelector('.dropdown-header');
        var headLi = head ? head.closest('li') : null;
        menu.insertBefore(li, headLi ? headLi.nextSibling : menu.firstChild);
        // 메뉴를 열 때 자동(Auto)의 오늘 일출·일몰 시각을 다시 적는다
        var box = menu.closest('.tw-user');
        if (box) {
            box.addEventListener('show.bs.dropdown', refreshUi);
        }
        refreshUi();
        return true;
    }

    function hasLogin() {
        // 사용 팁 시연 화면(help/stage.html)은 github.io 라 로그인 쿠키가 없지만, 칩 메뉴를 실제 로그인 화면처럼 그린다
        if (global.TW_HELP_STAGE) {
            return true;
        }
        // access_token 은 HttpOnly 라 스크립트가 못 읽는다 → nav 모양으로 판단.
        // 로그인 링크만 있는 화면(로그인 전)은 칩이 안 생기므로 설정 없음, 그 밖은 nav v1 이 칩을 그릴 때까지 기다린다
        var nav = document.querySelector('nav.navbar');
        if (!nav || nav.querySelector('.tw-user')) {
            return !!nav;
        }
        var login = false, logout = false;
        nav.querySelectorAll('a[href]').forEach(function (a) {
            var h = a.getAttribute('href');
            if (/\/logout(\?|#|$)/.test(h)) {
                logout = true;
            } else if (/\/login(\?|#|$)/.test(h)) {
                login = true;
            }
        });
        return logout || !login;
    }

    function buildUi() {
        var nav = document.querySelector('nav.navbar');
        // 로그인 전(사용자 칩 없음)에는 설정을 보이지 않는다 — 누구인지 몰라 사람별로 저장할 수 없다(2026-12-20 사용자 결정)
        if (!nav || !hasLogin() || buildPanel()) {
            return;
        }
        // 칩은 nav v1 이 /api/me 응답 뒤 그린다 → 생기면 끼운다. 5초 안에 안 생기면 그만 기다린다
        var mo = global.MutationObserver ? new MutationObserver(function () {
            if (buildPanel()) {
                mo.disconnect();
            }
        }) : null;
        if (mo) {
            mo.observe(nav, { childList: true, subtree: true });
            setTimeout(function () { mo.disconnect(); }, 5000);
        }
    }

    function refreshUi() {
        var nav = document.querySelector('nav.navbar');
        if (!nav || !current) {
            return;
        }
        nav.querySelectorAll('.tw-pref-panel .tw-pref-opt').forEach(function (b) {
            var k = b.getAttribute('data-tw-pref'), v = b.getAttribute('data-value');
            var on = current[k] === v;
            b.classList.toggle('active', on);
            b.setAttribute('aria-checked', on ? 'true' : 'false');
            if (k === 'mode' && v === 'auto') {
                b.setAttribute('title', '자동 — ' + modeSub('auto'));
            }
        });
        nav.querySelectorAll('.tw-pref-panel .tw-pref-reset').forEach(function (b) {
            b.disabled = current.font === DEFAULT.font && current.mode === DEFAULT.mode && current.zoom === DEFAULT.zoom;
        });
    }

    // ── 표 아이콘 버튼 즉시 말풍선 ──────────────────────
    // 표 안의 글자 없는 작은 버튼(.btn-sm, title 있음)에 마우스를 올리면 title 을 바로 띄운다.
    // 브라우저 기본 title 은 0.5~1초 늦게 떠서, 올라가 있는 동안만 title 을 떼어 두고 직접 그린다.
    // body 에 position:fixed 로 붙여 표 스크롤·모달 안에서도 잘리지 않는다. 터치는 대상 아님(마우스만)
    var tipEl = null;
    var tipOwner = null;
    var TIP_SEL = 'table .btn-sm[title], table .btn-sm[data-tw-tip]';

    function tipTarget(node) {
        var el = node && node.closest ? node.closest(TIP_SEL) : null;
        if (!el || el.textContent.trim() !== '') {
            return null;
        }
        return el;
    }

    function hideTip() {
        if (tipOwner) {
            if (!tipOwner.hasAttribute('title') && tipOwner.hasAttribute('data-tw-tip')) {
                tipOwner.setAttribute('title', tipOwner.getAttribute('data-tw-tip'));
            }
            tipOwner.removeAttribute('data-tw-tip');
            tipOwner = null;
        }
        if (tipEl) {
            tipEl.classList.remove('tw-tip-on');
        }
    }

    function showTip(el) {
        var text = el.getAttribute('title') || el.getAttribute('data-tw-tip');
        if (!text) {
            return;
        }
        hideTip();
        el.setAttribute('data-tw-tip', text);
        el.removeAttribute('title');
        tipOwner = el;
        if (!tipEl) {
            tipEl = document.createElement('div');
            tipEl.className = 'tw-tip';
            tipEl.setAttribute('aria-hidden', 'true');
            document.body.appendChild(tipEl);
        }
        tipEl.textContent = text;
        tipEl.classList.remove('tw-tip-below');
        tipEl.classList.add('tw-tip-on');
        var r = el.getBoundingClientRect();
        var w = tipEl.offsetWidth;
        var h = tipEl.offsetHeight;
        var gap = 6;
        var top = r.top - h - gap;
        if (top < 4) {
            top = r.bottom + gap;
            tipEl.classList.add('tw-tip-below');
        }
        var left = r.left + r.width / 2 - w / 2;
        left = Math.max(4, Math.min(left, document.documentElement.clientWidth - w - 4));
        tipEl.style.left = left + 'px';
        tipEl.style.top = top + 'px';
        tipEl.style.setProperty('--tw-tip-x', (r.left + r.width / 2 - left) + 'px');
    }

    document.addEventListener('pointerover', function (e) {
        if (e.pointerType && e.pointerType !== 'mouse') {
            return;
        }
        var el = tipTarget(e.target);
        if (el === tipOwner) {
            return;
        }
        if (el) {
            showTip(el);
        } else if (tipOwner) {
            hideTip();
        }
    });
    document.addEventListener('pointerout', function (e) {
        if (tipOwner && (!e.relatedTarget || !tipOwner.contains(e.relatedTarget))) {
            hideTip();
        }
    });
    document.addEventListener('pointerdown', hideTip, true);
    document.addEventListener('scroll', hideTip, true);
    global.addEventListener('blur', hideTip);

    // ── 시작 ───────────────────────────────────────────
    apply(read());

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', buildUi);
    } else {
        buildUi();
    }
    document.addEventListener('visibilitychange', function () {
        if (!document.hidden) {
            resync();
        }
    });
    global.addEventListener('focus', resync);
    // 다른 브라우저·PC 에서 바꾼 값이 서버에서 왔을 때: 쿠키도 맞추고(이 브라우저의 다른 서비스도 같은 값) 바로 반영
    TwStore.onRestore(LS_KEY, function (v) {
        var p = parse(v);
        if (!p) return;
        p = sanitize(p);
        try {
            document.cookie = COOKIE + '=' + encodeURIComponent(serialize(p)) + cookieDomain() +
                '; path=/; max-age=157680000; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
        } catch (e) { /* 쿠키 차단 */ }
        apply(p);
    }, G);
    global.addEventListener('storage', function (e) {
        if (e.key === LS_KEY) {
            resync();
        }
    });

    global.TwPref = {
        get: function () { return { font: current.font, mode: current.mode, theme: current.theme, zoom: current.zoom, pet: current.pet }; },
        reset: function () { set({ font: DEFAULT.font, mode: DEFAULT.mode, zoom: DEFAULT.zoom }); },
        set: set,
        sunTimes: function (date) { return sunTimes(date || new Date()); }
    };
})(window);
