(function () {
    'use strict';

    /* ============================================================
       OWNER CONFIG — single source of truth.
       Edit values here once; the whole page updates automatically.
       ============================================================ */
    const PROPERTY = {
        name: "Couple Comfort Stay Yavatmal",
        brandShort: "Couple Comfort Stay",
        /* ============================================================
           OWNER: Three phone lines shown on the contact section
           and in the footer. The page (tel: links, floating call
           button, aria-labels) reads from this list.
           ============================================================ */
        phones: [
            { label: "Reception", number: "+919405358146", digits: "919405358146", formatted: "+91 94053 58146" },
            { label: "Manager",   number: "+917588160537", digits: "917588160537", formatted: "+91 75881 60537" },
            { label: "Bookings",  number: "+919699242468", digits: "919699242468", formatted: "+91 96992 42468" }
        ],
        /* ============================================================
           OWNER: WhatsApp number (digits only, with country code).
           Used by the floating WhatsApp button and the enquiry
           message generated from the contact form.
           ============================================================ */
        whatsapp: "919405358146",
        location: "Yavatmal, Maharashtra, India",
        whatsappMessageEnquiry:
            "Hello, I would like to enquire about your couple-friendly stay in Yavatmal. " +
            "Please share availability, pricing and check-in details."
    };

    /* ============================================================
       SMALL UTILITY HELPERS
       ============================================================ */
    function $(sel, root) { return (root || document).querySelector(sel); }
    function $$(sel, root) { return Array.from((root || document).querySelectorAll(sel)); }
    function digits(v) { return (v || "").replace(/\D+/g, ""); }
    function isValidEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); }
    function isValidPhone(v) { const d = digits(v); return d.length >= 8 && d.length <= 15; }

    /* ============================================================
       DOM READY
       ============================================================ */
    document.addEventListener('DOMContentLoaded', function () {
        try { injectContactInfo(); }     catch (e) { console.error('injectContactInfo failed', e); }
        try { setupMobileNav(); }       catch (e) { console.error('setupMobileNav failed', e); }
        try { setupSmoothScroll(); }    catch (e) { console.error('setupSmoothScroll failed', e); }
        try { setupScrollSpy(); }       catch (e) { console.error('setupScrollSpy failed', e); }
        try { setupGalleryLightbox(); } catch (e) { console.error('setupGalleryLightbox failed', e); }
        try { setupContactForm(); }     catch (e) { console.error('setupContactForm failed', e); }
        try { setupScrollToTop(); }     catch (e) { console.error('setupScrollToTop failed', e); }
        try { setupFooterYear(); }      catch (e) { console.error('setupFooterYear failed', e); }
        try { setupMapPlaceholder(); }  catch (e) { console.error('setupMapPlaceholder failed', e); }
        try { setupKeyboardA11y(); }    catch (e) { console.error('setupKeyboardA11y failed', e); }
    });

    /* ============================================================
       1. Inject contact info from PROPERTY into the DOM
          (3 phones, no email)
       ============================================================ */
    function injectContactInfo() {
        const list = Array.isArray(PROPERTY.phones) ? PROPERTY.phones.slice(0, 3) : [];
        while (list.length < 3) list.push({ label: "Phone", number: "", digits: "", formatted: "+91 XXXXX XXXXX" });

        function apply(rootSel, itemSel, ariaPrefix) {
            const root = $(rootSel);
            if (!root) return;
            const nodes = Array.from(root.querySelectorAll(itemSel));
            nodes.forEach(function (el, i) {
                const p = list[i]; if (!p) return;
                const num = el.querySelector('.contact-phone-number, .footer-phone-number');
                const lab = el.querySelector('.contact-phone-label, .footer-phone-label');
                const link = el.querySelector('a');
                if (lab) lab.textContent = p.label;
                if (num) num.textContent = p.formatted || p.number || "+91 XXXXX XXXXX";
                if (link) {
                    link.setAttribute('href', p.digits ? ('tel:+' + p.digits) : '#');
                    link.setAttribute('aria-label', ariaPrefix + ' ' + (p.label || 'Phone') + ' ' + (p.formatted || p.number));
                }
            });
        }

        apply('#contactPhones', '.contact-phone-item', 'Call');
        apply('#footerPhones',  '.footer-phone-item',  'Call');

        // Floating call button — primary (first) line
        const fpBtn = $('#floatPhone');
        const primary = list[0];
        if (fpBtn && primary) {
            fpBtn.setAttribute('href', primary.digits ? ('tel:+' + primary.digits) : '#');
            fpBtn.setAttribute('aria-label', 'Call ' + (primary.label || 'Phone') + ' ' + (primary.formatted || primary.number));
        }

        // Floating WhatsApp button
        const fwBtn = $('#floatWhatsapp');
        if (fwBtn) fwBtn.setAttribute('href', buildWhatsAppUrl(PROPERTY.whatsappMessageEnquiry));
    }

    function buildWhatsAppUrl(message) {
        const num = (PROPERTY.whatsapp || '').replace(/\D+/g, '');
        if (!num || num === 'XXXXXXXXXX') return '#';
        return 'https://wa.me/' + num + '?text=' + encodeURIComponent(message || '');
    }

    /* ============================================================
       2. Mobile navigation
       ============================================================ */
    function setupMobileNav() {
        const toggle = $('#navToggle');
        const nav = $('#primaryNav');
        if (!toggle || !nav) return;

        function setOpen(open) {
            toggle.classList.toggle('is-open', open);
            nav.classList.toggle('is-open', open);
            toggle.setAttribute('aria-expanded', String(open));
            toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
            document.body.style.overflow = open ? 'hidden' : '';
        }
        toggle.addEventListener('click', function () {
            const open = !nav.classList.contains('is-open');
            setOpen(open);
        });

        $$('.nav-link', nav).forEach(function (link) { link.addEventListener('click', function () { setOpen(false); }); });
        const bookBtn = $('.btn-book', nav);
        if (bookBtn) bookBtn.addEventListener('click', function () { setOpen(false); });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && nav.classList.contains('is-open')) setOpen(false);
        });
        window.addEventListener('resize', function () {
            if (window.innerWidth > 900 && nav.classList.contains('is-open')) setOpen(false);
        });
    }

    /* ============================================================
       3. Smooth scrolling
       ============================================================ */
    function setupSmoothScroll() {

        $$('a[href^="#"]').forEach(function (link) {
            link.addEventListener('click', function (e) {
                const hash = link.getAttribute('href');
                if (!hash || hash === '#') return;
                const target = document.querySelector(hash);
                if (!target) return;
                e.preventDefault();
                const header = $('#siteHeader');
                const offset = header ? header.offsetHeight - 1 : 0;
                const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
                window.scrollTo({ top: top, behavior: 'smooth' });
                if (link.classList.contains('nav-link')) {

                    $$('.nav-link').forEach(function (a) { a.classList.remove('is-active'); });
                    link.classList.add('is-active');
                    setTimeout(function () {
                        target.setAttribute('tabindex', '-1');
                        target.focus({ preventScroll: true });
                    }, 400);
                }
            });
        });
    }

    /* ============================================================
       4. Scroll spy for active nav link
       ============================================================ */
    function setupScrollSpy() {
        const navLinks = $$('.nav-link');
        const sections = navLinks.map(function (l) { return document.querySelector(l.getAttribute('href')); }).filter(Boolean);
        if (!sections.length) return;
        function onScroll() {
            const y = window.scrollY + 120;
            let active = null;
            sections.forEach(function (sec) { if (sec.offsetTop <= y) active = sec.id; });
            if (!active) return;
            navLinks.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + active); });
        }
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    /* ============================================================
       5. Gallery lightbox
       ============================================================ */
    function setupGalleryLightbox() {
        const items = $$('.gallery-item');
        if (!items.length) return;
        const box = $('#lightbox');
        const imgEl = $('#lightboxImg');
        const capEl = $('#lightboxCap');
        const prevBtn = $('#lightboxPrev');
        const nextBtn = $('#lightboxNext');
        const closeBtn = $('#lightboxClose');
        if (!box || !imgEl || !capEl || !prevBtn || !nextBtn || !closeBtn) return;

        let current = 0;
        function fallbackFor(item) {
            const fb = item.querySelector('.gallery-fallback-text');
            return fb ? fb.textContent : (item.querySelector('img') ? item.querySelector('img').alt : '');
        }
        function show(i) {
            if (!items[i]) return;
            current = i;
            const item = items[i];
            const realImg = item.querySelector('img');
            if (realImg && !item.classList.contains('img-fallback')) {
                imgEl.src = realImg.src;
                imgEl.alt = realImg.alt || '';
            } else {
                imgEl.removeAttribute('src');
                imgEl.alt = fallbackFor(item);
            }
            capEl.textContent = fallbackFor(item) || (realImg ? realImg.alt : '');
            box.hidden = false;
            document.body.style.overflow = 'hidden';
            closeBtn.focus();
        }
        function hide() {
            box.hidden = true;
            document.body.style.overflow = '';
            try { imgEl.removeAttribute('src'); } catch (err) {}
        }
        function next() { show((current + 1) % items.length); }
        function prev() { show((current - 1 + items.length) % items.length); }

        items.forEach(function (item, idx) { item.addEventListener('click', function () { show(idx); }); });
        closeBtn.addEventListener('click', hide);
        nextBtn.addEventListener('click', next);
        prevBtn.addEventListener('click', prev);
        box.addEventListener('click', function (e) { if (e.target === box) hide(); });
        document.addEventListener('keydown', function (e) {
            if (box.hidden) return;
            if (e.key === 'Escape') hide();
            else if (e.key === 'ArrowRight') next();
            else if (e.key === 'ArrowLeft') prev();
        });
    }

    /* ============================================================
       6. Contact form validation + WhatsApp enquiry generation
       ============================================================ */
    function setupContactForm() {
        const form = $('#contactForm');
        if (!form) return;
        const success = $('#formSuccess');
        const waLink = $('#whatsappSend');
        const resetBtn = $('#formReset');

        function showError(id, msg) { const el = $('#' + id); if (el) el.textContent = msg || ''; }
        function clearErrors() {
            ['errName','errPhone','errEmail','errDate','errGuests','errMessage'].forEach(function (id) { showError(id, ''); });
        }

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            clearErrors();
            const name = $('#fName').value.trim();
            const phoneRaw = $('#fPhone').value.trim();
            const email = $('#fEmail').value.trim();
            const date = $('#fDate').value;
            const checkin = $('#fCheckin').value;
            const guestsRaw = $('#fGuests').value;
            const message = $('#fMessage').value.trim();

            let valid = true;
            if (!name) { showError('errName', 'Please enter your full name.'); valid = false; }
            if (!isValidPhone(phoneRaw)) { showError('errPhone', 'Please enter a valid phone number (8–15 digits).'); valid = false; }
            if (email && !isValidEmail(email)) { showError('errEmail', 'Please enter a valid email address.'); valid = false; }
            if (!date) { showError('errDate', 'Please select your preferred date.'); valid = false; }
            const guests = parseInt(guestsRaw, 10);
            if (!Number.isInteger(guests) || guests < 1 || guests > 6) { showError('errGuests', 'Number of guests must be between 1 and 6.'); valid = false; }
            if (message.length < 10) { showError('errMessage', 'Please add a little more detail (10+ characters).'); valid = false; }
            if (!valid) return;

            const lines = [
                "Hello, I would like to enquire about your couple-friendly stay in Yavatmal.",
                "",
                "Name: " + name,
                "Phone: " + phoneRaw,
                email ? ("Email: " + email) : null,
                "Preferred date: " + date,
                checkin ? ("Check-in time: " + checkin) : null,
                "Number of guests: " + guests,
                "",
                "Message: " + message,
                "",
                "Please share availability, pricing and check-in details. Thank you."
            ].filter(Boolean);
            const text = lines.join("\n");
            const url = PROPERTY.whatsapp && digits(PROPERTY.whatsapp)
                ? ('https://wa.me/' + digits(PROPERTY.whatsapp) + '?text=' + encodeURIComponent(text))
                : '#';

            if (!url || url === '#') {
                success.hidden = false;
                waLink.style.display = 'none';
                const p = success.querySelector('p');
                if (p) p.textContent = 'Thank you. Please call us to complete your enquiry.';
                return;
            }
            waLink.style.display = '';
            waLink.setAttribute('href', url);
            success.hidden = false;
            success.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });

        if (resetBtn) {
            resetBtn.addEventListener('click', function () {
                form.reset(); clearErrors(); success.hidden = true; waLink.style.display = '';
            });
        }
    }

    /* ============================================================
       7. Scroll-to-top
       ============================================================ */
    function setupScrollToTop() {
        const btn = $('#scrollTop');
        if (!btn) return;
        function onScroll() { btn.hidden = window.scrollY < 400; }
        window.addEventListener('scroll', onScroll, { passive: true });
        btn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
        onScroll();
    }

    /* ============================================================
       8. Footer dynamic year
       ============================================================ */
    function setupFooterYear() {
        const el = $('#footerYear');
        if (!el) return;
        el.textContent = String(new Date().getFullYear());
    }

    /* ============================================================
       9. Map placeholder fallback
       ============================================================ */
    function setupMapPlaceholder() {
        const frame = $('#mapFrame');
        const card = $('#mapCard');
        const wrap = $('#mapWrap');
        if (!frame || !card || !wrap) return;
        const src = (frame.getAttribute('src') || '').trim();
        if (!src) { wrap.hidden = true; card.hidden = false; }
    }

    /* ============================================================
       10. Keyboard accessibility
       ============================================================ */
    function setupKeyboardA11y() {
        const toggle = $('#navToggle');
        if (toggle) {
            toggle.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle.click(); }
            });
        }

        $$('.faq-item').forEach(function (item) {
            const summary = item.querySelector('summary');
            if (!summary) return;
            summary.addEventListener('keydown', function (e) {
                if (e.key === 'Escape' && item.open) { item.open = false; summary.focus(); }
            });
        });
    }
})();
