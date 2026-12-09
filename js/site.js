/* =========================================================
   בר שירה דהן – קוד משותף לכל עמודי האתר
   ========================================================= */
document.documentElement.classList.add('js');

/* ---------- קישורי וואטסאפ עם הודעה מוכנה מראש ---------- */
(function () {
    var phone = '972523916024';
    var messages = {
        general: 'היי בר שירה, הגעתי מהאתר ואשמח לשמוע עוד על הטיפול הרגשי',
        teen: 'היי בר שירה, הגעתי מהאתר ואשמח לשמוע על ליווי רגשי לבת שלי',
        women: 'היי בר שירה, הגעתי מהאתר ואשמח לשמוע עוד על טיפול רגשי לנשים'
    };
    document.querySelectorAll('a[data-wa]').forEach(function (a) {
        var text = messages[a.dataset.wa] || messages.general;
        a.href = 'https://wa.me/' + phone + '?text=' + encodeURIComponent(text);
    });
})();

/* ---------- תפריט עליון חכם: נעלם בגלילה למטה, חוזר בגלילה למעלה ---------- */
(function () {
    var header = document.getElementById('siteHeader');
    var nav = document.getElementById('mainNav');
    var toggle = document.getElementById('menuToggle');
    if (!header) return;
    var lastY = window.scrollY;
    var ticking = false;
    var THRESHOLD = 10;   // תזוזה מינימלית בפיקסלים לפני שינוי מצב, מונע הבהובים
    var TOP_ZONE = 80;    // בראש העמוד התפריט תמיד מוצג

    function menuOpen() { return toggle.getAttribute('aria-expanded') === 'true'; }

    function update() {
        var y = Math.max(window.scrollY, 0);
        var delta = y - lastY;
        header.classList.toggle('is-scrolled', y > 10);
        if (y < TOP_ZONE || menuOpen() || header.contains(document.activeElement)) {
            header.classList.remove('is-hidden');
            lastY = y;
        } else if (Math.abs(delta) >= THRESHOLD) {
            header.classList.toggle('is-hidden', delta > 0);
            lastY = y;
        }
        ticking = false;
    }

    window.addEventListener('scroll', function () {
        if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });

    header.addEventListener('focusin', function () { header.classList.remove('is-hidden'); });

    function setMenu(open) {
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'סגירת תפריט' : 'פתיחת תפריט');
        nav.classList.toggle('is-open', open);
        if (open) header.classList.remove('is-hidden');
    }
    toggle.addEventListener('click', function () { setMenu(!menuOpen()); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && menuOpen()) { setMenu(false); toggle.focus(); }
    });
    document.addEventListener('click', function (e) {
        if (menuOpen() && !header.contains(e.target)) setMenu(false);
    });
    window.matchMedia('(min-width: 1100px)').addEventListener('change', function () { setMenu(false); });
})();

/* ---------- הופעה עדינה בגלילה ---------- */
(function () {
    var items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
        items.forEach(function (el) { el.classList.add('appear'); });
        return;
    }
    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add('appear');
                observer.unobserve(entry.target);
            }
        });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { observer.observe(el); });
})();

/* ---------- המלצות: גלילה איטית ורציפה בתוך האייפון ----------
   נעצרת כשמחזיקים/מרחפים/גוללים ידנית וחוזרת אחרי כמה שניות,
   לא פועלת כשהאזור מחוץ למסך, ולא פועלת אצל מי שביקשה להפחית תנועה. */
