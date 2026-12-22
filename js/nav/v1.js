/* 사내 서비스 공통 nav v1 — 오른쪽 '로그아웃' 링크를 사용자 칩(이름 + 드롭다운 로그아웃)으로 바꾼다
 *
 * <script src="https://yklovett.github.io/common/js/nav/v1.js"></script>   (head 에, defer 없이 — 첫 그리기 전에 등장 애니메이션 클래스를 붙인다. 칩은 DOMContentLoaded 에 만든다)
 * ★ 이름은 admin /api/me (SSO 쿠키) 에서 받는다. 실패하거나 Bootstrap 드롭다운이 없으면 로그아웃 링크를 그대로 둔다
 * ★ 같은 탭에서 화면을 옮길 때 깜박이지 않도록 sessionStorage 에 둔 값을 먼저 그린다 (쿠키의 userid 가 같을 때만)
 */
(function () {
    'use strict';

    // 등장 애니메이션(css/nav/v1.css 의 html.tw-nav-intro) — 탭에서 이 서비스의 첫 화면에만.
    // 메뉴 이동(같은 서비스 안)에서는 다시 재생하지 않는다. sessionStorage 는 서비스(도메인)별·탭별
    // ★ 화면이 실제로 처음 그려진 뒤에 시작한다 — 캐시가 없는 첫 접속(시크릿 창 등)은 CDN 파일을 받느라
    //   첫 그리기가 늦어 애니메이션이 화면에 보이기 전에 끝나 버린다(실측: 시작 527ms·첫 그리기 1216ms).
    //   그때까지는 시작 위치(위로 숨김)로 둔다. 3초 안에 신호가 없으면 그냥 시작(숨은 채 남지 않게)
    try {
        // 사용 팁 시연 화면(help/stage.html)은 시연마다 저장소를 비우고 다시 열어 매번 처음처럼 재생됨 → 애니메이션 없이(2026-12-20)
        if (!window.TW_HELP_STAGE && !sessionStorage.getItem('tw-nav-intro') &&
            !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
            sessionStorage.setItem('tw-nav-intro', '1');
            var root = document.documentElement;
            var started = false;
            var go = function () {
                if (started) {
                    return;
                }
                started = true;
                root.classList.remove('tw-nav-wait');
                root.classList.add('tw-nav-intro');
            };
            root.classList.add('tw-nav-wait');
            try {
                var po = new PerformanceObserver(function (list) {
                    if (list.getEntries().length) {
                        po.disconnect();
                        requestAnimationFrame(go);
                    }
                });
                po.observe({ type: 'paint', buffered: true });
            } catch (e) {
                requestAnimationFrame(go);
            }
            setTimeout(go, 3000);
        }
    } catch (e) { /* 저장소 차단 — 애니메이션 없이 */ }

    var API = 'https://admin.telcoware.com/api/me';
    var CACHE_KEY = 'tw-nav-me';

    function findLogout() {
        var links = document.querySelectorAll('nav.navbar a[href]');
        for (var i = 0; i < links.length; i++) {
            if (/\/logout(\?|#|$)/.test(links[i].getAttribute('href'))) {
                return links[i];
            }
        }
        return null;
    }

    function tokenUserid() {
        var m = document.cookie.match(/(?:^|;\s*)access_token=([^;]+)/);
        if (!m) {
            return null;
        }
        try {
            var p = m[1].split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
            return JSON.parse(atob(p)).userid || null;
        } catch (e) {
            return null;
        }
    }

    function el(tag, cls, text) {
        var e = document.createElement(tag);
        if (cls) {
            e.className = cls;
        }
        if (text) {
            e.textContent = text;
        }
        return e;
    }

    function render(link, me) {
        var name = me.username || me.userid;
        var box = document.querySelector('nav.navbar .tw-user');
        if (box) {   // 캐시로 먼저 그렸으면 이름만 갱신
            box.querySelector('.tw-user-avatar').textContent = name.charAt(0);
            box.querySelector('.tw-user-name').textContent = name;
            box.querySelector('.tw-user-title').textContent = me.title ? ' ' + me.title : '';
            box.querySelector('.tw-user-id').textContent = me.userid;
            return;
        }
        box = el('div', 'dropdown tw-user');
        var chip = el('a', 'tw-user-chip dropdown-toggle');
        chip.href = '#';
        chip.setAttribute('role', 'button');
        chip.setAttribute('data-bs-toggle', 'dropdown');
        chip.setAttribute('aria-expanded', 'false');
        chip.appendChild(el('span', 'tw-user-avatar', name.charAt(0)));
        chip.appendChild(el('span', 'tw-user-name', name));

        var menu = el('ul', 'dropdown-menu dropdown-menu-end tw-user-menu');
        var head = el('div', 'dropdown-header');
        head.appendChild(el('b', 'tw-user-name', name));
        head.appendChild(el('span', 'tw-user-title', me.title ? ' ' + me.title : ''));
        head.appendChild(document.createElement('br'));
        head.appendChild(el('span', 'tw-user-id', me.userid));
        var li = el('li');
        li.appendChild(head);
        menu.appendChild(li);
        li = el('li');
        li.appendChild(el('hr', 'dropdown-divider'));
        menu.appendChild(li);
        var out = el('a', 'dropdown-item', '로그아웃');
        out.href = link.getAttribute('href');
        li = el('li');
        li.appendChild(out);
        menu.appendChild(li);

        box.appendChild(chip);
        box.appendChild(menu);
        link.replaceWith(box);
    }

    // 자체 로그인이 없는 서비스(areport·cfversion 등) — 로그아웃 링크가 없으면 nav 오른쪽 끝에 자리를 만든다.
    // 로그아웃은 SSO 쿠키를 지우는 admin 로그아웃으로 보낸다
    var ADMIN_LOGOUT = 'https://admin.telcoware.com/logout';

    function makeSlot() {
        var holder = document.querySelector('nav.navbar .navbar-collapse') ||
            document.querySelector('nav.navbar .container-fluid');
        if (!holder) {
            return null;
        }
        var wrap = el('div', 'navbar-nav ms-auto');
        var a = el('a', 'nav-link');
        a.href = ADMIN_LOGOUT;
        wrap.appendChild(a);
        holder.appendChild(wrap);
        return a;
    }

    function init() {
        if (!(window.bootstrap && window.bootstrap.Dropdown)) {
            return;
        }
        var link = findLogout();
        var uid = tokenUserid();
        try {
            var cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
            if (cached && uid && cached.userid === uid) {
                link = link || makeSlot();
                if (link) {
                    render(link, cached);
                }
            }
        } catch (e) { /* 저장소 차단 — 서버 응답만 쓴다 */ }

        fetch(API, { credentials: 'include' })
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (me) {
                if (!me || !me.userid) {
                    return;
                }
                try {
                    sessionStorage.setItem(CACHE_KEY, JSON.stringify(me));
                } catch (e) { /* 무시 */ }
                link = link || makeSlot();
                if (link) {
                    render(link, me);
                }
            })
            .catch(function () { /* 로그아웃 링크 그대로 */ });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();

/* 서비스 이동 메뉴(왼쪽 서비스 이름 드롭다운) — 구분별 카드 열 (2026-12-12, B4안)
 *   각 서비스: DOMContentLoaded 뒤 TwServiceMenu.init('<사이트 key>')  (key = admin 드롭다운 관리의 열 이름)
 *   목록·구분·색·소개·순서는 admin 드롭다운 관리 화면에서 정한다 → admin /services?site=<key>
 *   ★ 응답의 글자는 textContent 로만 넣는다(XSS)
 */
(function (global) {
    'use strict';
    if (global.TwServiceMenu) {
        return;
    }
    var API = 'https://admin.telcoware.com/services?site=';
    var LOGO = 'https://yklovett.github.io/common/img/tw-service.svg';

    function el(tag, cls, text) {
        var e = document.createElement(tag);
        if (cls) {
            e.className = cls;
        }
        if (text != null) {
            e.textContent = text;
        }
        return e;
    }

    function icon(s, color) {
        var box = el('span', 'tw-svc-ico');
        box.style.background = color;
        var letter = (s.site_name || s.site_key || '?').trim().charAt(0).toUpperCase();
        var img = document.createElement('img');
        img.alt = '';
        img.onerror = function () {
            img.remove();
            box.textContent = letter;
        };
        // 실제 favicon(admin 이 각 사이트 <link rel="icon"> 에서 읽은 주소) — 없으면 관례 경로, 그래도 없으면 첫 글자 타일
        img.onload = function () {
            box.style.background = 'transparent';
        };
        img.src = s.icon_url || (String(s.site_url || '').replace(/\/+$/, '') + '/static/favicon.svg');
        box.appendChild(img);
        return box;
    }

    function fail(menu) {
        menu.classList.remove('tw-svc-menu');
        menu.innerHTML = '';
        var li = el('li');
        li.appendChild(el('span', 'dropdown-item text-danger', '서비스 목록을 불러올 수 없습니다.'));
        menu.appendChild(li);
    }

    function render(menu, site, list) {
        // 받은 순서(구분 순서 → 구분 안 순서) 그대로 묶는다. 구분이 없는 사이트는 맨 뒤 '미분류'
        var groups = [];
        var byName = {};
        var rest = null;
        list.forEach(function (s) {
            var g;
            if (s.category) {
                g = byName[s.category];
                if (!g) {
                    g = byName[s.category] = { name: s.category, color: s.category_color || '#6b7a90', items: [] };
                    groups.push(g);
                }
            } else {
                g = rest = rest || { name: '미분류', color: '#6b7a90', items: [] };
            }
            g.items.push(s);
        });
        if (rest) {
            groups.push(rest);
        }

        menu.innerHTML = '';
        menu.classList.add('tw-svc-menu');
        menu.style.setProperty('--tw-svc-cols', String(Math.max(groups.length, 1)));
        var wrap = el('li', 'tw-svc-wrap');
        var cols = el('div', 'tw-svc-cols');
        groups.forEach(function (g) {
            var col = el('div', 'tw-svc-col');
            var head = el('div', 'tw-svc-head');
            head.style.background = g.color;
            head.appendChild(el('span', null, g.name));
            head.appendChild(el('span', 'tw-svc-cnt', String(g.items.length)));
            col.appendChild(head);
            var body = el('div', 'tw-svc-list');
            g.items.forEach(function (s) {
                var a = el('a', 'tw-svc-item');
                a.href = s.site_url;
                a.target = '_blank';
                a.rel = 'noopener';
                a.appendChild(icon(s, g.color));
                var txt = el('div', 'tw-svc-txt');
                var name = el('div', 'tw-svc-name', s.site_name);
                if (s.site_key === site) {
                    name.appendChild(el('span', 'tw-svc-cur', '현재'));
                    a.classList.add('is-current');
                }
                txt.appendChild(name);
                if (s.description) {
                    txt.appendChild(el('div', 'tw-svc-desc', s.description));
                }
                a.title = s.description ? s.site_name + ' — ' + s.description : s.site_name;
                a.appendChild(txt);
                body.appendChild(a);
            });
            col.appendChild(body);
            cols.appendChild(col);
        });
        wrap.appendChild(cols);
        menu.appendChild(wrap);
        // 오른쪽 아래 TW service 로고(회색, 마우스 올리면 원래 색) — 2026-12-23 telcoware 로고에서 교체(J3-7안)
        var sig = el('li', 'tw-svc-sig');
        sig.title = 'TW service';
        var logo = document.createElement('img');
        logo.src = LOGO;
        logo.alt = 'TW service';
        sig.appendChild(logo);
        menu.appendChild(sig);
    }

    function init(site) {
        var menu = document.getElementById('serviceDropdownMenu');
        if (!menu || !site) {
            return;
        }
        // 쿠키(SSO)를 실어 보내 admin 이 권한 0 인 서비스를 뺀 목록을 준다. 로그인 전이면 전체 목록
        fetch(API + encodeURIComponent(site), { method: 'GET', mode: 'cors', credentials: 'include' })
            .then(function (r) {
                if (!r.ok) {
                    throw new Error('HTTP ' + r.status);
                }
                return r.json();
            })
            .then(function (list) {
                if (!Array.isArray(list)) {
                    throw new Error('목록 형식 오류');
                }
                render(menu, site, list);
            })
            .catch(function (e) {
                fail(menu);
                console.error('[TwServiceMenu] 서비스 목록 불러오기 실패:', e);
            });
    }

    global.TwServiceMenu = { init: init };
})(window);
