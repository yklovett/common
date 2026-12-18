/* 사내 서비스 공통 실시간 로그 + 진행 요약 v1 — css/runlog/v1.css 와 함께 쓴다(ui v1 의 tw-badge·TwToast 사용)
 *   2026-12-10 server 명령 실행 진행 모달 A안(밝은 로그, 한 줄 = 시간·IP·상태 배지·메시지)으로 시작
 *
 * 마크업(모달 안):
 *   [data-rl-state]                      머리 상태 배지(실행 중 / 완료 / 실패)
 *   .rl-sum                              진행 요약(없으면 로그만)
 *     [data-rl-done] [data-rl-total]     완료 수 / 전체
 *     [data-rl-ok] [data-rl-fail] [data-rl-wait]   성공·실패·대기 배지 숫자(배지 묶음 [data-rl-stats])
 *     [data-rl-elapsed]                  경과 시간
 *     .rl-bar > .ok + .fail              진행 바
 *   .rl-head                             로그 제목 줄
 *     [data-rl-follow]                   자동 스크롤 체크박스
 *     [data-rl-mode="summary|detail"]    요약/상세 전환
 *     [data-rl-copy]                     로그 복사
 *   [data-rl-box]                        로그 상자
 *   [data-rl-cancel]                     (선택) 실행 취소 버튼 — 실행 중에만 보임(btn-outline-danger me-auto)
 *   [data-rl-close]                      (선택) 닫기 버튼·머리 X — 실행 중 잠김, 끝나면 풀림(바닥 닫기는 btn-primary 로)
 *                                        모달에 data-bs-backdrop="static" data-bs-keyboard="false" 를 같이 두면
 *                                        실행 중 바깥 클릭·Esc 로도 닫히지 않는다(2026-12-18 일반 모달 .tw-modal 2-A안)
 *
 * const rl = TwRunLog.create(modalEl);                    // IP 없는 로그는 TwRunLog.create(el, { ip: false })
 *                                                          // 요약 보기에서 메시지를 한 줄로 자르기(…), 상세는 전체: { clamp: true }
 * rl.reset({ total }); rl.push('[12:00:01] [10.0.0.1] ✅ 성공 - ok');   // 서버가 보내는 문자열 그대로
 * rl.add({ time, ip, kind: 'ok'|'fail'|'run'|'warn'|'err'|'sys', msg }); // 이미 나뉜 값
 * rl.progress({ done, total, ok, fail }); rl.finish('done'|'fail'|'cancel', '문구');
 * reset() 은 [data-rl-cancel] 보임·[data-rl-close] 잠금, finish() 는 취소 숨김·닫기 풀림(성공·실패·취소 모두)
 * rl.lock(false) 로 직접 풀 수도 있다(시작 전에 실패해 finish 를 부르지 않을 때)
 */
