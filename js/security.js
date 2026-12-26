/**
 * 공통 보안 기능 모듈
 * 여러 사이트에서 재사용 가능
 */

// ==================== 비밀번호 보안 규칙 ====================

/**
 * 비밀번호 보안 규칙 검증
 * @param {string} password - 검증할 비밀번호
 * @returns {boolean} - 보안 규칙 충족 여부
 */
function validatePasswordStrength(password) {
    // 최소 6자 이상
    if (password.length < 6) return false;

    // 영문, 숫자, 특수문자 모두 포함
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);

    return hasLetter && hasNumber && hasSpecial;
}

/**
 * 비밀번호 요구사항 표시 업데이트
 * @param {string} password - 입력된 비밀번호
 * @param {Object} requirementIds - 요구사항 요소들의 ID 객체
 */
function updatePasswordRequirements(password, requirementIds) {
    const requirements = {
        length: password.length >= 6,
        letter: /[a-zA-Z]/.test(password),
        number: /\d/.test(password),
        special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
    };

    // 요구사항 표시 업데이트
    Object.keys(requirements).forEach(key => {
        const elementId = requirementIds[key];
        if (elementId && document.getElementById(elementId)) {
            document.getElementById(elementId).className =
                `requirement ${requirements[key] ? 'met' : 'not-met'}`;
        }
    });

    // 비밀번호 강도 표시
    updatePasswordStrength(password, requirements);
}

/**
 * 비밀번호 강도 표시 업데이트
 * @param {string} password - 입력된 비밀번호
 * @param {Object} requirements - 충족된 요구사항 객체
 */
function updatePasswordStrength(password, requirements) {
    const strengthBar = document.getElementById('strength-bar');
    if (!strengthBar) return;

    const metCount = Object.values(requirements).filter(Boolean).length;

    let strength = 'weak';
    let width = '25%';

    if (metCount === 4 && password.length >= 8) {
        strength = 'strong';
        width = '100%';
    } else if (metCount >= 3) {
        strength = 'medium';
        width = '66%';
    } else if (metCount >= 2) {
        strength = 'weak';
        width = '33%';
    }

    strengthBar.className = `strength-bar strength-${strength}`;
    strengthBar.style.width = width;
}

// ==================== 로그인 실패 지연시간 ====================

let loginAttempts = 0;
let isLocked = false;
let lockoutTimer = null;
let countdownInterval = null;

/**
 * 로컬 스토리지에서 로그인 시도 횟수와 잠금 상태 복원
 */
function restoreLoginState() {
    const savedAttempts = localStorage.getItem('loginAttempts');
    const savedLockTime = localStorage.getItem('lockoutTime');

    if (savedAttempts) {
        loginAttempts = parseInt(savedAttempts);
    }

    if (savedLockTime) {
        const lockTime = parseInt(savedLockTime);
        const now = Date.now();
        const remainingTime = lockTime - now;

        if (remainingTime > 0) {
            // 아직 잠금 상태인 경우
            isLocked = true;
            startLockout(remainingTime);
        } else {
            // 잠금 시간이 지난 경우
            localStorage.removeItem('lockoutTime');
            localStorage.removeItem('loginAttempts');
            loginAttempts = 0;
            isLocked = false;
        }
    }
}

/**
 * 로그인 실패 처리
 */
/**
 * 사용자 알림 — 공통 토스트(TwToast)가 로드돼 있으면 토스트, 아니면 기존 alert
 */
function notifyUser(type, message) {
    if (window.TwToast) TwToast.show(type, message);
    else alert(message);
}

function handleLoginFailure() {
    loginAttempts++;
    localStorage.setItem('loginAttempts', loginAttempts.toString());

    if (loginAttempts >= 5) {
        // 5번 실패 시 5분 잠금
        const lockoutDuration = 5 * 60 * 1000; // 5분
        const lockoutTime = Date.now() + lockoutDuration;
        localStorage.setItem('lockoutTime', lockoutTime.toString());

        isLocked = true;
        startLockout(lockoutDuration);

        notifyUser('error', `로그인에 ${loginAttempts}번 실패해 5분 동안 로그인할 수 없습니다.`);
    } else if (loginAttempts >= 3) {
        // 3번 실패 시 1분 잠금
        const lockoutDuration = 1 * 60 * 1000; // 1분
        const lockoutTime = Date.now() + lockoutDuration;
        localStorage.setItem('lockoutTime', lockoutTime.toString());

        isLocked = true;
        startLockout(lockoutDuration);

        notifyUser('warning', `로그인에 ${loginAttempts}번 실패해 1분 동안 로그인할 수 없습니다.`);
    }
}

