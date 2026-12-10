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
        function curPage() { return Math.min(Math.floor(firstRow / size) + 1, pages()); }

        function draw() {
            var page = curPage(), last = pages();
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
        }

        function emit() {
            draw();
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
                if (firstRow >= total) firstRow = Math.max(0, (pages() - 1) * size);
                draw();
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
                emit();
            },
            reset: function () { firstRow = 0; },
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
        size = calcSize();
        draw();
        return api;
    }

    global.TwPager = { create: create };
})(window);