(function () {
    const BADGE = {
        ok: '<span class="tw-badge tw-badge-ok">성공</span>',
        fail: '<span class="tw-badge tw-badge-fail">실패</span>',
        run: '<span class="tw-badge tw-badge-info tw-badge-run">실행</span>',
        warn: '<span class="tw-badge tw-badge-warn">경고</span>'
    };
    const LEAD_ICON = /^(?:✅|✔️|✔︎|✔|❌|⚠️|⚠|📢|🔚|🚨|ℹ️)\s*/u;
    const pad = n => String(n).padStart(2, '0');
    const now = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    /** 서버가 보내는 로그 문자열 → 줄 객체 (표시하지 않을 줄은 null) */
    function parse(raw) {
        let s = String(raw ?? '');
        let time = '';
        let m = s.match(/^\[(?:\d{4}-\d{2}-\d{2} )?(\d{1,2}:\d{2}:\d{2})\]\s?/);
        if (m) { time = m[1]; s = s.slice(m[0].length); }
        const body = s.trim();
        if (!body || /^[-=─]{5,}$/.test(body) || /^PROGRESS:/.test(body) || body === 'STREAM_END') return null;

        let ip = '';
        m = s.match(/^\s*\[([^\]]+)\]\s*/);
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
            const r = msg.match(/^(?:전송\s*)?(성공|실패|예외 발생)\s*(?:[-:]\s*)?/);
            if (r) {
                if (kind === 'sys') kind = r[1] === '성공' ? 'ok' : 'fail';
                msg = (r[1] === '예외 발생' ? '예외 발생: ' : '') + msg.slice(r[0].length);
            }
        }
        // 끝 집계("성공: 4대, 실패: 2대")는 안내 줄 그대로
        if (kind === 'sys' && /(실패|오류|ERROR|Error|예외)/.test(msg) && !/^성공\s*:\s*\d+/.test(msg)) kind = 'err';
        return { time: time || now(), ip, kind, msg, indent };
    }

    // 요약 보기에서 보일 줄(예전 규칙: 완료·실패·오류·성공 + 시작)
    const important = l => l.kind !== 'sys' || /(완료|실패|오류|성공|시작|ERROR|SUCCESS)/.test(l.msg);

    function lineHtml(l, noIp) {
        const ind = l.indent ? ` style="--rl-ind:${Math.min(l.indent, 12)}"` : '';
        const msg = esc(l.msg) || '<span class="rl-dim">-</span>';
        if (!l.ip && !BADGE[l.kind]) {
            return `<div class="rl-ln rl-sys${l.kind === 'err' ? ' rl-err' : ''}"><span class="rl-t">${esc(l.time)}</span><span class="rl-msg"${ind}>${msg}</span></div>`;
        }
        const ip = noIp ? '' : `<span class="rl-ip">${esc(l.ip) || '<span class="rl-dim">-</span>'}</span>`;
        return `<div class="rl-ln rl-${l.kind}"><span class="rl-t">${esc(l.time)}</span>${ip}${BADGE[l.kind] || '<span></span>'}<span class="rl-msg"${ind}>${msg}</span></div>`;
    }

    function create(root, opts = {}) {
        const q = sel => root.querySelector(sel);
        const box = q('[data-rl-box]');
        const follow = q('[data-rl-follow]');
        const st = { lines: [], mode: opts.mode || 'summary', follow: true, started: 0, timer: null, done: 0, total: 0 };
        const noIp = opts.ip === false;   // IP 없는 로그(그룹 업데이트 등) → 시간·상태·메시지 3열
        if (box && noIp) box.classList.add('rl-noip');
        // 요약 = 한 줄(…), 상세 = 전체
        const applyClamp = () => { if (box) box.classList.toggle('rl-clamp', !!opts.clamp && st.mode === 'summary'); };
        applyClamp();
        const html = l => lineHtml(l, noIp);

        const scroll = () => { if (st.follow && box) box.scrollTop = box.scrollHeight; };
        const visible = l => st.mode === 'detail' || important(l);
        function redraw() {
            if (!box) return;
            box.innerHTML = st.lines.filter(visible).map(html).join('');
            scroll();
        }

        root.querySelectorAll('[data-rl-mode]').forEach(b => b.addEventListener('click', () => {
            st.mode = b.dataset.rlMode;
            root.querySelectorAll('[data-rl-mode]').forEach(x => x.classList.toggle('active', x === b));
            applyClamp();
            redraw();
        }));
        if (follow) follow.addEventListener('change', () => { st.follow = follow.checked; scroll(); });
        // 사람이 위로 올렸을 때만 따라가기를 멈춘다(줄이 연달아 붙는 동안의 스크롤 이벤트로 풀리지 않게)
        let prevTop = 0;
        if (box) box.addEventListener('scroll', () => {
            const top = box.scrollTop;
            const atBottom = box.scrollHeight - top - box.clientHeight < 8;
            let next = st.follow;
            if (top < prevTop - 2 && !atBottom) next = false;
            else if (atBottom) next = true;
            prevTop = top;
            if (st.follow !== next) { st.follow = next; if (follow) follow.checked = next; }
        });
        const copyBtn = q('[data-rl-copy]');
        if (copyBtn) copyBtn.addEventListener('click', async () => {
            const text = st.lines.map(l => [l.time, l.ip, { ok: '성공', fail: '실패', warn: '경고', run: '실행' }[l.kind] || '', l.msg]
                .filter(Boolean).join(' ')).join('\n');
            const toast = window.TwToast;
            try {
                await navigator.clipboard.writeText(text);
                if (toast) toast.success('로그를 복사했습니다.');
            } catch (e) {
                if (toast) toast.error('로그를 복사하지 못했습니다.');
            }
        });

        function tick() {
            const el = q('[data-rl-elapsed]');
            if (!el || !st.started) return;
            const s = Math.floor((Date.now() - st.started) / 1000);
            el.textContent = `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
        }
        function setState(cls, text) {
            const el = q('[data-rl-state]');
            if (!el) return;
            el.className = `tw-badge ${cls}`;
            el.textContent = text;
            el.hidden = false;
        }
        const set = (sel, v) => { const el = q(sel); if (el) el.textContent = v; };
        const LOCK_TIP = '실행 중에는 닫을 수 없음 — 실행 취소 또는 끝난 뒤 닫기';
        /** 실행 중(true): 실행 취소 보임·닫기 잠김 / 끝(false): 실행 취소 숨김·닫기 풀림(바닥 닫기 = 주 버튼) */
        function lock(running) {
            root.querySelectorAll('[data-rl-cancel]').forEach(b => { b.hidden = !running; b.disabled = false; });
            root.querySelectorAll('[data-rl-close]').forEach(b => {
                b.disabled = running;
                if (b.classList.contains('btn-close')) return;
                if (running) {
                    if (!b.dataset.rlTip) b.dataset.rlTip = b.getAttribute('title') || '';
                    b.title = LOCK_TIP;
                    b.classList.replace('btn-primary', 'btn-outline-secondary');
                } else {
                    if (b.dataset.rlTip) b.title = b.dataset.rlTip; else b.removeAttribute('title');
                    delete b.dataset.rlTip;
                    b.classList.replace('btn-outline-secondary', 'btn-primary');
                }
            });
        }

        const api = {
            reset({ total = 0 } = {}) {
                st.lines = []; st.done = 0; st.total = total; st.follow = true;
                if (follow) follow.checked = true;
                if (box) box.innerHTML = '';
                st.started = Date.now();
                clearInterval(st.timer); st.timer = setInterval(tick, 1000); tick();
                setState('tw-badge-info tw-badge-run', '실행 중');
                const bar = q('.rl-bar'); if (bar) bar.classList.remove('done');
                api.progress({ done: 0, total, ok: 0, fail: 0 });
                lock(true);
            },
            /** 서버 로그 문자열 한 줄 */
            push(raw) { const l = parse(raw); if (l) api.add(l); return l; },
            /** 이미 나뉜 줄 */
            add(l) {
                l = Object.assign({ time: now(), ip: '', kind: 'sys', msg: '', indent: 0 }, l);
                st.lines.push(l);
                if (box && visible(l)) { box.insertAdjacentHTML('beforeend', html(l)); scroll(); }
            },
            clear() { st.lines = []; if (box) box.innerHTML = ''; },
            /** ok·fail 을 모르면 생략 → 성공·실패 배지는 숨기고 완료 수만 보인다 */
            progress({ done, total, ok, fail }) {
                if (typeof total === 'number' && total > 0) st.total = total;
                if (typeof done === 'number') st.done = Math.max(st.done, Math.min(done, st.total || done));
                const t = st.total || 0;
                set('[data-rl-done]', st.done);
                set('[data-rl-total]', t);
                const known = typeof ok === 'number' && typeof fail === 'number';
                const stats = q('[data-rl-stats]');
                if (stats) stats.hidden = !known;
                if (known) { set('[data-rl-ok]', ok); set('[data-rl-fail]', fail); set('[data-rl-wait]', Math.max(t - ok - fail, 0)); }
                const bar = q('.rl-bar');
                if (bar && t > 0) {
                    const okW = known ? ok / t * 100 : st.done / t * 100;
                    const failW = known ? fail / t * 100 : 0;
                    bar.querySelector('.ok').style.width = `${Math.min(okW, 100)}%`;
                    bar.querySelector('.fail').style.width = `${Math.min(failW, 100 - okW)}%`;
                }
            },
            /** 끝: state = done(초록) | warn(일부 실패) | fail | cancel */
            finish(state = 'done', text) {
                // 두 번 불리면 나중 상태가 이긴다(예: '작업 완료' 줄 → 결과 집계로 일부 실패 표시)
                if (st.timer) { clearInterval(st.timer); st.timer = null; tick(); }
                const map = { done: ['tw-badge-ok', '완료'], warn: ['tw-badge-warn', '완료'], fail: ['tw-badge-fail', '실패'], cancel: ['', '취소됨'] };
                const [cls, def] = map[state] || map.done;
                setState(cls, text || def);
                const bar = q('.rl-bar'); if (bar) bar.classList.toggle('done', state !== 'fail');
                lock(false);
            },
            lock,
            get lines() { return st.lines; }
        };
        return api;
    }

    window.TwRunLog = { create, parse };
})();
