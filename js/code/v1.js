/* 사내 서비스 공통 코드블록 v1 (css/code/v1.css) — 2026-12-18
 * <pre class="tw-code" data-lang=… data-title=… data-host=… data-lines data-head="none" data-user="root">내용</pre>
 * 페이지가 열리면 자동 적용. JS 로 넣은 블록은 TwCode.apply(부모요소), 내용 교체는 TwCode.set(pre, 텍스트)
 * 구문 색은 highlight.js 11.10(CDN)을 처음 필요할 때 한 번만 불러옴 — 실패해도 글자는 그대로 보임 */
(function () {
    'use strict';
    var HLJS = 'https://cdn.jsdelivr.net/npm/@highlightjs/cdn-assets@11.10.0/highlight.min.js';
    var NAMES = { bash: 'Bash', sh: 'Bash', shell: '셸', yaml: 'YAML', yml: 'YAML', json: 'JSON', python: 'Python', py: 'Python',
        sql: 'SQL', go: 'Go', java: 'Java', javascript: 'JavaScript', js: 'JavaScript', ini: 'INI', xml: 'XML', html: 'HTML',
        c: 'C', cpp: 'C++', dockerfile: 'Dockerfile', diff: 'Diff', log: '로그', text: '텍스트' };
    var ICONS = { shell: 'bi-terminal', log: 'bi-journal-text', text: 'bi-file-earmark-text' };
    var NO_HL = { shell: 1, log: 1, text: 1, '': 1 };
    var hlPromise = null;

    function loadHljs() {
        if (window.hljs) return Promise.resolve(window.hljs);
        if (hlPromise) return hlPromise;
        hlPromise = new Promise(function (ok) {
            var s = document.createElement('script');
            s.src = HLJS; s.async = true;
            s.onload = function () { ok(window.hljs || null); };
            s.onerror = function () { ok(null); };
            document.head.appendChild(s);
        });
        return hlPromise;
    }
    function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function hl(lang, text) {
        var h = window.hljs;
        if (h && lang && h.getLanguage(lang)) { try { return h.highlight(text, { language: lang, ignoreIllegals: true }).value; } catch (e) { /* 아래로 */ } }
        return esc(text);
    }
    function trimText(t) { return String(t == null ? '' : t).replace(/^\s*\n/, '').replace(/\s+$/, ''); }

    // 셸: "$ " 명령, "# " 주석, 나머지 출력. 명령 줄이 \ 로 끝나면 다음 줄도 같은 명령(프롬프트 없이 이어 보이고 함께 복사)
    function renderShell(text) {
        var more = false;
        return text.split('\n').map(function (l) {
            var cont = more, cmd = cont || /^\$ ?/.test(l);
            more = cmd && /\\$/.test(l);
            if (cmd) return '<span class="tw-ln tw-cmd' + (cont ? ' tw-cont' : '') + '">' + hl('bash', cont ? l : l.replace(/^\$ ?/, '')) + '</span>';
            if (/^#( |$)/.test(l)) return '<span class="tw-ln tw-cmt">' + esc(l) + '</span>';
            return '<span class="tw-ln tw-out">' + (esc(l) || ' ') + '</span>';
        }).join('');
    }
    // 로그: 앞 시각 흐리게, 완료·실패·주의 낱말 색
    var T_RE = /^(\s*\[?(?:\d{4}-\d{2}-\d{2}[ T])?\d{2}:\d{2}(?::\d{2}(?:[.,]\d+)?)?\]?)/;
    var OK_RE = /(완료|성공|정상|\bOK\b|\bSUCCESS\b|\bPASS(?:ED)?\b)/g;
    var ERR_RE = /(실패|오류|에러|\bERROR\b|\bFAIL(?:ED|URE)?\b|\bFATAL\b|Traceback)/g;
    var WARN_RE = /(주의|경고|\bWARN(?:ING)?\b)/g;
    function renderLog(text) {
        return text.split('\n').map(function (l) {
            var m = l.match(T_RE), head = '', body = l;
            if (m) { head = '<span class="tw-log-t">' + esc(m[1]) + '</span>'; body = l.slice(m[1].length); }
            body = esc(body).replace(ERR_RE, '<span class="tw-log-err">$1</span>')
                .replace(WARN_RE, '<span class="tw-log-warn">$1</span>').replace(OK_RE, '<span class="tw-log-ok">$1</span>');
            return '<span class="tw-ln">' + head + body + (l ? '' : ' ') + '</span>';
        }).join('');
    }
    function renderLines(html) {
        // 구문 색 span 이 줄을 넘는 경우를 위해 줄마다 열린 span 을 닫고 다시 엶
        var open = [], out = [];
        html.split('\n').forEach(function (line) {
            var pre = open.join('');
            line.replace(/<span[^>]*>|<\/span>/g, function (tag) { if (tag[1] === '/') open.pop(); else open.push(tag); return tag; });
            out.push('<span class="tw-ln">' + pre + (line || ' ') + new Array(open.length + 1).join('</span>') + '</span>');
        });
        return out.join('');
    }

    function paint(pre) {
        var lang = (pre.dataset.lang || 'text').toLowerCase();
        var text = pre._twText;
        var html;
        if (lang === 'shell') html = renderShell(text);
        else if (lang === 'log') html = renderLog(text);
        else {
            html = NO_HL[lang] ? esc(text) : hl(lang, text);
            if (pre.hasAttribute('data-lines')) html = renderLines(html);
        }
        pre.innerHTML = html;
        if (!NO_HL[lang] && !window.hljs) loadHljs().then(function (h) { if (h) paint(pre); });
        if (lang === 'shell' && !window.hljs) loadHljs().then(function (h) { if (h) paint(pre); });
    }

    function copyText(pre) {
        if (pre.dataset.lang === 'shell') {
            return Array.prototype.map.call(pre.querySelectorAll('.tw-cmd'), function (e) { return e.textContent; }).join('\n');
        }
        return pre._twText;
    }
    function doCopy(btn, pre) {
        var t = copyText(pre);
        var done = function () {
            var h = btn.innerHTML; btn.classList.add('is-ok'); btn.innerHTML = '<i class="bi bi-check2"></i>복사됨';
            setTimeout(function () { btn.classList.remove('is-ok'); btn.innerHTML = h; }, 1200);
        };
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(done, done);
        else {
            var ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
            document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) { /* 무시 */ }
            ta.remove(); done();
        }
    }
    function btn(icon, label, title) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'tw-code-btn'; b.title = title;
        b.innerHTML = '<i class="bi ' + icon + '"></i>' + (label ? label : '');
        return b;
    }

    function enhance(pre) {
        if (pre.classList.contains('is-ready')) return;
        var lang = (pre.dataset.lang || 'text').toLowerCase();
        pre._twText = trimText(pre.textContent);
        var box = document.createElement('div');
        box.className = 'tw-code-box';
        if (lang === 'shell' && pre.dataset.user === 'root') box.classList.add('is-root');
        if (pre.hasAttribute('data-lines') && lang !== 'shell' && lang !== 'log') box.classList.add('has-lines');
        if (pre.hasAttribute('data-tall')) box.classList.add('is-tall');
        pre.parentNode.insertBefore(box, pre);
        var copyB = btn('bi-copy', lang === 'shell' ? '명령 복사' : '복사', lang === 'shell' ? '명령 줄만 복사' : '복사');
        copyB.addEventListener('click', function () { doCopy(copyB, pre); });
        if (pre.dataset.head === 'none') {
            box.classList.add('no-head');
            box.appendChild(copyB);
        } else {
            var head = document.createElement('div'); head.className = 'tw-code-head';
            var title = pre.dataset.name || NAMES[lang] || lang.toUpperCase();
            head.innerHTML = '<i class="bi ' + (ICONS[lang] || 'bi-file-earmark-code') + '"></i><span class="tw-code-lang">' + esc(title) + '</span>' +
                (pre.dataset.title || pre.dataset.host ? '<span class="tw-code-host">' + esc(pre.dataset.title || pre.dataset.host) + '</span>' : '') +
                '<span class="tw-code-sp"></span>';
            if (lang === 'log' || pre.hasAttribute('data-wrap-btn')) {
                var w = btn('bi-text-wrap', '', '줄바꿈');
                w.addEventListener('click', function () { box.classList.toggle('is-wrap'); w.classList.toggle('is-on'); });
                head.appendChild(w);
            }
            head.appendChild(copyB);
            box.appendChild(head);
        }
        box.appendChild(pre);
        pre.classList.add('is-ready');
        paint(pre);
    }

    function apply(root) {
        (root || document).querySelectorAll('pre.tw-code:not(.is-ready)').forEach(enhance);
    }
    function set(pre, text, opts) {
        if (!pre.classList.contains('is-ready')) { pre.textContent = text; enhance(pre); return; }
        var atBottom = pre.scrollHeight - pre.scrollTop - pre.clientHeight < 8;
        pre._twText = trimText(text);
        paint(pre);
        if ((opts && opts.follow) || atBottom) pre.scrollTop = pre.scrollHeight;
    }

    window.TwCode = { apply: apply, set: set };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { apply(); });
    else apply();
})();
