/* 사내 서비스 공통 실시간 로그 v2 — css/runlog/v2.css 와 함께 쓴다(ui v1 의 tw-badge·TwToast 사용)
 *   2026-12-25 사용자 결정: 전 서비스의 실시간 로그를 이 부품 하나로 통일
 *     view 'split' 목록 분할형 — 여러 대상을 한꺼번에 실행해 진행률이 필요할 때(왼쪽 대상 목록, 오른쪽 로그)
 *     view 'raw'   원문 로그형 — 로그 한 건을 볼 때(줄 번호·찾기·오류만·저장)
 *
 * 마크업: 로그 자리에 <div data-rl-mount></div> 하나. 안쪽은 이 파일이 그린다. 모달이면 아래를 함께 둔다(선택)
 *     [data-rl-state]    머리 상태 배지(실행 중 / 완료 / 실패)
 *     [data-rl-cancel]   실행 취소 버튼 — 실행 중에만 보임
 *     [data-rl-close]    닫기 버튼·머리 X — 실행 중 잠김, 끝나면 풀림(바닥 닫기는 btn-primary 로)
 *                        모달에 data-bs-backdrop="static" data-bs-keyboard="false" 를 같이 둔다. 실행 중 닫아도 되는 창은 붙이지 않는다
 *
 * const rl = TwRunLog.create(모달 또는 감싼 요소, { view, unit: '대', name: '저장할 파일 이름', max: 3000 });
 *   공통   rl.reset({ total, units, meta })  실행 시작(경과 시간·잠금)   rl.finish('done'|'warn'|'fail'|'cancel', '문구')
 *          rl.push(서버 문자열)  rl.add({ time, ip, kind: 'ok'|'fail'|'run'|'warn'|'err'|'sys', msg })  rl.clear()  rl.lock(false)
 *   split  units: [{ key: 'IP 또는 이름'(쉼표로 여러 개 가능), label }], meta: [['실행 명령', '…']]
 *          rl.unit(key, 'run'|'ok'|'fail')  대상 상태. { result: 'line' } 이면 성공·실패 줄이 곧 그 대상의 결과
 *          rl.progress({ done, total, ok, fail })  rl.counts() → { ok, fail }
 *   raw    rl.text(늘어난 부분, reset)       원문을 이어 붙임(reset 이면 바꿈)
 *          rl.setText(전체)                  매번 전체를 받는 화면용 — 늘어난 줄만 그린다
 *          rl.step('패키지 설치 (3/10)', 30)  지금 단계와 진행률(없으면 null)
 */
