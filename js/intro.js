/**
 * 인트로 애니메이션 스크립트 — 스캔 리빌
 * 붉은 빛줄기가 좌→우로 지나가며 로고가 드러남(약 1.1초). 본문을 가리는 배경 없음
 * 세션당 1회(sessionStorage 'intro_animation_shown' — qpkg intro_guard.js 가 같은 키를 씀)
 * 움직임은 transform·opacity 만 — 화면이 데이터를 그리느라 바빠도 끊기지 않게(2026-12-30, css/intro.css 참고)
 * 로고는 SVG 경로를 내장(서비스 /static/telcoware.svg 불필요, 첫 접속에 이미지 로드 지연 없음)
 */

(function () {
    'use strict';

    // 세션 스토리지 키
    const INTRO_SHOWN_KEY = 'intro_animation_shown';

    // telcoware.svg 경로(viewBox 0 0 177.7 25)
    const LOGO_PATHS = [
        'M0.8,0.8L0,5.9h5.1L2.2,24.2h6.1l2.9-18.3h5.1l0.8-5.2H0.8z',
        'M19.6,0.8l-3.7,23.4h13.4l0.8-5.2h-7.3l0.6-4h6.9l0.8-5.2h-6.9l0.6-3.9h7.3L33,0.8L19.6,0.8z',
        'M36.5,0.8l-3.7,23.4h13.5l0.8-5.2h-7.4l2.9-18.3H36.5z',
        'M66.7,8.6C65.7,7,63.8,6,61.8,6.1c-3.7,0.1-6.8,2.8-7.3,6.5c-0.6,3.7,1.5,6.4,5.3,6.4c2.1-0.1,4.2-1,5.6-2.5l-1.2,7.3c-1.8,0.6-3.7,1-5.6,1.1c-6.2,0-11.8-4.6-10.6-12.3c1.1-6.6,6.2-12.4,14.3-12.4c1.9,0,3.7,0.4,5.4,1.2L66.7,8.6z',
        'M107,0.5l-7.7,17.8L97.5,0.8h-4.8c2.8,3.6,4.3,8,4.3,12.5c0,3.7-0.7,7.4-2.1,10.9h5.3c0.2-0.5,7-16.4,7-16.4s2.5,15.8,2.6,16.5h3.2c0.2-0.5,12.3-23.5,12.3-23.5h-4.2l-8.6,17.4l-2.6-17.7H107z',
        'M131.7,0.7L118,24.2h4.3l3.2-5.4h9.6l1.2,5.4h4.5l-5.7-23.5H131.7z M134.5,16h-7.6l0.3-0.7l5.2-9.6L134.5,16z',
        'M146.6,0.8l-4.1,23.4h4.1l1.8-9.9h0.7l4.8,9.9h5.1L153.4,14l0.6-0.1c3.1-0.6,5.5-3,6-6.1c0.1-0.5,0.1-1,0.1-1.5c0-1.2-0.3-2.5-1-3.5c-1.1-1.3-3.2-2-6.1-2L146.6,0.8z M149,11.5l1.3-7.9h1.1c1.4,0,3.1,0.1,4,1.2c0.6,1,0.8,2.1,0.5,3.2c-0.6,3.6-3.6,4-5.8,4h-1.2L149,11.5z',
        'M165.2,0.8l-4.1,23.4h12.4l0.5-3.1h-8.3l1.3-7.7h8l0.5-3.1h-8l1.1-6.5h8.3l0.5-3.1L165.2,0.8z',
        'M91.6,3.4c1,2.9,0.9,6-0.3,8.8c-1.9,4.4-6.3,7.3-11.1,7.1c-4-0.1-6.3-3.1-5.7-7.1c0.8-3.6,4-6.1,7.6-6.2c3-0.1,5.5,2.2,5.7,5.2c0,0.3,0,0.7,0,1c-0.1,0.5-0.2,1-0.4,1.5c2.1-1.4,3.4-3.6,3.5-6.1C91.3,3.3,88.5,0,83,0c-8.1,0-13.8,5.4-14.9,12.1C66.9,19.6,72,25.6,79.8,25c6.3-0.3,11.8-4.6,13.6-10.7C94.6,9.8,93.7,5.8,91.6,3.4'
    ];

    /**
     * 인트로 애니메이션 표시
     */
    function showIntroAnimation() {
        // 이미 이 세션에서 애니메이션을 본 경우 건너뛰기
        if (sessionStorage.getItem(INTRO_SHOWN_KEY)) {
            return;
        }

        // 애니메이션 표시 플래그 설정
        sessionStorage.setItem(INTRO_SHOWN_KEY, 'true');

        // OS '동작 줄이기' 설정 시 생략
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }

        const NS = 'http://www.w3.org/2000/svg';

        // 인트로 오버레이 컨테이너
        const introOverlay = document.createElement('div');
        introOverlay.id = 'intro-overlay';

        const stage = document.createElement('div');
        stage.className = 'intro-stage';

        // 로고(SVG 내장)
        const logo = document.createElementNS(NS, 'svg');
        logo.setAttribute('viewBox', '0 0 177.7 25');
        logo.setAttribute('class', 'intro-logo');
        logo.setAttribute('role', 'img');
        logo.setAttribute('aria-label', 'TELCOWARE');
        LOGO_PATHS.forEach(function (d) {
            const path = document.createElementNS(NS, 'path');
            path.setAttribute('d', d);
            logo.appendChild(path);
        });

        // 빛줄기
        const beam = document.createElement('div');
        beam.className = 'intro-beam';

        // 자르는 창(clip)과 로고를 서로 반대로 밀어, 로고는 제자리에서 왼쪽부터 드러난다
        const clip = document.createElement('div');
        clip.className = 'intro-clip';
        clip.appendChild(logo);

        stage.appendChild(clip);
        stage.appendChild(beam);
        introOverlay.appendChild(stage);
        document.body.appendChild(introOverlay);

        // 0.85초 후 퇴장(0.24초) → 제거
        setTimeout(function () {
            introOverlay.classList.add('exit');
            setTimeout(function () {
                introOverlay.remove();
            }, 260);
        }, 850);
    }

    /**
     * DOM 로드 완료 시 애니메이션 실행
     */
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', showIntroAnimation);
    } else {
        showIntroAnimation();
    }
})();
