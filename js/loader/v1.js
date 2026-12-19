/* 사내 서비스 공통 자산 로더 v1 — 서비스 base.html 에 공통 CSS/JS 태그를 하나씩 적는 대신 이 파일이 대신 적는다
 *
 * 왜: 공통 파일을 고칠 때마다 서비스 20여 곳의 `?v=` 를 올리고 재배포해야 했다. 이제 아래 VERSION 한 곳만 올리면
 *     모든 서비스가 다음 로드(Pages 캐시 약 10분 뒤)부터 새 파일을 받는다. 서비스 재배포 없음
 *
 * 사용 — 세 군데에 한 줄씩, 모두 defer·async 없이(파싱 중에 그 자리에 태그를 적어 순서·깜박임 방지를 지금과 같게 유지)
 *   <head>
 *     ...서비스 기본 CSS(공통 테마가 덮을 것)...
 *     <script src="https://yklovett.github.io/common/js/loader/v1.js" data-part="head"></script>
 *     ...서비스 보정 CSS(공통 테마를 덮을 것: theme.css·dark.css 등)...
 *     <script src="https://yklovett.github.io/common/js/loader/v1.js" data-part="pref"></script>
 *   </head>
 *   <body> ... 본문 ...
 *     <script src="https://yklovett.github.io/common/js/loader/v1.js" data-part="body"></script>
 *     ...서비스 JS(utils.js 등)...
 *   </body>
 *
 * 부분
 *   head : Bootstrap·아이콘 CSS, 서비스 드롭다운·테마·토스트·확인창·부품·페이징·nav CSS
 *   pref : 사용자 글꼴·테마 CSS(맨 마지막), nav·pref JS(첫 그리기 전 실행)
 *   body : Bootstrap JS, 토스트·확인창·부품·페이징 JS
 *   화면 일부에서만 쓰는 것(엑셀·코드블록·실시간 로그·로그인 화면 auth)은 범위 밖 — 쓰는 템플릿이 직접 넣는다
 *
 * ★ 깨질 수 있는 변경(파일 이름·순서 변경, 부분 구성 변경)은 v2 를 새로 만들고 서비스별로 옮긴다. v1 은 하위 호환 수정만
 * ★ document.write 는 파싱 중 동기 실행에서만 동작한다 — defer·async·동적 삽입으로 부르면 아무것도 적지 않고 콘솔 경고만 남긴다
 */
(function () {
    'use strict';

    // 공통 파일을 고쳤으면 이 값만 올린다(날짜+영문 한 글자). 모든 파일 주소 뒤에 ?v= 로 붙어 브라우저 캐시를 갱신한다
    var VERSION = '20261219a';
    var BASE = 'https://yklovett.github.io/common/';
    var CDN = 'https://cdn.jsdelivr.net/npm/';

    var PARTS = {
        head: [
            CDN + 'bootstrap@5.3.3/dist/css/bootstrap.min.css',
            CDN + 'bootstrap-icons@1.11.3/font/bootstrap-icons.min.css',
            BASE + 'css/dropdown.css',
            BASE + 'css/theme/v1.css',
            BASE + 'css/toast/v1.css',
            BASE + 'css/confirm/v1.css',
            BASE + 'css/ui/v1.css',
            BASE + 'css/pager/v1.css',
            BASE + 'css/nav/v1.css'
        ],
        pref: [
            BASE + 'css/pref/v1.css',
            BASE + 'js/nav/v1.js',
            BASE + 'js/pref/v1.js'
        ],
        body: [
            CDN + 'bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js',
            BASE + 'js/toast/v1.js',
            BASE + 'js/confirm/v1.js',
            BASE + 'js/ui/v1.js',
            BASE + 'js/pager/v1.js'
        ]
    };

    var me = document.currentScript;
    var part = me && me.getAttribute('data-part');
    var list = PARTS[part];
    if (!list) {
        console.warn('[tw-loader] data-part 는 head·pref·body 중 하나여야 합니다:', part);
        return;
    }
    if (!me || me.async || me.defer || document.readyState !== 'loading') {
        console.warn('[tw-loader] defer·async 없이 파싱 중에 불러야 합니다(data-part=' + part + ')');
        return;
    }

    var html = list.map(function (url) {
        // 공통 파일에만 버전을 붙인다(CDN 은 주소에 판이 들어 있음)
        var src = url.indexOf(BASE) === 0 ? url + '?v=' + VERSION : url;
        return /\.css$/.test(url)
            ? '<link rel="stylesheet" href="' + src + '">'
            : '<script src="' + src + '"><\/script>';
    }).join('');
    document.write(html);
})();