(function () {
    const BADGE = { ok: ['ok', '성공'], fail: ['fail', '실패'], err: ['fail', '오류'], run: ['info tw-badge-run', '실행'], warn: ['warn', '경고'] };
    const UNIT = { wait: ['circle', '대기'], run: ['arrow-right-circle-fill', '실행 중'], ok: ['check-circle-fill', '성공'], fail: ['x-circle-fill', '실패'], skip: ['dash-circle', '결과 없음'] };
    const LEAD_ICON = /^(?:✅|✔️|✔︎|✔|❌|⚠️|⚠|📢|🔚|🚨|ℹ️)\s*/u;
    const pad = n => String(n).padStart(2, '0');
    const now = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const isBad = l => l.kind === 'fail' || l.kind === 'err' || l.kind === 'warn';

    /** 서버가 보내는 로그 문자열 → 줄 객체 (표시하지 않을 줄은 null) */
    function parse(raw) {
        let s = String(raw ?? '');
        let time = '';
        let m = s.match(/^\[(?:\d{4}-\d{2}-\d{2} )?(\d{1,2}:\d{2}:\d{2})\]\s?/);
        if (m) { time = m[1]; s = s.slice(m[0].length); }
        const body = s.trim();
        if (!body || /^[-=─]{5,}$/.test(body) || /^PROGRESS:/.test(body) || body === 'STREAM_END') return null;

        let ip = '';
        m = s.match(/^\s*\[([^\]]+)\]\s?/);
        if (m && !/^\d+\/\d+$/.test(m[1])) { ip = m[1]; s = s.slice(m[0].length); }

        const indent = (s.match(/^\s*/) || [''])[0].length;
        let msg = s.trim();
        let kind = 'sys';
        if (/^(?:✅|✔)/u.test(msg)) kind = 'ok';
        else if (/^❌/u.test(msg)) kind = 'fail';
        else if (/^⚠/u.test(msg)) kind = 'warn';
        msg = msg.replace(LEAD_ICON, '');

        if (ip) {
            // "[IP] 성공 - 내용" / "[IP] 전송 실패 - 내용" / "[IP] 예외 발생: 내용"
            const r = msg.match(/^(?:전송\s*)?(성공|실패|예외 발생)(?=\s*(?:[-:]|$))\s*(?:[-:]\s*)?/);
            if (r) {
                if (kind === 'sys') kind = r[1] === '성공' ? 'ok' : 'fail';
                msg = (r[1] === '예외 발생' ? '오류: ' : '') + msg.slice(r[0].length);
            }
        }
        // 끝 집계("성공: 4대, 실패: 2대")는 안내 줄 그대로
        if (kind === 'sys' && /(실패|오류|ERROR|Error|예외)/.test(msg) && !/^성공\s*:\s*\d+/.test(msg)) kind = 'err';
        return { time: time || now(), ip, kind, msg, indent };
    }

    /** 원문 한 줄 → 줄 객체. 시각이 없으면 비워 둔다.
     *  ★ error 라는 글자만으로 오류로 보지 않는다 — 정상 설치 로그에도 libgpg-error·perl-Error 같은 이름이 많다 */
    function parseText(s) {
        const hd = s.match(/^\s*={3,}\s*(.*?)\s*={3,}\s*$/);
        if (hd) return { time: '', kind: 'hd', msg: hd[1], raw: s };
        const m = s.match(/^\s*\[?(?:\d{4}-\d{2}-\d{2}[ T])?(\d{2}:\d{2}:\d{2})(?:[.,]\d+)?\]?\s?/);
        const msg = m ? s.slice(m[0].length) : s;
        const b = msg.trim();
        let kind = 'txt';
        if (/^❌|^\[?\s*(?:ERROR|FATAL|FAILED|FAIL)\s*(?:\]|:)|^(?:error|fatal|failed)\b\s*:|^Traceback \(/i.test(b)) kind = 'err';
        else if (/(?:실패|오류)/.test(b) && !/(?:실패|오류)\s*[:=]?\s*0(?!\d)/.test(b)) kind = 'err';
        else if (/^⚠|^\[?\s*WARN(?:ING)?\s*(?:\]|:)|^경고/iu.test(b)) kind = 'warn';
        else if (/^✅|^\[?\s*(?:SUCCESS|OK)\s*(?:\]|:)/iu.test(b)) kind = 'ok';
        return { time: m ? m[1] : '', kind, msg, raw: s };
    }

    const plain = l => l.raw ?? [l.time, l.ip, (BADGE[l.kind] || [])[1], l.msg].filter(Boolean).join(' ');
    const icon = n => `<i class="bi bi-${n}" aria-hidden="true"></i>`;
    const TOOLS = `<label class="rl-follow"><input type="checkbox" class="form-check-input" data-rl-follow checked> 자동 스크롤</label>
        <div class="btn-group btn-group-sm tw-view-toggle rl-seg" role="group" aria-label="로그 보기">
            <button type="button" class="btn btn-outline-secondary active" data-rl-only="all">전체</button>
            <button type="button" class="btn btn-outline-secondary" data-rl-only="bad" title="실패·오류·경고 줄만 보기">오류만</button>
        </div>
        <button type="button" class="btn btn-sm btn-outline-secondary" data-rl-copy title="로그 복사" aria-label="로그 복사">${icon('copy')}</button>`;
    const BOX = '<div class="rl-wrap"><div class="rl-box" data-rl-box tabindex="0" aria-label="로그"></div><button type="button" class="btn btn-sm btn-primary rl-new" data-rl-new hidden></button></div>';
    const BAR = '<div class="rl-bar" data-rl-bar><span class="ok"></span><span class="fail"></span></div>';
    const HTML = {
        split: u => `<div class="rl-sum"><div class="rl-count"><span data-rl-done>0</span><small>/ <span data-rl-total>0</span>${esc(u)}</small></div>
                <div class="rl-stats" data-rl-stats><span class="tw-badge tw-badge-ok">성공 <span data-rl-ok>0</span></span><span class="tw-badge tw-badge-fail">실패 <span data-rl-fail>0</span></span><span class="tw-badge">대기 <span data-rl-wait>0</span></span></div>
                <div class="rl-elapsed" title="경과 시간">${icon('stopwatch')} <span data-rl-elapsed>00:00</span></div></div>
            ${BAR}<dl class="rl-meta" data-rl-meta hidden></dl>
            <div class="rl-head"><h6>실시간 로그 <span class="rl-dim fw-normal ms-1" data-rl-sel></span></h6><div class="rl-tools">${TOOLS}</div></div>
            <div class="rl-split"><div class="rl-list" data-rl-list></div>${BOX}</div>`,
        raw: () => `<div class="rl-raw"><div class="rl-top"><span class="rl-now" data-rl-now>실시간 로그</span>
                <input type="search" class="form-control form-control-sm" data-rl-find placeholder="로그에서 찾기" aria-label="로그에서 찾기">
                <div class="rl-tools">${TOOLS}<button type="button" class="btn btn-sm btn-outline-secondary" data-rl-save title="화면의 로그를 파일로 저장" aria-label="화면의 로그를 파일로 저장">${icon('download')}</button></div></div>
            <div data-rl-barwrap role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-label="이 단계의 진행률" hidden>${BAR}</div>${BOX}
            <div class="rl-foot"><span data-rl-lines>0줄</span><span data-rl-bads></span><span class="ms-auto" data-rl-elwrap hidden>${icon('stopwatch')} <span data-rl-elapsed>00:00</span></span></div></div>`
    };

    function create(root, opts = {}) {
        const view = opts.view === 'split' ? 'split' : 'raw';
        const max = opts.max || 3000;
        const q = sel => root.querySelector(sel);
        const mount = root.matches('[data-rl-mount]') ? root : q('[data-rl-mount]');
        mount.innerHTML = HTML[view](opts.unit || '대');
        const box = q('[data-rl-box]'), followEl = q('[data-rl-follow]'), newBtn = q('[data-rl-new]'), list = q('[data-rl-list]');
        const st = { lines: [], n: 0, bads: 0, follow: true, miss: 0, started: 0, timer: null, done: 0, total: 0, only: 'all', find: '', sel: null, text: '' };
        let units = [], byKey = new Map();
        const set = (sel, v) => { const el = q(sel); if (el) el.textContent = v; };

        /* ── 줄 그리기 ── */
        const mark = s => {
            if (!st.find) return esc(s);
            const low = s.toLowerCase(), f = st.find; let out = '', i = 0, k;
            while ((k = low.indexOf(f, i)) >= 0) { out += esc(s.slice(i, k)) + '<mark>' + esc(s.slice(k, k + f.length)) + '</mark>'; i = k + f.length; }
            return out + esc(s.slice(i));
        };
        const ind = l => l.indent ? ` style="--rl-ind:${Math.min(l.indent, 12)}"` : '';
        function lineHtml(l) {
            if (view === 'raw') return `<div class="rl-r rl-${l.kind}"><i>${l.n}</i><time>${esc(l.time)}</time><span class="rl-msg"${ind(l)}>${mark(l.msg) || ' '}</span></div>`;
            const msg = `<span class="rl-msg"${ind(l)}>${esc(l.msg) || '<span class="rl-dim">-</span>'}</span>`, t = `<span class="rl-t">${esc(l.time)}</span>`;
            if (!l.ip) return `<div class="rl-ln rl-note rl-${l.kind}">${t}${msg}</div>`;
            const b = BADGE[l.kind], name = l.unit ? l.unit.label : l.ip;
            return `<div class="rl-ln rl-${l.kind}">${t}<span class="rl-u" title="${esc(name)}">${esc(name)}</span>${b ? `<span class="tw-badge tw-badge-${b[0]}">${b[1]}</span>` : '<span></span>'}${msg}</div>`;
        }
        const visible = l => (st.only === 'all' || isBad(l)) && (!st.sel || l.unit === st.sel) && (!st.find || l.msg.toLowerCase().includes(st.find));
        let prevTop = 0;       // 직전 스크롤 위치 — 사람이 위로 올렸는지 판단
        const bottom = () => { box.scrollTop = box.scrollHeight; prevTop = box.scrollTop; };
        function setFollow(v) {
            st.follow = v; followEl.checked = v;
            if (v) { st.miss = 0; newBtn.hidden = true; trim(); bottom(); }
        }
        // 사람이 위로 올렸을 때만 따라가기를 멈춘다(줄이 연달아 붙는 동안의 스크롤 이벤트로 풀리지 않게)
        function watch() {
            const top = box.scrollTop, atBottom = box.scrollHeight - top - box.clientHeight < 8;
            if (top < prevTop - 2 && !atBottom) { if (st.follow) { st.follow = false; followEl.checked = false; } }
            else if (atBottom && !st.follow) setFollow(true);
            prevTop = top;
        }
        // 오래된 줄은 버린다. 위로 올려 읽는 동안에는 글자가 밀리지 않게 두었다가 다시 따라갈 때 버린다
        function trim() {
            if (st.lines.length <= max) return;
            const drop = st.lines.splice(0, st.lines.length - max).filter(visible).length;
            for (let i = 0; i < drop && box.firstChild; i++) box.firstChild.remove();
        }
        function redraw() {
            const shown = st.lines.filter(visible);
            box.innerHTML = shown.map(lineHtml).join('');
            if (!shown.length && (st.lines.length || !st.started)) empty();
            st.miss = 0; newBtn.hidden = true; setFollow(true); foot();
        }
        function empty() {
            box.innerHTML = `<div class="rl-empty">${st.lines.length ? '조건에 맞는 로그가 없습니다' : '아직 나온 로그가 없습니다'}</div>`;
        }
        function foot() {
            if (view !== 'raw') return;
            const filtered = st.find || st.only !== 'all';
            set('[data-rl-lines]', filtered ? `${st.lines.filter(visible).length}줄 / 전체 ${st.lines.length}줄` : `${st.lines.length}줄`);
            set('[data-rl-bads]', st.bads ? `오류·경고 ${st.bads}줄` : '');
        }
        // 시각 칸은 첫 줄에 시각이 있는 로그에만 둔다. 아니면 어쩌다 시각이 붙은 줄도 원문 그대로 보인다
        function timed(l) {
            if (view !== 'raw' || l.kind === 'hd') return;
            if (st.timed == null) { st.timed = !!l.time; box.classList.toggle('rl-timed', st.timed); }
            if (!st.timed && l.time && l.raw != null) { l.msg = l.raw; l.time = ''; }
        }
        function append(ls) {
            if (!ls.length) return;
            watch();       // 스크롤 이벤트가 오기 전에 줄이 붙어도 위로 올린 화면을 끌어내리지 않게
            ls.forEach(l => { l.n = ++st.n; if (isBad(l)) st.bads++; timed(l); });
            st.lines.push(...ls);
            const shown = ls.filter(visible);
            if (shown.length) {
                const e = box.querySelector('.rl-empty'); if (e) e.remove();
                box.insertAdjacentHTML('beforeend', shown.map(lineHtml).join(''));
                if (st.follow) { trim(); bottom(); }
                else { st.miss += shown.length; newBtn.hidden = false; newBtn.innerHTML = `${icon('arrow-down')} 새 로그 ${st.miss}줄`; }
            } else if (st.follow) trim();
            foot();
        }

        /* ── 도구 ── */
        box.addEventListener('scroll', watch);
        followEl.addEventListener('change', () => setFollow(followEl.checked));
        newBtn.addEventListener('click', () => setFollow(true));
        // 모달이 열리기 전에 들어온 줄은 스크롤을 내릴 수 없어, 보이게 된 뒤 맞춘다
        const modal = mount.closest('.modal');
        if (modal) modal.addEventListener('shown.bs.modal', () => { if (st.follow) bottom(); });
        mount.querySelectorAll('[data-rl-only]').forEach(b => b.addEventListener('click', () => {
            st.only = b.dataset.rlOnly;
            mount.querySelectorAll('[data-rl-only]').forEach(x => x.classList.toggle('active', x === b));
            redraw();
        }));
        const toast = (k, m) => { if (window.TwToast) window.TwToast[k](m); };
        const allText = () => st.lines.filter(l => !st.sel || l.unit === st.sel).map(plain).join('\n');
        q('[data-rl-copy]').addEventListener('click', async () => {
            try { await navigator.clipboard.writeText(allText()); toast('success', '로그를 복사했습니다.'); }
            catch (e) { toast('error', '로그를 복사하지 못했습니다.'); }
        });
        const find = q('[data-rl-find]');
        if (find) {
            let t = null;
            find.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { st.find = find.value.trim().toLowerCase(); redraw(); }, 150); });
        }
        const save = q('[data-rl-save]');
        if (save) save.addEventListener('click', () => {
            if (!st.lines.length) { toast('info', '저장할 로그가 없습니다.'); return; }
            const a = document.createElement('a');
            a.href = URL.createObjectURL(new Blob([allText() + '\n'], { type: 'text/plain;charset=utf-8' }));
            a.download = `${typeof opts.name === 'function' ? opts.name() : opts.name || '실시간_로그'}.log`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        });

        /* ── 대상 목록(split) ── */
        const keys = k => String(k ?? '').split(',').map(x => x.trim()).filter(Boolean);
        function pick(u) {
            st.sel = u;
            list.querySelectorAll('.rl-it').forEach(b => b.classList.toggle('on', b === (u ? u.el : list.firstChild)));
            box.classList.toggle('rl-all', !u);
            set('[data-rl-sel]', u ? u.label : '');
            redraw();
        }
        function addUnit({ key, label }) {
            const u = { st: 'wait', label: label || String(key), el: document.createElement('button') };
            u.el.type = 'button';
            u.el.addEventListener('click', () => pick(u));
            keys(key).forEach(k => byKey.set(k, u));
            units.push(u); list.appendChild(u.el); paintUnit(u);
            return u;
        }
        function paintUnit(u, tip) {
            const [ic, name] = UNIT[u.st];
            u.el.className = `rl-it ${u.st}${st.sel === u ? ' on' : ''}`;
            u.el.title = `${u.label} · ${tip || name}`;
            u.el.innerHTML = `${icon(ic)}<span>${esc(u.label)}</span>`;
        }
        function setUnit(u, s) {
            if (u.st === s) return;
            u.st = s; paintUnit(u);
            // 실패한 대상은 목록 맨 위(전체 로그 바로 아래)로
            if (s === 'fail') { const fails = list.querySelectorAll('.rl-it.fail'), last = [...fails].filter(e => e !== u.el && e.dataset.top).pop(); u.el.dataset.top = '1'; (last || list.firstChild).after(u.el); }
        }
        function buildList(us) {
            units = []; byKey = new Map(); st.sel = null;
            list.innerHTML = `<button type="button" class="rl-it on">${icon('list-ul')}<span>전체 로그</span></button>`;
            list.firstChild.addEventListener('click', () => pick(null));
            box.classList.add('rl-all'); set('[data-rl-sel]', '');
            us.forEach(addUnit);
        }

        /* ── 실행 상태 ── */
        function tick() {
            if (!st.started) return;
            const s = Math.floor((Date.now() - st.started) / 1000);
            set('[data-rl-elapsed]', `${pad(Math.floor(s / 60))}:${pad(s % 60)}`);
        }
        function setState(cls, text) {
            const el = q('[data-rl-state]');
            if (!el) return;
            el.className = `tw-badge ${cls}`; el.textContent = text; el.hidden = false;
        }
        const LOCK_TIP = '실행이 끝난 뒤 닫을 수 있음';
        /** 실행 중(true): 실행 취소 보임·닫기 잠김 / 끝(false): 실행 취소 숨김·닫기 풀림(바닥 닫기 = 주 버튼) */
        function lock(running) {
            root.querySelectorAll('[data-rl-cancel]').forEach(b => { b.hidden = !running; b.disabled = false; });
            root.querySelectorAll('[data-rl-close]').forEach(b => {
                b.disabled = running;
                if (b.classList.contains('btn-close')) return;
                if (running) { b.title = LOCK_TIP; b.classList.replace('btn-primary', 'btn-outline-secondary'); }
                else { b.removeAttribute('title'); b.classList.replace('btn-outline-secondary', 'btn-primary'); }
            });
        }
        function wipe() {
            st.lines = []; st.n = 0; st.bads = 0; st.text = ''; st.miss = 0; st.timed = null;
            box.innerHTML = ''; box.classList.remove('rl-timed'); newBtn.hidden = true; setFollow(true); foot();
        }

        const api = {
            reset({ total = 0, units: us, meta } = {}) {
                wipe();
                st.done = 0; st.total = total || (us ? us.length : 0);
                st.started = Date.now();
                clearInterval(st.timer); st.timer = setInterval(tick, 1000); tick();
                const ew = q('[data-rl-elwrap]'); if (ew) ew.hidden = false;
                setState('tw-badge-info tw-badge-run', '실행 중');
                q('[data-rl-bar]').classList.remove('done');
                if (view === 'split') {
                    buildList(us || []);
                    const dl = q('[data-rl-meta]');
                    dl.hidden = !(meta && meta.length);
                    dl.innerHTML = (meta || []).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v || '-')}</dd>`).join('');
                    api.progress({ done: 0, total: st.total, ok: 0, fail: 0 });
                } else api.step('');
                lock(true);
            },
            /** 서버 로그 문자열 한 줄 */
            push(raw) { const l = parse(raw); if (l) api.add(l); return l; },
            /** 이미 나뉜 줄 */
            add(l) {
                l = Object.assign({ time: now(), ip: '', kind: 'sys', msg: '', indent: 0 }, l);
                if (view === 'split' && l.ip) {
                    l.unit = byKey.get(l.ip) || addUnit({ key: l.ip });
                    if (opts.result === 'line' && (l.kind === 'ok' || l.kind === 'fail')) setUnit(l.unit, l.kind);
                    else if (l.unit.st === 'wait') setUnit(l.unit, 'run');
                }
                append([l]);
            },
            clear() { wipe(); },
            text(chunk, reset) {
                if (reset) wipe();
                if (chunk) append(String(chunk).replace(/\n$/, '').split('\n').map(parseText));
                else if (!st.lines.length) empty();
            },
            setText(full) {
                full = String(full ?? '').replace(/\s+$/, '');
                if (full === st.text) { if (!full && !box.firstChild) empty(); return; }
                const more = st.text && full.startsWith(st.text + '\n');
                api.text(more ? full.slice(st.text.length + 1) : full, !more);
                st.text = full;
            },
            step(text, pct) {
                set('[data-rl-now]', text || '실시간 로그');
                const w = q('[data-rl-barwrap]');
                if (!w) return;
                w.hidden = pct == null;
                if (pct != null) { w.querySelector('.ok').style.width = `${Math.max(0, Math.min(pct, 100))}%`; w.setAttribute('aria-valuenow', pct); }
            },
            unit(key, s) { const u = byKey.get(String(key).trim()); if (u && UNIT[s]) setUnit(u, s); },
            counts() { return { ok: units.filter(u => u.st === 'ok').length, fail: units.filter(u => u.st === 'fail').length }; },
            /** ok·fail 을 모르면 생략 → 성공·실패 배지는 숨기고 완료 수만 보인다 */
            progress({ done, total, ok, fail }) {
                if (typeof total === 'number' && total > 0) st.total = total;
                if (typeof done === 'number') st.done = Math.max(st.done, Math.min(done, st.total || done));
                const t = st.total || 0, known = typeof ok === 'number' && typeof fail === 'number';
                set('[data-rl-done]', st.done); set('[data-rl-total]', t);
                const stats = q('[data-rl-stats]'); if (stats) stats.hidden = !known;
                if (known) { set('[data-rl-ok]', ok); set('[data-rl-fail]', fail); set('[data-rl-wait]', Math.max(t - ok - fail, 0)); }
                if (view !== 'split' || !t) return;
                const okW = Math.min((known ? ok : st.done) / t * 100, 100);
                q('[data-rl-bar] .ok').style.width = `${okW}%`;
                q('[data-rl-bar] .fail').style.width = `${Math.min(known ? fail / t * 100 : 0, 100 - okW)}%`;
            },
            /** 끝: state = done(초록) | warn(일부 실패) | fail | cancel. 두 번 불리면 나중 상태가 이긴다 */
            finish(state = 'done', text) {
                if (st.timer) { clearInterval(st.timer); st.timer = null; tick(); }
                const map = { done: ['tw-badge-ok', '완료'], warn: ['tw-badge-warn', '완료'], fail: ['tw-badge-fail', '실패'], cancel: ['', '취소됨'] };
                const [cls, def] = map[state] || map.done;
                setState(cls, text || def);
                q('[data-rl-bar]').classList.toggle('done', state === 'done');
                units.filter(u => u.st === 'wait' || u.st === 'run').forEach(u => { u.st = 'skip'; paintUnit(u, state === 'cancel' ? '취소됨' : '결과를 받지 못함'); });
                lock(false);
            },
            lock,
            get lines() { return st.lines; }
        };
        if (view === 'split') buildList([]);
        return api;
    }

    window.TwRunLog = { create, parse, parseText };
})();
