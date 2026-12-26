/* 사내 서비스 공통 페이징 v1 (B안 테두리형) — css/pager/v1.css 와 함께 쓴다
 *
 * <script src="https://yklovett.github.io/common/js/pager/v1.js"></script>
 *
 * 행 수 선택(자동·20·50·100)은 화면(URL 경로)·바 id 별로 기억한다(TwStore — localStorage + admin 서버 사본).
 * 행 높이 측정값은 기기·창마다 달라 localStorage 에만 둔다.
 * 한 페이지 행 수 기본값 = 자동: 창 높이에 맞춰 표와 페이지 바가 스크롤 없이 한 화면에 들어가게 계산.
 * 창 크기가 바뀌면 다시 계산하고, 보던 첫 행이 들어 있는 페이지를 유지한다.
 *
 * const pager = TwPager.create({
 *     el: document.getElementById('pager'),     // 바를 그릴 곳(<div class="tw-pager">)
 *     table: document.getElementById('tbl'),    // 자동 행 수 계산 기준 표 (생략 시 el 앞의 표)
 *     items: () => [...],                       // 표가 아닌 목록(카드·묶음)일 때: 단위 요소 배열. table 대신 씀
 *     size: 'auto',                             // 'auto' | 숫자. 기본 'auto'
 *     sizes: [20, 50, 100],                     // 행 수 선택지 (자동은 항상 맨 앞)
 *     bottom: 0,                                // 바 아래 공간 외에 더 남길 여백(px)
 *     fill: true,                               // 표 묶음이 화면 맨 아래면 아래 여백을 걷어 창 끝까지 사용(false 로 끔)
 *     keep: false,                              // 위치 기억 끄기(기본 켜짐 — 아래 '위치 기억'). 상세 창·카드 안 하위 목록처럼 대상이 바뀌는 목록은 끌 것
 *     onChange: (page, size) => { ... }         // 사용자가 페이지·행 수를 바꾸거나 자동 행 수가 바뀔 때
 * });
 *
 * 브라우저에서 자른다:  function draw() { pager.setTotal(rows.length); tbody.innerHTML = pager.slice(rows).map(...).join(''); }
 *                      onChange: draw  /  필터를 바꾸면 pager.reset(); draw();
 * 서버에서 자른다:      onChange: (p, s) => load(p, s)   →  응답 후 pager.setTotal(data.total)
 *                      처음 조회는 load(pager.page, pager.size)
 *
 * pager.page / pager.size    현재 페이지(1부터) / 한 페이지 행 수
 * pager.setTotal(n)         전체 건수 지정 + 바 다시 그림 (onChange 는 부르지 않음)
 * pager.slice(arr)          현재 페이지 몫의 배열
 * pager.goto(p)             페이지 이동 (onChange 호출)
 * pager.reset()             1페이지로 (onChange 는 부르지 않음)
 * pager.refresh()           숨은 탭이 보이게 된 뒤 등 배치가 바뀌었을 때 자동 행 수 재계산
 * pager.forget()            이 바의 저장 위치 삭제(keep 화면)
 *
 * 위치 기억(기본 켜짐, 2026-12-19 사용자 결정 — keep: false 로 끔)
 *   - 새로고침·뒤로/앞으로 가기로 다시 열면 보던 첫 행이 든 페이지·스크롤 위치로 돌아옴. 메뉴·링크로 새로 들어오면 1페이지
 *   - 저장: sessionStorage(탭 단위 일시 상태 — 사용자 설정이 아니라 TwStore 를 쓰지 않음)
 *     키 twPager:pos:<경로><주소 조건>#<바 id> — 저장할 때의 현재 주소 기준(첫 조회 뒤 주소에 조건을 붙이는 화면 대응).
 *     상세 모달 주소 키(TwModalLink.params(), 모달의 data-tw-link)는 조건에서 뺌
 *   - 복원 대기 중(첫 데이터가 오기 전)에는 reset() 을 무시 — 초기 조회 경로의 reset() 이 복원값을 지우지 않게.
 *     첫 setTotal(n>0)·goto() 뒤로는 reset() 이 기존대로 1페이지
 *   - 서버에서 자르는 화면은 처음 조회를 load(pager.page, pager.size) 로 — 복원 페이지로 한 번만 조회
 *   - 필터 초기화 버튼(ui v1 공통 새로고침)은 TwPager.forgetPath() 로 이 경로의 저장 위치를 지운 뒤 새로 엶
 */
