/* 사내 서비스 공통 비밀번호 변경 v1 (2026-12-30) — 이름 메뉴 머리글 오른쪽 '비밀번호 변경' 버튼 + 모달
 *
 * 로더(js/loader/v1.js)의 pref 부분이 css/password/v1.css·js/password/v1.js 를 넣는다 → 서비스 수정 없음
 *
 * ★ 저장: admin POST /api/me/password {current_password, new_password} (SSO 쿠키로 본인 확인). 답 {ok} 또는 {error, field}
 *     바꾸면 이전 로그인은 모두 끝나고, 이 브라우저만 답에 실린 새 쿠키로 유지된다
 * ★ 모양·눈 버튼·규칙 네 칸·일치 표시는 로그인·재설정 화면과 같은 카드 css|js/auth/v2(TwAuthCard) — 여기서 따로 만들지 않는다
 * ★ 안 나오는 곳: 로그인 전(이름 메뉴 없음). 사용 팁 시연(TW_HELP_STAGE)은 버튼만 보이고 누르면 무반응
 */
(function (global) {
    'use strict';
    if (global.TwPassword) {
        return;
    }
    var API = 'https://admin.telcoware.com/api/me/password';

    function field(name, label, hint, auto, attr, extra) {
        return '<div class="tw-auth-f"><label class="form-label" for="twPw_' + name + '">' + label + '</label><div class="tw-auth-in">' +
            '<input type="password" class="form-control" id="twPw_' + name + '" data-tw-field="' + name + '" placeholder="' + hint +
            '" autocomplete="' + auto + '" maxlength="128" ' + attr + '></div>' + (extra || '') + '</div>';
    }

    function html() {
        return '<div class="modal-dialog modal-dialog-centered"><div class="modal-content tw-auth-card">' +
            '<div class="tw-auth-hd"><div><h2 class="tw-auth-title" id="twPwTitle">비밀번호 변경</h2>' +
            '<p class="tw-auth-sub">모든 TW 서비스에 적용되며,<br>다른 PC·브라우저에서 다시 로그인해야 합니다.</p></div></div>' +
            '<button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="닫기"></button>' +
            '<form class="tw-auth-bd" novalidate>' +
            '<input type="text" name="username" autocomplete="username" hidden>' +      // 비밀번호 관리 프로그램이 어느 계정인지 알게
            '<div class="tw-pw-cur">' + field('current_password', '현재 비밀번호', '현재 비밀번호', 'current-password', '') + '</div>' +
            field('new_password', '새 비밀번호', '새 비밀번호', 'new-password', 'data-tw-new-pw', global.TwAuthCard.rulesHtml()) +
            field('confirm_password', '새 비밀번호 확인', '한 번 더 입력', 'new-password', 'data-tw-new-pw2',
                '<div class="tw-auth-same" aria-live="polite"></div>') +
            '<button type="submit" class="btn btn-primary tw-auth-go">비밀번호 변경</button>' +
            '</form></div></div>';
    }

    function open() {
        if (document.getElementById('twPwModal') || !(global.bootstrap && global.bootstrap.Modal) || !global.TwAuthCard) {
            return;
        }
        var modal = document.createElement('div');
        modal.className = 'modal fade';
        modal.id = 'twPwModal';
        modal.tabIndex = -1;
        modal.setAttribute('aria-labelledby', 'twPwTitle');
        modal.setAttribute('data-tw-guard', '');        // 입력하던 중 닫으면 확인(공통 ui v1)
        modal.innerHTML = html();
        document.body.appendChild(modal);

        var form = modal.querySelector('form'), btn = modal.querySelector('.tw-auth-go');
        var cur = modal.querySelector('#twPw_current_password'), pw = modal.querySelector('#twPw_new_password');
        var again = modal.querySelector('#twPw_confirm_password'), same = modal.querySelector('.tw-auth-same');
        global.TwAuthCard.init(modal.querySelector('.tw-auth-card'));
        var uid = document.querySelector('nav.navbar .tw-user-menu .tw-user-id');
        form.username.value = uid ? uid.textContent : '';

        function fail(el, msg) {
            if (el === again) {
                same.textContent = '';
            }
            if (global.TwField) {
                global.TwField.error(el, msg);
            } else {
                el.focus();
                global.TwToast && global.TwToast.error(msg);
            }
        }

        function check() {
            var ok = true, bad = function (el, msg) { ok = false; fail(el, msg); };
            if (!cur.value) {
                bad(cur, '현재 비밀번호를 입력해 주세요.');
            }
            if (!global.TwAuthCard.valid(pw.value)) {
                bad(pw, '6자 이상이며 영문·숫자·특수문자를 모두 넣어 주세요.');
            } else if (pw.value === cur.value) {
                bad(pw, '현재 비밀번호와 다른 비밀번호를 입력해 주세요.');
            }
            if (!again.value) {
                bad(again, '새 비밀번호를 한 번 더 입력해 주세요.');
            } else if (again.value !== pw.value) {
                bad(again, '새 비밀번호와 다릅니다.');
            }
            return ok;
        }

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            if (btn.disabled) {
                return;
            }
            if (global.TwField) {
                global.TwField.clear(form);
            }
            if (!check()) {
                return;
            }
            form._twBusy = btn.disabled = true;
            btn.textContent = '변경 중…';
            fetch(API, {
                method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ current_password: cur.value, new_password: pw.value })
            }).then(function (r) {
                return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok && d.ok, d: d }; });
            }, function () {
                return { ok: false, d: { error: '서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.' } };
            }).then(function (r) {
                form._twBusy = btn.disabled = false;
                btn.textContent = '비밀번호 변경';
                if (r.ok) {
                    form.reset();                       // 저장한 뒤 닫을 때 '입력 중' 확인이 뜨지 않게
                    global.bootstrap.Modal.getInstance(modal).hide();
                    global.TwToast && global.TwToast.success('비밀번호를 변경했습니다.' + (r.d.relogin ? ' 다시 로그인해 주세요.' : ''));
                    return;
                }
                var el = r.d.field === 'current_password' ? cur : r.d.field === 'new_password' ? pw : null;
                var msg = r.d.error || '비밀번호를 변경하지 못했습니다. 잠시 후 다시 시도해 주세요.';
                if (el) {
                    fail(el, msg);
                } else {
                    global.TwToast && global.TwToast.error(msg);
                }
            });
        });
        modal.addEventListener('shown.bs.modal', function () { cur.focus(); });
        modal.addEventListener('hidden.bs.modal', function () {     // 입력한 값이 화면에 남지 않게 통째로 지움
            global.bootstrap.Modal.getInstance(modal).dispose();
            modal.remove();
        });
        new global.bootstrap.Modal(modal).show();
    }

    // 이름 메뉴는 nav v1 이 /api/me 응답 뒤 그린다 → 생기면 머리글 오른쪽에 버튼을 넣는다
    function addButton() {
        var head = document.querySelector('nav.navbar .tw-user-menu .dropdown-header');
        if (!head || head.querySelector('.tw-pw-btn')) {
            return !!head;
        }
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tw-pw-btn';
        btn.innerHTML = '<i class="bi bi-key" aria-hidden="true"></i>비밀번호 변경';
        if (!global.TW_HELP_STAGE) {
            btn.addEventListener('click', open);
        }
        head.classList.add('tw-pw-head');
        head.appendChild(btn);
        return true;
    }

    function init() {
        if (addButton() || !global.MutationObserver) {
            return;
        }
        var nav = document.querySelector('nav.navbar');
        if (nav) {
            var mo = new MutationObserver(function () {
                if (addButton()) {
                    mo.disconnect();
                }
            });
            mo.observe(nav, { childList: true, subtree: true });
        }
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    global.TwPassword = { open: open };
})(window);
