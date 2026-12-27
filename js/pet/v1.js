/* nav 빈 칸 고양이 v1 (2026-12-27) — 메뉴와 오른쪽 ? 사이 빈 칸에 사는 픽셀 고양이
 *
 * ★ 켜고 끄기·털색: 사용자 칩 메뉴의 '고양이' 줄(pref v1). 기본은 끔. 값은 tw_pref 쿠키 p= 로 모든 TW 서비스 공통
 * ★ 본체: pixel-pet(MIT, js/vendor/pixel-pet/<PP_VER>/, 손대지 않은 원본) — ES 모듈이라 고양이를 켠 사람만 import() 로 받음
 * ★ 크기: 기본 한 칸 4px(128×72) 은 nav(58px)보다 커서 한 칸 1.5px(48×27)로 줄인 같은 고양이(2026-12-27 사용자 결정 '가장 작게')
 * ★ 말풍선: 라이브러리 문구가 중국어뿐 → 그리는 캔버스에서 한국어로 바꿔 그림. 표에 없는 한자 문구는 그리지 않음
 * ★ 안 나오는 곳: 로그인 전(칩 없음)·992px 미만(휴대폰)·빈 칸이 120px 미만·사용 팁 시연 화면(고양이 항목 시연은 예외)
 * ★ 소리·자동 장난감·오른쪽 클릭 메뉴·입력할 때 반응은 끔(업무 화면)
 */