(function () {
    var chat = document.getElementById('chat');
    if (!chat) return;
    var group = document.getElementById('chatGroup');
    var clone = document.getElementById('chatGroupClone');
    var pauseBtn = document.getElementById('chatPause');
    var label = pauseBtn.querySelector('span');
    var SPEED = 24; // פיקסלים לשנייה

    clone.innerHTML = group.innerHTML;
    clone.querySelectorAll('img').forEach(function (img) { img.alt = ''; });

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var userPaused = reduce;
    var holding = false, inView = false, running = false;
    var pos = 0, last = 0, resumeTimer = null;

    function loopHeight() { return clone.offsetTop - group.offsetTop; }

    function setPaused(p) {
        userPaused = p;
        pauseBtn.setAttribute('aria-pressed', String(p));
        label.textContent = p ? 'הפעלת הגלילה' : 'עצירת הגלילה';
        if (!p) { pos = chat.scrollTop; start(); }
    }

    function frame(t) {
        if (userPaused || holding || !inView) { running = false; last = 0; return; }
        if (last) {
            pos += SPEED * Math.min(t - last, 64) / 1000;
            var h = loopHeight();
            if (h > 0 && pos >= h) pos -= h;
            chat.scrollTop = pos;
        }
        last = t;
        requestAnimationFrame(frame);
    }
    function start() {
        if (running || userPaused || holding || !inView) return;
        running = true; last = 0;
        requestAnimationFrame(frame);
    }

    function hold() { holding = true; clearTimeout(resumeTimer); }
    function release() {
        clearTimeout(resumeTimer);
        resumeTimer = setTimeout(function () {
            holding = false;
            var h = loopHeight();
            if (h > 0 && chat.scrollTop >= h) chat.scrollTop -= h;
            pos = chat.scrollTop;
            start();
        }, 2500);
    }

    ['pointerenter', 'pointerdown', 'touchstart', 'focusin'].forEach(function (ev) { chat.addEventListener(ev, hold, { passive: true }); });
    ['pointerleave', 'touchend', 'focusout'].forEach(function (ev) { chat.addEventListener(ev, release, { passive: true }); });
    chat.addEventListener('wheel', function () { hold(); release(); }, { passive: true });

    pauseBtn.addEventListener('click', function () { setPaused(!userPaused); });

    new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        if (inView) { pos = chat.scrollTop; start(); }
    }, { threshold: 0.2 }).observe(chat);

    setPaused(userPaused);

    /* הגדלת המלצה בלחיצה */
    chat.addEventListener('click', function (e) {
        var btn = e.target.closest('button[data-full]');
        if (!btn) return;
        var img = document.getElementById('reviewModalImg');
        img.src = btn.dataset.full;
        img.alt = btn.querySelector('img').alt || btn.getAttribute('aria-label');
        openModal('reviewModal', btn);
    });
})();

/* ---------- תפריט נגישות ---------- */
function toggleAccessMenu(event) {
    if (event) event.stopPropagation();
    var menu = document.getElementById('accessMenu');
    var btn = document.getElementById('accessBtn');
    var open = menu.hidden;
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    if (open) menu.querySelector('button').focus();
}

var currentZoom = 1;
function setZoom(z) {
    currentZoom = Math.round(z * 100) / 100;
    document.documentElement.style.setProperty('--zoom-level', currentZoom);
}
function increaseText() { if (currentZoom < 1.4) setZoom(currentZoom + 0.1); }
function decreaseText() { if (currentZoom > 0.85) setZoom(currentZoom - 0.1); }

function toggleContrastAA() {
    var on = document.body.classList.toggle('contrast-aa');
    document.getElementById('contrastBtn').setAttribute('aria-pressed', String(on));
}
function toggleGrayscale() {
    var on = document.body.classList.toggle('grayscale');
    document.getElementById('grayBtn').setAttribute('aria-pressed', String(on));
}
function resetAccessibility() {
    setZoom(1);
    document.body.classList.remove('contrast-aa', 'grayscale');
    document.getElementById('contrastBtn').setAttribute('aria-pressed', 'false');
    document.getElementById('grayBtn').setAttribute('aria-pressed', 'false');
}

/* ---------- חלונות קופצים ---------- */
var lastFocus = null;
function openModal(modalId, opener) {
    var modal = document.getElementById(modalId);
    lastFocus = opener || document.activeElement;
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    modal.querySelector('.close-modal').focus();
}
function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('is-open');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
}

document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var open = document.querySelector('.modal-overlay.is-open');
    if (open) { closeModal(open.id); return; }
    var menu = document.getElementById('accessMenu');
    if (menu && !menu.hidden) { toggleAccessMenu(); document.getElementById('accessBtn').focus(); }
});

window.addEventListener('click', function (event) {
    var menu = document.getElementById('accessMenu');
    var btn = document.getElementById('accessBtn');
    if (menu && !menu.hidden && !menu.contains(event.target) && !btn.contains(event.target)) {
        menu.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
    }
    if (event.target.classList.contains('modal-overlay')) {
        closeModal(event.target.id);
    }
});
