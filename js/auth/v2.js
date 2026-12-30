/* 사내 서비스 공통 로그인·비밀번호 카드 v2 (2026-12-30) — css/auth/v2.css 와 함께. 구조는 그 파일 머리말
 *
 *   비밀번호 칸(.tw-auth-in 안 input[type=password])에 눈 버튼을 넣는다
 *   새 비밀번호 양식: input[data-tw-new-pw] · input[data-tw-new-pw2] · .tw-auth-rules(네 칸) · .tw-auth-same · .tw-auth-go
 *     → 규칙·일치 표시, 둘 다 맞을 때만 버튼을 켠다. 최종 검사는 서버(tw_auth.validate_password)
 *   아래 안내 문구(.tw-auth-notes)·비밀번호 찾기 머리 안내(.tw-auth-sub): 모든 서비스 공통이라 여기 NOTES·FORGOT_SUB 가 정본
 *     — 템플릿에 적힌 글은 이 문구로 바뀐다(2026-12-30)
 *   화면에 있는 카드는 저절로 처리. 나중에 만든 카드(모달)는 TwAuthCard.init(카드 요소)
 *   ★ 규칙(6자 이상·영문·숫자·특수문자)은 tw_auth.validate_password·js/security.js 와 같게 유지
 */
(function (global) {
    'use strict';
    if (global.TwAuthCard) {
        return;
    }
    var RULES = [
        ['6자 이상', function (v) { return v.length >= 6; }],
        ['영문', function (v) { return /[a-zA-Z]/.test(v); }],
        ['숫자', function (v) { return /\d/.test(v); }],
        ['특수문자', function (v) { return /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(v); }]
    ];
    var NOTES = ['ID는 ERP 계정명과 동일합니다', '비밀번호는 모든 TW 서비스가 함께 사용합니다'];
    var FORGOT_SUB = '이메일로 재설정 링크를 보내 드립니다.';
    var EYE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8M1.173 8a13 13 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5s3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5s-3.879-1.168-5.168-2.457A13 13 0 0 1 1.172 8z"/><path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0"/>';
    var SLASH = '<path d="M13.646 14.354l-12-12 .708-.708 12 12z"/>';

    function valid(v) {
        return RULES.every(function (r) { return r[1](v); });
    }

    function eye(input) {
        var box = input.parentElement, btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tw-auth-eye';
        function show(on) {
            input.type = on ? 'text' : 'password';
            btn.innerHTML = EYE + (on ? SLASH : '') + '</svg>';
            btn.setAttribute('aria-label', on ? '비밀번호 숨기기' : '비밀번호 보기');
        }
        show(false);
        btn.addEventListener('click', function () { show(input.type === 'password'); });
        box.classList.add('has-eye');
        box.appendChild(btn);
        return show;
    }

    function init(card) {
        var form = card.querySelector('.tw-auth-bd');
        if (!form || form._twAuth) {
            return;
        }
        form._twAuth = true;
        var notes = form.querySelector('.tw-auth-notes');
        if (notes) {
            notes.innerHTML = NOTES.map(function (t) { return '<li>' + t + '</li>'; }).join('');
            notes.classList.add('on');
        }
        if (form.id === 'forgotPasswordForm') {
            card.querySelector('.tw-auth-sub').textContent = FORGOT_SUB;
            card.classList.add('on');
        }
        var eyes = Array.prototype.map.call(form.querySelectorAll('.tw-auth-in > input[type="password"]'), eye);
        // 보낼 때는 다시 가린다 — 브라우저 비밀번호 저장이 동작하고, 화면에 남지 않게
        form.addEventListener('submit', function () { eyes.forEach(function (show) { show(false); }); }, true);

        var pw = form.querySelector('[data-tw-new-pw]'), again = form.querySelector('[data-tw-new-pw2]');
        if (!pw || !again) {
            return;
        }
        var rules = form.querySelectorAll('.tw-auth-rules > div'), same = form.querySelector('.tw-auth-same');
        var go = form.querySelector('.tw-auth-go');
        function paint() {
            var v = pw.value, eq = again.value === v, show = !!again.value && again.value.length >= v.length;
            RULES.forEach(function (r, i) { rules[i].classList.toggle('met', r[1](v)); });
            same.textContent = !show ? '' : eq ? '일치합니다.' : '새 비밀번호와 다릅니다.';
            same.classList.toggle('met', show && eq);
            go.disabled = !!form._twBusy || !(valid(v) && eq);      // _twBusy: 모달이 저장하는 동안
        }
        form.addEventListener('input', paint);
        global.addEventListener('pageshow', paint);                 // 뒤로 가기로 돌아와 값이 남아 있을 때
        paint();
    }

    function start() {
        document.querySelectorAll('.tw-auth-card').forEach(init);
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start);
    } else {
        start();
    }
    global.TwAuthCard = {
        init: init, valid: valid,
        rulesHtml: function () {
            return '<div class="tw-auth-rules">' + RULES.map(function (r) { return '<div>' + r[0] + '</div>'; }).join('') + '</div>';
        }
    };
})(window);