(function (global) {
    'use strict';

    if (global.TwPager) return;

    var DEFAULT_ROW_H = 37;

    function pageList(cur, total) {
        var set = {}, arr = [], out = [], p;
        set[1] = 1; set[total] = 1;
        for (p = cur - 2; p <= cur + 2; p++) if (p >= 1 && p <= total) set[p] = 1;
        for (p in set) arr.push(Number(p));
        arr.sort(function (a, b) { return a - b; });
        arr.forEach(function (n, i) {
            if (i && n - arr[i - 1] > 1) out.push('…');
            out.push(n);
        });
        return out;
    }

    function fmt(n) { return Number(n).toLocaleString('ko-KR'); }

    // ── 위치 기억(keep) ──
    var POS_PREFIX = 'twPager:pos:';
    var posFrozen = false;   // forgetPath() 뒤에는 떠나는 순간(pagehide)에도 다시 저장하지 않음

    // 상세 모달 주소 키 — TwModalLink 가 있으면 그 목록, 없으면 모달 요소의 data-tw-link
    function modalParams() {
        if (global.TwModalLink && typeof TwModalLink.params === 'function') return TwModalLink.params();
        var out = [];
        document.querySelectorAll('[data-tw-link]').forEach(function (m) {
            var k = m.getAttribute('data-tw-link');
            if (k && out.indexOf(k) === -1) out.push(k);
        });
        return out;
    }
    function posSearch() {
        var q = new URLSearchParams(location.search);
        modalParams().forEach(function (k) { q.delete(k); });
        var str = q.toString();
        return str ? '?' + str : '';
    }
    function navType() {
        try {
            var nav = performance.getEntriesByType('navigation')[0];
            if (nav) return nav.type;
            if (performance.navigation) return ['navigate', 'reload', 'back_forward'][performance.navigation.type] || 'navigate';
        } catch (e) { /* 무시 */ }
        return 'navigate';
    }
    function ssGet(k) { try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch (e) { return null; } }
    function ssSet(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 사설창 등 */ } }
    function ssDel(k) { try { sessionStorage.removeItem(k); } catch (e) { /* 무시 */ } }

    function findTable(el) {
        var box = el.closest('.table-container, .table-responsive, .card');
        var t = box && box.querySelector('table');
        if (t) return t;
        var prev = el.previousElementSibling;
        while (prev) {
            if (prev.tagName === 'TABLE') return prev;
            var inner = prev.querySelector && prev.querySelector('table');
            if (inner) return inner;
            prev = prev.previousElementSibling;
        }
        return null;
    }

    function create(opts) {
        var el = opts.el;
        if (!el) throw new Error('TwPager: el 이 없습니다');
        el.classList.add('tw-pager');

        var items = opts.items || null;   // 표가 아닌 목록: 단위 요소 배열을 돌려주는 함수
        var table = items ? null : (opts.table || findTable(el));
        var sizes = opts.sizes || [20, 50, 100];
        var bottom = opts.bottom == null ? 0 : opts.bottom;
        var onChange = opts.onChange || function () {};
        var mode = opts.size == null ? 'auto' : String(opts.size);
        // 사용자가 고른 행 수는 화면(URL 경로)·바(id)별로 localStorage 에 기억
        var storeKey = 'twPager:size:' + location.pathname + (el.id ? '#' + el.id : '');
        try {
            var saved = global.TwStore ? TwStore.get(storeKey) : localStorage.getItem(storeKey);
            if (saved && (saved === 'auto' || sizes.indexOf(Number(saved)) !== -1)) mode = saved;
        } catch (e) { /* 사설창 등 저장소 사용 불가 */ }
        // 행 높이: 지난번에 잰 값(화면별 localStorage)이 있으면 그것으로 시작 → 서버 페이징 화면이 첫 조회 뒤 보정으로 한 번 더 조회하지 않게
        var ROWH_KEY = 'twPager:rowh:' + location.pathname + (el.id ? '#' + el.id : '');
        var savedRowH = 0;
        try { savedRowH = Number(localStorage.getItem(ROWH_KEY)) || 0; } catch (e) { /* 무시 */ }
        var rowH = savedRowH > 10 && savedRowH < 200 ? savedRowH : DEFAULT_ROW_H, calibrated = false;
        function rememberRowH(h) { try { localStorage.setItem(ROWH_KEY, String(Math.round(h * 10) / 10)); } catch (e) { /* 무시 */ } }
        var total = 0, size = 0, firstRow = 0, spare = 0, extra = 0;

        // 위치 기억: 새로고침·뒤로 가기일 때만 복원, 새로 들어오면 지움
        var keep = opts.keep !== false;   // 기본 켜짐(2026-12-19) — 화면별 keep: true 는 그대로 둬도 같음
        // 키는 그때그때 현재 주소로 — 첫 조회 뒤 주소에 조건을 덧붙이는 화면(replaceState)도 새로고침 때 같은 키가 되게
        function posKeyNow() { return POS_PREFIX + location.pathname + posSearch() + (el.id ? '#' + el.id : ''); }
        var posKey = keep ? posKeyNow() : '';
        var pending = false, restoreY = null;
        if (keep) {
            var how = navType();
            var pos = (how === 'reload' || how === 'back_forward') ? ssGet(posKey) : null;
            if (pos && pos.firstRow >= 0) {
                firstRow = Math.floor(pos.firstRow);
                restoreY = pos.scrollY > 0 ? pos.scrollY : null;
                pending = true;
            } else {
                ssDel(posKey);
            }
        }
        function savePos() {
            if (!keep || posFrozen) return;
            posKey = posKeyNow();
            ssSet(posKey, { firstRow: firstRow, scrollY: Math.round(window.scrollY), at: Date.now() });
        }
        if (keep) {
            window.addEventListener('pagehide', savePos);
            document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') savePos(); });
        }
        // 첫 데이터를 그린 뒤 스크롤 복원 — 서비스가 setTotal 직후 표를 채우므로 한 박자 늦춤
        function restoreScroll() {
            if (restoreY == null) return;
            var y = restoreY; restoreY = null;
            setTimeout(function () { requestAnimationFrame(function () { window.scrollTo(0, y); }); }, 0);
        }

        // 실제 데이터 행 높이(상태 행 제외, 앞 5개 평균)
        function units() {
            if (items) return items() || [];
            return table && table.tBodies[0] ? table.tBodies[0].rows : [];
        }
        function firstVisible() {
            var u = units();
            for (var i = 0; i < u.length; i++) if (u[i].offsetHeight) return u[i];
            return null;
        }

        function measureRow() {
            var rows = units(), sum = 0, n = 0;
            for (var i = 0; i < rows.length && n < 5; i++) {
                if (rows[i].classList.contains('tw-state-row') || rows[i].offsetHeight === 0) continue;
                sum += rows[i].offsetHeight; n++;
            }
            return n ? sum / n : 0;
        }

        // 바 아래로 붙는 공간(행 수와 무관한 값)
        //  ① 바를 감싼 요소들의 아래 margin·padding·border 합 — 바깥으로 겹쳐 빠지는(collapse) margin 까지 세서 크게 잡힘
        //  ② 실제 배치: body 끝 − 바 끝 — body 에 min-height 가 있으면 크게 잡힘
        //  둘 다 실제보다 작게 나오지는 않으므로 작은 쪽을 씀
        function trailing() {
            var sum = 0, n = el;
            while (n && n !== document.documentElement) {
                var cs = getComputedStyle(n);
                sum += parseFloat(cs.marginBottom) || 0;
                if (n !== el) sum += (parseFloat(cs.paddingBottom) || 0) + (parseFloat(cs.borderBottomWidth) || 0);
                n = n.parentElement;
            }
            var real = document.body.getBoundingClientRect().bottom - el.getBoundingClientRect().bottom;
            return real >= 0 ? Math.min(sum, real) : sum;
        }

        function autoSize() {
            if (!table && !items) return 20;
            if (el.offsetParent === null) return size || 20;   // 숨은 탭 등: 잴 수 없으면 그대로
            var anchor = table || firstVisible() || el.parentElement;
            var top = anchor.getBoundingClientRect().top + window.scrollY;
            var head = table && table.tHead ? table.tHead.offsetHeight : 0;
            var bar = el.offsetHeight || 53;
            var avail = window.innerHeight - top - head - bar - trailing() - bottom - extra;
            var n = Math.max(5, Math.floor(avail / rowH));
            spare = Math.max(0, Math.floor(avail - n * rowH) - 2);
            return n;
        }

        // 표 묶음이 화면 맨 아래 내용이면 그 아래 여백(카드·본문의 아래 padding·margin)을 걷어
        // 표와 바가 창 아래 끝까지 쓰게 함. 본문 맨 바깥만 12px 남김. 아래에 다른 내용이 있으면 손대지 않음
        function contentAfter(n) {
            for (var s = n.nextElementSibling; s; s = s.nextElementSibling) {
                if (/^(SCRIPT|STYLE|TEMPLATE|LINK)$/.test(s.tagName)) continue;
                var p = getComputedStyle(s).position;
                if (p === 'fixed' || p === 'absolute') continue;
                if (s.offsetHeight > 0) return true;
            }
            return false;
        }
        function fillDown() {
            var chain = [], n = el;
            while (n && n !== document.body && n !== document.documentElement) {
                if (contentAfter(n)) return;
                chain.push(n);
                n = n.parentElement;
            }
            if (n !== document.body) return;
            // Bootstrap 여백 유틸(my-4·pb-3 등)은 !important 라 같은 우선순위로 덮음
            chain.forEach(function (x, i) {
                x.style.setProperty('margin-bottom', '0', 'important');
                if (i > 0) x.style.setProperty('padding-bottom', i === chain.length - 1 ? '12px' : '0', 'important');
            });
        }

        function calcSize() { return mode === 'auto' ? autoSize() : Number(mode); }
        function pages() { return Math.max(1, Math.ceil(total / size)); }
        function curPage() {
            var p = Math.floor(firstRow / size) + 1;
            // 복원 대기 중(전체 건수 모름)에는 당기지 않음 — 서버 페이징 첫 조회가 복원 페이지로 나가게
            return pending && !total ? p : Math.min(p, pages());
        }

        function draw() {
            var page = curPage(), last = pages();
            // 현재 쪽 칩 미끄러짐(2026-12-26 공통 움직임 5) — 다시 그리기 전 현재 쪽 버튼 자리를 기억
            var prevOn = el.querySelector('.tw-pager-pages button.on'), prevX = prevOn && prevOn.offsetParent ? prevOn.offsetLeft : null;
            // 한 행이 안 되는 남는 높이는 바 위에 비워 두어 바가 창 아래에 붙게 함 (꽉 찬 쪽만)
            el.style.marginTop = (mode === 'auto' && total - (page - 1) * size >= size && spare) ? spare + 'px' : '';
            var from = total ? (page - 1) * size + 1 : 0, to = Math.min(page * size, total);
            var info = '<span class="tw-pager-info">총 <b>' + fmt(total) + '</b>건' +
                (total ? ' · ' + fmt(from) + '-' + fmt(to) : '') + '</span>';
            var first = page <= 1 ? ' disabled' : '', end = page >= last ? ' disabled' : '';
            var nums = pageList(page, last).map(function (p) {
                return p === '…' ? '<span class="tw-pager-gap">…</span>'
                    : '<button type="button" data-p="' + p + '"' + (p === page ? ' class="on" aria-current="page"' : '') + '>' + p + '</button>';
            }).join('');
            var optList = ['auto'].concat(sizes).map(function (v) {
                var label = v === 'auto' ? '자동(' + (mode === 'auto' ? size : autoSize()) + ')' : v;
                return '<option value="' + v + '"' + (String(v) === mode ? ' selected' : '') + '>' + label + '</option>';
            }).join('');
            var oldB = el.querySelector('.tw-pager-info b');
            el.innerHTML = info + '<span class="tw-pager-spacer"></span>' +
                '<div class="tw-pager-pages">' +
                '<button type="button" data-p="1" title="처음"' + first + '>«</button>' +
                '<button type="button" data-p="' + (page - 1) + '" title="이전"' + first + '>‹</button>' +
                nums +
                '<button type="button" data-p="' + (page + 1) + '" title="다음"' + end + '>›</button>' +
                '<button type="button" data-p="' + last + '" title="끝"' + end + '>»</button>' +
                '</div><span class="tw-pager-spacer"></span>' +
                '<label class="tw-pager-size">행 수 <select data-role="size">' + optList + '</select></label>' +
                '<span class="tw-pager-jump"><input type="number" min="1" max="' + last + '" placeholder="' + page + '" data-role="jump">' +
                '<button type="button" class="tw-pager-go" data-role="go">이동</button></span>';
            slideChip(prevX, prevOn ? Number(prevOn.dataset.p) : null, page);
            rollTotal(oldB);
        }

        // 총 건수가 바뀌면 자리마다 굴림(공통 motion v1 TwMotion.count) — 첫 표시·0건에서 시작할 때는 그대로, 굴리는 중 다시 그리면 그 숫자를 옮겨 이어 감
        var shownTotal = null;
        function rollTotal(oldB) {
            var b = el.querySelector('.tw-pager-info b');
            if (!b) return;
            if (oldB && oldB.__twOdo && oldB.__twCountT === fmt(total)) b.replaceWith(oldB);
            else if (shownTotal > 0 && shownTotal !== total && global.TwMotion) { b.textContent = fmt(shownTotal); global.TwMotion.count(b, total, { format: fmt }); }
            shownTotal = total;
        }

        // 칩은 움직이는 동안만 보이고, 멈추면 지금처럼 현재 쪽 버튼 자체의 테두리·바탕이 보인다(css/pager/v1.css .tw-pager-chip)
        // 한 번 쪽을 옮길 때 바가 여러 번 다시 그려지므로(setTotal·onChange) 움직이는 중이면 칩을 새 바로 옮겨 이어 간다
        var chip = null;
        function slideChip(fromX, fromP, page) {
            var box = el.querySelector('.tw-pager-pages'), on = box && box.querySelector('button.on');
            if (chip && (fromP === page || fromX === null)) {
                if (box && on) { box.appendChild(chip); box.classList.add('tw-pager-moving'); }
                return;
            }
            if (fromX === null || fromP === page || !el.animate || !on || !on.offsetParent) return;
            if (global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
            if (chip) chip.remove();
            var c = chip = document.createElement('span');
            c.className = 'tw-pager-chip';
            c.setAttribute('aria-hidden', 'true');
            c.style.width = on.offsetWidth + 'px';
            box.appendChild(c);
            box.classList.add('tw-pager-moving');
            var a = c.animate([{ transform: 'translateX(' + fromX + 'px)' }, { transform: 'translateX(' + on.offsetLeft + 'px)' }],
                { duration: 250, easing: 'cubic-bezier(.3, .7, .2, 1)', fill: 'forwards' });
            a.onfinish = a.oncancel = function () {
                if (chip !== c) return;
                chip = null;
                c.remove();
                var b = el.querySelector('.tw-pager-pages');
                if (b) b.classList.remove('tw-pager-moving');
            };
        }

        function emit() {
            draw();
            savePos();
            onChange(curPage(), size);
            scheduleCalibrate();
            scheduleFit();
        }

        // 그린 뒤 페이지가 창보다 길어졌으면(바깥으로 빠지는 margin 등 계산에 안 잡힌 높이) 그만큼 기억해 다시 계산
        function scheduleFit() {
            if (mode !== 'auto') return;
            setTimeout(function () {
                if (mode !== 'auto' || el.offsetParent === null) return;
                var over = document.documentElement.scrollHeight - window.innerHeight;
                if (over <= 0 || over > 200) return;               // 넘치지 않음 / 표 아래 다른 내용이 긴 화면
                if (total - (curPage() - 1) * size < size) return;  // 꽉 차지 않은 쪽은 판단 안 함
                extra += over;
                var next = autoSize();
                if (next !== size) { size = next; emit(); } else draw();
            }, 0);
        }

        // 처음 그린 실제 행 높이로 한 번 보정 (기본값 37px 과 다르면 행 수 재계산)
        function scheduleCalibrate() {
            if (calibrated || mode !== 'auto') return;
            setTimeout(function () {
                if (calibrated) return;
                var h = measureRow();
                if (!h) return;
                calibrated = true;
                if (Math.abs(h - savedRowH) >= 1) rememberRowH(h);
                if (Math.abs(h - rowH) < 1) return;
                rowH = h;
                var next = calcSize();
                if (next !== size) { size = next; emit(); }
                else draw();
            }, 0);
        }

        el.addEventListener('click', function (e) {
            var b = e.target.closest('button');
            if (!b || b.disabled) return;
            if (b.dataset.role === 'go') {
                var v = Number(el.querySelector('[data-role="jump"]').value);
                if (v >= 1 && v <= pages()) api.goto(v);
                return;
            }
            if (b.dataset.p && !b.classList.contains('on')) api.goto(Number(b.dataset.p));
        });
        el.addEventListener('keydown', function (e) {
            if (e.target.dataset.role === 'jump' && e.key === 'Enter') {
                e.preventDefault();
                el.querySelector('[data-role="go"]').click();
            }
        });
        el.addEventListener('change', function (e) {
            if (e.target.dataset.role !== 'size') return;
            mode = e.target.value;
            try { if (global.TwStore) TwStore.set(storeKey, mode); else localStorage.setItem(storeKey, mode); } catch (err) { /* 무시 */ }
            size = calcSize();
            emit();
        });

        // 표 안에서 입력 중이면(셀 편집 등) 다시 그리지 않음 — 입력값이 사라지지 않게
        function editingInTable() {
            var a = document.activeElement;
            var box = table || el.parentElement;
            return !!(box && a && box.contains(a) &&
                (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)));
        }

        var timer;
        window.addEventListener('resize', function () {
            if (mode !== 'auto') return;
            clearTimeout(timer);
            timer = setTimeout(function () {
                if (editingInTable() || el.offsetParent === null) return;
                var next = autoSize();
                if (next === size) { draw(); scheduleFit(); return; }
                size = next;
                emit();
            }, 150);
        });

        var api = {
            get page() { return curPage(); },
            get size() { return size; },
            get total() { return total; },
            setTotal: function (n) {
                total = Math.max(0, Number(n) || 0);
                // 복원 대기 중 0건(조회 중 표시 등)이면 복원 위치를 당기지 않고 다음 setTotal 을 기다림
                if (pending && !total) { draw(); return; }
                var pulled = false;
                if (firstRow >= total) { firstRow = Math.max(0, (pages() - 1) * size); pulled = pending; }
                draw();
                if (keep) {
                    savePos();
                    if (pending) {
                        pending = false;
                        // 복원 페이지가 없어져 마지막 페이지로 당겼으면 그 페이지로 다시 조회(서버 페이징 화면이 빈 표로 남지 않게)
                        if (pulled) { restoreY = null; setTimeout(emit, 0); } else restoreScroll();
                    }
                }
                scheduleCalibrate();
                scheduleFit();
            },
            slice: function (arr) {
                var start = (curPage() - 1) * size;
                return arr.slice(start, start + size);
            },
            goto: function (p) {
                p = Math.max(1, Math.min(Number(p) || 1, pages()));
                firstRow = (p - 1) * size;
                pending = false; restoreY = null;
                emit();
            },
            // 복원 대기 중(첫 데이터 전)에는 무시 — 초기 조회 경로의 reset() 이 복원 위치를 지우지 않게
            // 정렬 기억 복원(TwSortStore 가 머리글을 대신 누르는 중)의 reset 도 무시 — 위치 기억으로 돌아간 페이지 유지
            reset: function () { if (!pending && !(global.TwSortStore && TwSortStore.restoring)) firstRow = 0; },
            forget: function () { if (keep) { ssDel(posKey); ssDel(posKeyNow()); } },
            // 숨어 있던 탭이 보이게 되는 등 배치가 바뀐 뒤 자동 행 수를 다시 계산
            refresh: function () {
                if (mode !== 'auto') { draw(); return; }
                var h = measureRow();
                if (h) { rowH = h; calibrated = true; }
                var next = autoSize();
                if (next !== size) { size = next; emit(); } else draw();
            }
        };

        if (opts.fill !== false) fillDown();
        // 바가 비어 있으면 css(.tw-pager:empty)로 숨어 있어 창 높이를 잴 수 없음 → 먼저 한 번 그려 보이게 한 뒤 행 수 계산
        //   (2026-12-19 실서버 확인: 이 순서가 아니어서 자동 행 수가 늘 기본 20행으로 시작했음)
        size = mode === 'auto' ? 20 : Number(mode);
        draw();
        size = calcSize();
        draw();
        return api;
    }

    // 현재 경로의 저장 위치를 모두 지우고, 이 화면을 떠날 때까지 다시 저장하지 않음(필터 초기화 새로고침용)
    function forgetPath() {
        posFrozen = true;
        try {
            var pre = POS_PREFIX + location.pathname, del = [];
            for (var i = 0; i < sessionStorage.length; i++) {
                var k = sessionStorage.key(i);
                if (k && (k.indexOf(pre + '?') === 0 || k.indexOf(pre + '#') === 0 || k === pre)) del.push(k);
            }
            del.forEach(function (k) { sessionStorage.removeItem(k); });
        } catch (e) { /* 무시 */ }
    }

    global.TwPager = { create: create, forgetPath: forgetPath };
})(window);