(function (global) {
    'use strict';
    if ((global.TW_HELP_STAGE && !global.TW_HELP_PET) || global.TwPet) {   // 사용 팁 시연은 고양이 항목(TW_HELP_PET)에서만
        return;
    }

    var PP_VER = '0.1.7';
    var me = document.currentScript;
    var BASE = me && me.src ? me.src.replace(/js\/pet\/v1\.js.*$/, '') : 'https://yklovett.github.io/common/';
    var PP_URL = BASE + 'js/vendor/pixel-pet/' + PP_VER + '/index.js';
    var MIN_W = 120, WIDE = '(min-width: 992px)';

    // ── 말풍선 한국어 ──────────────────────────────────
    var KO = {
        '✦ 抖抖~': '✦ 털털~', '不关我事': '내 알 바 아냥', '亲近 +1 ♥': '친해짐 +1 ♥', '伸懒腰': '기지개', '俯瞰…': '내려다봄…',
        '再推一点…': '조금만 더…', '冲!': '돌격!', '冲刺!': '전력 질주!', '冷战中': '삐짐', '凝视…': '빤히…', '别吵…': '조용히 해…',
        '加速!': '가속!', '反击!': '반격!', '后脚挠耳': '뒷발로 긁긁', '吓你!': '놀랐지!', '吸溜…': '할짝…', '呼~': '후~', '呼…': '후…',
        '呼噜…': '그르릉…', '命中!': '명중!', '咔咔咔': '깍깍깍', '咕噜~': '꼬르륵~', '咚!': '쿵!', '哈——欠': '하~암', '哈气!': '하악!',
        '哗啦!': '와르르!', '哼': '흥', '啊…': '에…', '啊…啊…': '에…에…', '啪!': '탁!', '啪叽!': '철퍼덕!', '喂': '주기', '喵?': '냥?',
        '喵~': '냥~', '喵呜…': '냐옹…', '喵喵讨食': '밥 달라냥', '喵拳!': '냥냥펀치!', '嗅嗅': '킁킁', '嚼嚼': '냠냠', '困意+1': '졸음+1',
        '围栏': '울타리', '够不着…': '안 닿아…', '够了…': '그만…', '奶牛猫': '턱시도', '好感+1': '호감+1', '好高!': '높다!', '完美!': '완벽!',
        '完美落地': '완벽 착지', '容器底部': '바닥', '对空咔咔': '허공에 깍깍', '小木棒': '막대', '小纸团': '종이 뭉치', '小鱼干': '생선포',
        '屏幕底部': '바닥', '已上线': '출근함', '干饭!': '밥이다!', '平台': '발판', '开饭?': '밥?', '张望…': '두리번…', '强行理毛': '괜히 그루밍',
        '怒!': '화남!', '惊!': '깜짝!', '戳!': '콕!', '手贱拍桌': '책상 툭툭', '扑!': '덮쳐!', '扑空…': '놓쳤다…', '打喷嚏': '재채기',
        '打大哈欠': '크게 하품', '打招呼': '인사', '打瞌睡': '꾸벅꾸벅', '打量…': '살펴봄…', '扔': '던지기', '抓到了!': '잡았다!',
        '抓隐形虫': '투명 벌레 사냥', '拍飞!': '툭!', '挠挠~': '긁긁~', '探头…': '빼꼼…', '推开!': '밀어!', '揣手趴着': '식빵 자세',
        '摇晃': '흔들', '撒花!': '축하!', '无视…': '무시…', '晒猫饼': '햇볕 쬐기', '暴击!': '크리티컬!', '暴击?!': '크리티컬?!', '暴走!': '폭주!',
        '梦见小鱼干': '생선 꿈…', '死要面子': '체면 차림', '毛线球': '털실', '水杯': '컵', '求关注': '봐 줘', '洗脸中': '세수 중',
        '消气': '화 풀림', '深夜模式': '야간 모드', '炸毛!': '바짝!', '点头…': '꾸벅…', '猫步落地': '사뿐 착지', '甩毛抖身': '털 털기',
        '疾走!': '질주!', '盖章认领': '내 거 찜', '盯…': '빤히…', '眨…': '깜빡…', '眩晕…': '어질…', '瞥一眼': '힐끗', '稳!': '착지!',
        '空中': '공중', '突发神经': '우다다', '突发跑酷': '우다다', '端坐发呆': '멍', '纸箱': '상자', '纸箱!': '상자다!', '罐罐呢': '캔은?',
        '翻肚皮': '배 보여 주기', '舒服~': '좋다~', '舔毛洗脸': '그루밍', '舔舔': '할짝할짝', '虚空索敌': '허공 사냥', '蜷成毛球': '동그랗게',
        '装作无事': '아무 일 없었다', '警觉!': '경계!', '试探': '툭툭', '试探光标': '커서 툭툭', '贴近…': '살금…', '跳回踏板': '다시 점프',
        '踩奶': '꾹꾹이', '踩踩~': '꾹꾹~', '蹭蹭': '부비부비', '边缘探头': '빼꼼', '锁定!': '조준!', '闲逛巡逻': '순찰', '阿嚏!': '에취!',
        '露肚皮': '배 보여 줌', '饱食+1': '배부름+1', '饿…': '배고파…', '饿了喵': '배고프다냥', '驱逐!': '저리 가!', '高冷傲娇': '새침'
    };
    var HAN = /[\u3400-\u9fff]/;

    function ko(t) {
        t = String(t);
        if (Object.prototype.hasOwnProperty.call(KO, t)) {
            return KO[t];
        }
        return HAN.test(t) ? null : t;
    }

    function koreanize(zone) {
        var cv = zone.querySelector('.pp-fx-canvas');
        if (cv && !cv.twKo) {
            cv.twKo = true;
            var cx = cv.getContext('2d'), fill = cx.fillText.bind(cx), stroke = cx.strokeText.bind(cx);
            cx.fillText = function (t, x, y, m) {
                t = ko(t);
                if (t != null) {
                    if (m === undefined) { fill(t, x, y); } else { fill(t, x, y, m); }
                }
            };
            cx.strokeText = function (t, x, y, m) {
                t = ko(t);
                if (t != null) {
                    if (m === undefined) { stroke(t, x, y); } else { stroke(t, x, y, m); }
                }
            };
        }
        var fix = function () {
            zone.querySelectorAll('[aria-label]').forEach(function (e) {
                if (HAN.test(e.getAttribute('aria-label'))) {
                    e.setAttribute('aria-label', '고양이 — 쓰다듬기, 끌어서 옮기기');
                }
            });
        };
        fix();
        if (!zone.twKoMo && global.MutationObserver) {
            zone.twKoMo = new MutationObserver(fix);
            zone.twKoMo.observe(zone, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-label'] });
        }
    }

    // ── 빈 칸 찾기: 왼쪽 메뉴 오른쪽 끝 ~ 오른쪽 묶음(? · 사용자 칩) 왼쪽 끝 ─────
    var nav = null, zone = null, pet = null, skin = 'off', lib = null, loading = null;

    function rightEdge(navRect) {
        var x = navRect.right;
        nav.querySelectorAll('.tw-help, .tw-user, .navbar-nav.ms-auto, .ms-auto').forEach(function (e) {
            var r = e.getBoundingClientRect();
            if (r.width && r.left > navRect.left + navRect.width / 3 && r.left < x) {
                x = r.left;
            }
        });
        return x;
    }

    function leftEdge(navRect, limit) {
        var x = navRect.left;
        nav.querySelectorAll('.navbar-brand, .nav-link, .dropdown-toggle, .navbar-text').forEach(function (e) {
            if (e.closest('.tw-pet-zone, .tw-help, .tw-user')) {
                return;
            }
            var r = e.getBoundingClientRect();
            if (r.width && r.right <= limit && r.right > x) {
                x = r.right;
            }
        });
        return x;
    }

    function place() {
        if (!zone) {
            return false;
        }
        var nr = nav.getBoundingClientRect();
        var r = rightEdge(nr) - 24, l = leftEdge(nr, r) + 24;
        var ok = global.matchMedia(WIDE).matches && r - l >= MIN_W;
        zone.hidden = !ok;
        if (ok) {
            zone.style.left = Math.round(l - nr.left) + 'px';
            zone.style.width = Math.round(r - l) + 'px';
        }
        return ok;
    }

    function ensureZone() {
        if (zone) {
            return true;
        }
        nav = document.querySelector('nav.navbar');
        if (!nav || !nav.querySelector('.tw-user')) {
            return false;
        }
        zone = document.createElement('div');
        zone.className = 'tw-pet-zone';
        nav.appendChild(zone);
        var t = null;
        var again = function () {
            clearTimeout(t);
            t = setTimeout(function () {
                var was = !zone.hidden;
                if (place() !== was) {
                    sync();
                }
            }, 150);
        };
        global.addEventListener('resize', again);
        if (global.ResizeObserver) {
            new ResizeObserver(again).observe(nav);
        }
        return true;
    }

    // ── 켜고 끄기 ─────────────────────────────────────
    function load() {
        if (!loading) {
            loading = import(PP_URL).then(function (m) {
                lib = m;
                return m;
            }, function (e) {
                console.warn('[tw-pet] 고양이를 불러오지 못했습니다', e);
                loading = null;
                throw e;
            });
        }
        return loading;
    }

    function stop() {
        if (pet) {
            try { pet.destroy(); } catch (e) { /* 무시 */ }
            pet = null;
        }
    }

    function sync() {
        if (skin === 'off' || !ensureZone() || !place()) {
            stop();
            return;
        }
        if (pet) {
            pet.setSkin(skin);
            return;
        }
        load().then(function (m) {
            if (pet || skin === 'off' || zone.hidden) {
                return;
            }
            var cat = Object.assign({}, m.getPetSpecies('cat'), { id: 'tw-cat', pixelSize: 1.5 });
            pet = m.createPet({
                petId: 'tw-nav-cat', container: zone, species: cat, skin: skin,
                sound: false, propDrop: { enabled: false }, contextMenu: false, watchTyping: false,
                zIndex: 1   // 기본 1000 이면 열린 nav 드롭다운 위로 올라옴
            });
            koreanize(zone);
        }, function () { /* 위에서 알림 */ });
    }

    function setSkin(v) {
        skin = v || 'off';
        sync();
    }

    document.addEventListener('tw:pref', function (e) {
        if (e.detail && e.detail.pet !== undefined && e.detail.pet !== skin) {
            setSkin(e.detail.pet);
        }
    });

    function start() {
        var p = global.TwPref && global.TwPref.get ? global.TwPref.get() : null;
        skin = p && p.pet ? p.pet : 'off';
        if (skin === 'off') {
            return;
        }
        if (ensureZone()) {
            sync();
            return;
        }
        // 사용자 칩은 nav v1 이 /api/me 응답 뒤 그린다 → 생기면 시작. 10초 안에 안 생기면 그만
        if (global.MutationObserver) {
            var mo = new MutationObserver(function () {
                if (ensureZone()) {
                    mo.disconnect();
                    sync();
                }
            });
            mo.observe(document.documentElement, { childList: true, subtree: true });
            setTimeout(function () { mo.disconnect(); }, 10000);
        }
    }

    global.TwPet = { set: setSkin, get: function () { return skin; } };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start);
    } else {
        start();
    }
})(window);