/**
 * 로그인 잠금 시작
 * @param {number} duration - 잠금 지속 시간 (밀리초)
 */
function startLockout(duration) {
    const loginForm = document.getElementById('loginForm');
    const submitBtn = document.getElementById('submitBtn');
    const countdownDiv = document.getElementById('countdownTimer');
    const attemptsWarning = document.getElementById('attemptsWarning');

    if (!loginForm || !submitBtn) return;

    // 폼 비활성화
    loginForm.classList.add('login-disabled');
    submitBtn.disabled = true;

    // 경고 메시지 표시
    if (attemptsWarning) {
        attemptsWarning.style.display = 'block';
        attemptsWarning.textContent = `로그인 ${loginAttempts}번 실패 (5번부터는 5분 동안 로그인 불가)`;
    }

    // 카운트다운 시작
    if (countdownDiv) {
        countdownDiv.style.display = 'block';

        let remainingTime = Math.ceil(duration / 1000);

        countdownInterval = setInterval(() => {
            remainingTime--;

            if (remainingTime <= 0) {
                // 잠금 해제
                clearInterval(countdownInterval);
                unlockLogin();
            } else {
                // 카운트다운 표시
                const minutes = Math.floor(remainingTime / 60);
                const seconds = remainingTime % 60;
                countdownDiv.textContent = `다시 로그인할 수 있을 때까지 ${minutes}:${seconds.toString().padStart(2, '0')}`;
            }
        }, 1000);
    }
}

/**
 * 로그인 잠금 해제
 */
function unlockLogin() {
    const loginForm = document.getElementById('loginForm');
    const submitBtn = document.getElementById('submitBtn');
    const countdownDiv = document.getElementById('countdownTimer');
    const attemptsWarning = document.getElementById('attemptsWarning');

    if (!loginForm || !submitBtn) return;

    // 폼 활성화
    loginForm.classList.remove('login-disabled');
    submitBtn.disabled = false;

    // 메시지 숨기기
    if (countdownDiv) countdownDiv.style.display = 'none';
    if (attemptsWarning) attemptsWarning.style.display = 'none';

    // 상태 초기화
    isLocked = false;
    localStorage.removeItem('lockoutTime');
}

/**
 * 로그인 폼 검증
 * @param {Event} event - 폼 제출 이벤트
 * @returns {boolean} - 검증 통과 여부
 */
function validateLoginForm(event) {
    if (isLocked) {
        event.preventDefault();
        notifyUser('warning', '로그인에 여러 번 실패해 잠시 로그인할 수 없습니다. 화면에 표시된 시간이 지난 뒤 다시 시도해 주세요.');
        return false;
    }

    const userid = document.getElementById('userid');
    const userpw = document.getElementById('userpw');

    if (!userid || !userpw) return true;

    if (!userid.value.trim() || !userpw.value.trim()) {
        notifyUser('warning', 'ID와 비밀번호를 모두 입력해 주세요.');
        var empty = !userid.value.trim() ? userid : userpw;
        if (window.TwMotion) TwMotion.shake(empty); else empty.focus();
        return false;
    }

    return true;
}

/**
 * 로그인 성공 시 호출할 함수
 */
function onLoginSuccess() {
    // 로그인 성공 시 시도 횟수 초기화
    loginAttempts = 0;
    localStorage.removeItem('loginAttempts');
    localStorage.removeItem('lockoutTime');
}

/**
 * 로그인 실패 시 호출할 함수
 */
function onLoginFailure() {
    handleLoginFailure();
}

/**
 * 로그인 요청 자체가 실패했을 때(서버 중단·네트워크 오류) 호출할 함수 (2026-12-18)
 * 비밀번호 오류가 아니므로 실패 횟수·잠금에 넣지 않고, 연결 문제라는 것만 알린다
 */
function onLoginNetworkError(error) {
    notifyUser('error', '서버에 연결하지 못했습니다. 네트워크 상태를 확인하거나 잠시 후 다시 시도해 주세요.');
}

// ==================== 초기화 ====================

/**
 * 보안 기능 초기화
 */
function initializeSecurity() {
    // 로그인 상태 복원
    restoreLoginState();

    // 로그인 폼 이벤트 리스너 등록
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function (event) {
            if (!validateLoginForm(event)) {
                return;
            }
        });
    }
}

// DOM 로드 완료 시 자동 초기화
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeSecurity);
} else {
    initializeSecurity();
}