/* مدرب الكورة — طبقة الوضوح: شريط "الخطوة الجاية" + نافبار واضح + الجرايد + المساعدة */
(function () {
    'use strict';
    if (window.__uxBoot) return;
    window.__uxBoot = true;

    var SAVE_KEY = 'fm-save.v3';
    var SEEN_KEY = 'ux-seen-v1';

    function $(sel, root) { return (root || document).querySelector(sel); }
    function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
    function txt(el) { return el ? (el.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
    function getSave() {
        try { var raw = localStorage.getItem(SAVE_KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
    }
    function clickBtn(label) {
        var list = $$('#root button').filter(function (b) { return txt(b).indexOf(label) >= 0; });
        if (list.length) { list[0].click(); return true; }
        return false;
    }
    function reactTab(i) {
        var btns = $$('.fm-nav .fm-navbtn');
        if (btns[i]) { btns[i].click(); return true; }
        return false;
    }
    function activeTab() {
        var btns = $$('.fm-nav .fm-navbtn');
        for (var i = 0; i < btns.length; i++) { if (btns[i].classList.contains('is-on')) return i; }
        return -1;
    }

    /* ---------- العناصر ---------- */
    var bar = document.createElement('div');
    bar.className = 'ux-step';
    bar.style.display = 'none';

    var nav = document.createElement('nav');
    nav.className = 'ux-nav';
    nav.style.display = 'none';

    var sheet = document.createElement('div');
    sheet.className = 'ux-sheet';
    sheet.style.display = 'none';

    var liveBtn = document.createElement('button');
    liveBtn.type = 'button';
    liveBtn.className = 'ux-live';
    liveBtn.innerHTML = '🎮 العب بإيدك';
    liveBtn.addEventListener('click', function () {
        var me = txt($('.fm-topname')) || 'فريقك';
        var opp = opponent() || 'المنافس';
        location.href = 'live.html?home=' + encodeURIComponent(me) + '&opp=' + encodeURIComponent(opp);
    });
    function mount() {
        if (!liveBtn.isConnected) document.body.appendChild(liveBtn);
        if (!bar.isConnected) document.body.appendChild(bar);
        if (!nav.isConnected) document.body.appendChild(nav);
        if (!sheet.isConnected) document.body.appendChild(sheet);
    }

    var TABS = [
        { key: 'home', tab: 0, icon: '⌂', label: 'الرئيسية' },
        { key: 'match', tab: 1, icon: '⚽', label: 'الماتش' },
        { key: 'team', tab: 2, icon: '👕', label: 'الفريق' },
        { key: 'news', icon: '📰', label: 'الجرايد' },
        { key: 'table', tab: 3, icon: '📊', label: 'الجدول' },
        { key: 'more', tab: 4, icon: '⋯', label: 'المزيد' }
    ];

    var navButtons = {};
    function buildNav() {
        nav.innerHTML = '';
        navButtons = {};
        TABS.forEach(function (item) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'ux-navbtn';
            b.innerHTML = '<span class="ux-ico">' + item.icon + '</span><span class="ux-lbl">' + item.label + '</span>';
            b.addEventListener('click', function () {
                closeSheet();
                if (item.key === 'news') { openNews(); return; }
                reactTab(item.tab);
            });
            nav.appendChild(b);
            navButtons[item.key] = b;
        });
    }

    function setActiveTab(key) {
        Object.keys(navButtons).forEach(function (k) {
            navButtons[k].classList.toggle('is-on', k === key);
        });
    }

    /* ---------- الشيتات ---------- */
    function openSheet(title, bodyHTML) {
        sheet.innerHTML =
            '<div class="ux-sheethead">' +
            '<span class="ux-sheettitle">' + title + '</span>' +
            '<button type="button" class="ux-close" aria-label="إغلاق">✕</button>' +
            '</div><div class="ux-sheetbody">' + bodyHTML + '</div>';
        sheet.style.display = 'flex';
        sheet.querySelector('.ux-close').addEventListener('click', closeSheet);
        var body = sheet.querySelector('.ux-sheetbody');
        if (body) body.scrollTop = 0;
    }
    function closeSheet() {
        sheet.style.display = 'none';
        sheet.innerHTML = '';
        try { localStorage.setItem(SEEN_KEY, '1'); } catch (e) {}
        refresh();
    }

    function esc(s) {
        return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function openNews() {
        setActiveTab('news');
        var s = getSave();
        var items = (s && s.news) ? s.news.slice() : [];
        var html = '';
        if (!items.length) {
            html = '<div class="ux-card"><div class="ux-newsb">لسه مفيش أخبار. العب أول ماتش وهتلاقي الجرايد بدأت تتكلم عنك.</div></div>';
        } else {
            html = items.map(function (n) {
                var meta = [];
                if (n.year) meta.push('سنة ' + n.year);
                if (n.season) meta.push('موسم ' + n.season);
                if (n.round) meta.push('الجولة ' + n.round);
                return '<div class="ux-card">' +
                    (meta.length ? '<div class="ux-newsm">' + esc(meta.join(' · ')) + '</div>' : '') +
                    '<div class="ux-newsh">' + esc(n.headline) + '</div>' +
                    '<div class="ux-newsb">' + esc(n.body) + '</div>' +
                    '</div>';
            }).join('');
        }
        openSheet('الجرايد', html);
    }

    function openHelp() {
        var html =
            '<div class="ux-card">' +
            '<div class="ux-newsh">إنت مدرب نادي من الدرجة الرابعة، وهدفك تطلع لفوق لحد الدوري الممتاز.</div>' +
            '<div class="ux-newsb">اللعبة ماشية في دايرة بسيطة، والشريط اللي فوق دايمًا بيقولك الخطوة الجاية.</div>' +
            '</div>' +
            '<div class="ux-card">' +
            '<div class="ux-step-row"><span class="ux-num">1</span><div><div class="ux-newsh">راجع الفريق</div><div class="ux-newsb">تبويب «الفريق»: تشوف اللاعيبة، تختار الخطة (4-3-3 وغيرها) وطريقة اللعب.</div></div></div>' +
            '<div class="ux-step-row"><span class="ux-num">2</span><div><div class="ux-newsh">العب الجولة</div><div class="ux-newsb">تبويب «الماتش»: دوس «ابدأ الماتش»، وشوف الجول والتعليق، وتقدر تعمل تبديلات.</div></div></div>' +
            '<div class="ux-step-row"><span class="ux-num">3</span><div><div class="ux-newsh">بين الجولات</div><div class="ux-newsb">تبويب «المزيد»: انتقالات، فلوس النادي، تدريب، مسيرتك، البطولات.</div></div></div>' +
            '<div class="ux-step-row"><span class="ux-num">4</span><div><div class="ux-newsh">تابع العالم</div><div class="ux-newsb">تبويب «الجرايد»: كل الأخبار اللي بتتحصل عنك وعن باقي الأندية.</div></div></div>' +
            '</div>' +
            '<div class="ux-card"><div class="ux-newsb">الأسعار والتقييمات والميزانيات تقديرية. أسماء الأندية واللاعبين حقيقية على قد المتاح، وأول 30-40 سنة بياناتها أقل.</div></div>';
        openSheet('إزاي تلعب', html + '<button type="button" class="ux-big" id="ux-start">تمام، يلا نلعب</button>');
        var b = sheet.querySelector('#ux-start');
        if (b) b.addEventListener('click', function () { closeSheet(); try { localStorage.setItem(SEEN_KEY, '1'); } catch (e) {} });
    }

    /* ---------- الخطوة الجاية ---------- */
    function opponent() {
        var mine = txt($('.fm-topname'));
        var names = $$('.fm-vsteam').map(function (el) { return txt(el.lastElementChild); }).filter(Boolean);
        for (var i = 0; i < names.length; i++) { if (names[i] && names[i] !== mine) return names[i]; }
        return '';
    }

    function startMatch() {
        if (clickBtn('ابدأ الماتش')) return;
        reactTab(1);
        setTimeout(function () {
            if (!clickBtn('ابدأ الماتش')) { reactTab(1); setTimeout(function () { clickBtn('ابدأ الماتش'); }, 260); }
        }, 260);
    }

    function nextStep(s) {
        var body = txt($('.fm-main'));
        if (s.phase === 'match') {
            if (body.indexOf('نهاية الماتش') >= 0) {
                return { k: 'الماتش خلص', v: 'النتيجة اتسجلت في الجدول', b: 'كمّل', run: function () { clickBtn('كمّل'); } };
            }
            if ($('.fm-halftime')) {
                return { k: 'الاستراحة', v: 'غيّر الخطة لو عايز', b: 'كمّل الشوط', run: function () { clickBtn('استئناف الشوط التاني'); } };
            }
            return { k: 'الماتش شغال', v: 'الماتش ماشي لوحده', b: 'تخطي للنهاية', run: function () { clickBtn('تخطي للنهاية'); } };
        }
        if (s.phase === 'seasonEnd') {
            return { k: 'الموسم خلص', v: 'شوف مركزك وبطولاتك', b: 'شوف النتيجة', run: function () { clickBtn('الموسم الجاي') || clickBtn('كمّل'); } };
        }
        if (s.phase === 'ending') {
            return { k: 'المسيرة خلصت', v: 'وصلت لآخر سنة في اللعبة. شوف السجل والبطولات.', b: 'السجل', run: function () { reactTab(4); } };
        }
        if (s.phase === 'hub') {
            var round = typeof s.round === 'number' ? s.round : 0;
            if (round < 7) {
                var opp = opponent();
                return {
                    k: 'الجولة ' + (round + 1) + ' من 7',
                    v: opp ? ('ضد ' + opp) : 'دورك تلعب الجولة',
                    b: 'ابدأ الماتش',
                    run: startMatch
                };
            }
            return { k: 'الجولة 7 خلصت', v: 'شوف نتيجة الموسم', b: 'شوف النتيجة', run: function () { clickBtn('كمّل') || clickBtn('خلص الموسم'); } };
        }
        return null;
    }

    function renderBar(step) {
        if (!step) { bar.style.display = 'none'; return; }
        bar.style.display = 'flex';
        bar.innerHTML =
            '<button type="button" class="ux-help" aria-label="مساعدة">؟</button>' +
            '<div class="ux-steptxt"><span class="ux-stepk">' + esc(step.k) + '</span><span class="ux-stepv">' + esc(step.v) + '</span></div>' +
            '<button type="button" class="ux-cta">' + esc(step.b) + '</button>';
        bar.querySelector('.ux-help').addEventListener('click', openHelp);
        bar.querySelector('.ux-cta').addEventListener('click', function () {
            try { step.run(); } catch (e) {}
            setTimeout(refresh, 320);
        });
    }

    /* ---------- القياسات ---------- */
    function measure() {
        var root = document.documentElement;
        var top = $('.fm-top');
        var topH = top ? Math.round(top.getBoundingClientRect().bottom) : 0;
        root.style.setProperty('--ux-top', (topH > 0 ? topH : 56) + 'px');
        var barH = bar.style.display === 'none' ? 0 : Math.round(bar.getBoundingClientRect().height);
        root.style.setProperty('--ux-bar-h', barH + 'px');
        var navH = nav.style.display === 'none' ? 0 : Math.round(nav.getBoundingClientRect().height);
        root.style.setProperty('--ux-nav-h', navH + 'px');
    }

    /* ---------- التحديث ---------- */
    var lastKey = '';
    function refresh() {
        mount();
        var s = getSave();
        var hasNav = !!$('.fm-nav');
        var app = $('.fm-app');

        if (!s || !app || !hasNav || s.phase === 'start') {
            bar.style.display = 'none';
            nav.style.display = 'none';
            liveBtn.style.display = 'none';
            measure();
            return;
        }

        nav.style.display = 'grid';
        liveBtn.style.display = sheet.style.display === 'flex' ? 'none' : 'block';
        var idx = activeTab();
        var key = 'none';
        for (var i = 0; i < TABS.length; i++) { if (TABS[i].tab === idx) key = TABS[i].key; }
        if (sheet.style.display === 'flex') key = 'news';
        setActiveTab(key);

        var step = nextStep(s);
        var sig = step ? [step.k, step.v, step.b, idx].join('|') : 'none';
        if (sig !== lastKey) { lastKey = sig; renderBar(step); }
        measure();
    }

    var pending = false;
    function schedule() {
        if (pending) return;
        pending = true;
        setTimeout(function () { pending = false; refresh(); }, 90);
    }

    function boot() {
        buildNav();
        mount();
        refresh();
        var root = document.getElementById('root');
        if (root && window.MutationObserver) {
            new MutationObserver(schedule).observe(root, { childList: true, subtree: true });
        }
        window.addEventListener('resize', function () { measure(); });
        window.addEventListener('orientationchange', function () { setTimeout(measure, 300); });
        setInterval(refresh, 1200);

        var s = getSave();
        var seen = false;
        try { seen = !!localStorage.getItem(SEEN_KEY); } catch (e) {}
        if (s && s.phase && s.phase !== 'start' && !seen) {
            setTimeout(function () { if (!seen) openHelp(); }, 900);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})();

window.__uxToast = function (m) {
    var t = document.getElementById('ux-toast');
    if (!t) { t = document.createElement('div'); t.id = 'ux-toast'; document.body.appendChild(t); }
    t.textContent = m; t.className = 'is-on';
    clearTimeout(window.__uxToastT);
    window.__uxToastT = setTimeout(function () { t.className = ''; }, 3200);
};

setInterval(function () {
    var b = document.querySelector('.ux-live');
    if (!b) return;
    if (document.body.innerText.indexOf('اختار نادي') !== -1) b.style.display = 'none';
}, 400);
