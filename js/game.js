// The game layer: RavenView.
// Toggle it (button or R) and a lens follows the pointer. Inside the lens,
// colour returns to grey images. Hidden notes ("aberrations") only show as a
// smudge when the lens is near them, and develop if you hold the lens still
// on one. Looking drains a meter; it refills when you stop and a little on
// each find. Find every note and the case closes.
// On touch you drag the lens itself; the page still scrolls under it, but
// nothing develops while it moves. Keyboard: Tab to a note to examine it.
import { play, setSound } from './sound.js';

const DRAIN_SECONDS = 18;   // full meter lasts this long
const REGEN_SECONDS = 4;    // empty meter refills this fast
const FIND_BONUS = 30;      // percent refilled per find
const MIN_TO_START = 15;
const SENSE = 2.4;          // smudges show within this many lens radii
const DEVELOP_SECONDS = { mouse: 0.45, touch: 0.6 }; // hold still this long

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const noHover = window.matchMedia('(hover: none)');

export function initGame() {
    const root = document.documentElement;
    const hud = document.querySelector('[data-hud]');
    const lens = document.querySelector('[data-lens]');
    const toggle = document.querySelector('[data-rv-toggle]');
    const meterBar = document.querySelector('[data-rv-meter]');
    const countEl = document.querySelector('[data-deductions-value]');
    const hint = document.querySelector('[data-hud-hint]');
    const soundBtn = document.querySelector('[data-sound-toggle]');
    const closedPanel = document.querySelector('[data-case-closed]');
    const closedNote = document.querySelector('[data-closed-note]');
    const howto = document.querySelector('[data-howto]');
    const notes = [...document.querySelectorAll('[data-ab]')];
    const shots = [...document.querySelectorAll('[data-rv]')];
    const tints = [...document.querySelectorAll('[data-tint]')];
    if (!hud || !lens || !toggle) return;

    const state = {
        on: false, meter: 100, closed: false, touch: noHover.matches,
        x: window.innerWidth / 2, y: window.innerHeight * 0.45,
        last: 0, raf: 0, found: new Set(), scrolled: 0, drag: null, taught: false,
    };
    const progress = new Map(); // note -> 0..1 developed
    const radius = () => (window.innerWidth < 720 ? 100 : 130);
    const visible = new Set();

    hud.hidden = false;
    // Ask for attention once, after the visitor has had time to read the hero.
    const invite = setTimeout(() => hud.classList.add('is-inviting'), 2000);
    const stopInvite = () => { clearTimeout(invite); hud.classList.remove('is-inviting'); };
    if (howto) howto.hidden = false;
    render();

    function say(text) { if (hint) hint.textContent = text; }

    function render() {
        if (countEl) countEl.textContent = `${state.found.size}/${notes.length}`;
        if (meterBar) meterBar.style.transform = `scaleX(${state.closed ? 1 : state.meter / 100})`;
        hud.classList.toggle('is-low', state.on && state.meter < 25);
    }

    // --- shots: hover blooms colour from where the pointer came in -----------
    function setOrigin(el, e) {
        const box = el.getBoundingClientRect();
        if (!box.width) return;
        el.style.setProperty('--rv-x', `${e.clientX - box.left}px`);
        el.style.setProperty('--rv-y', `${e.clientY - box.top}px`);
    }
    shots.forEach((el) => {
        // The grey layer: a copy of the image, masked with a hole (see .rv__grey).
        const img = el.querySelector('img');
        if (img) {
            const grey = img.cloneNode(false);
            grey.className = 'rv__grey';
            grey.alt = '';
            grey.setAttribute('aria-hidden', 'true');
            grey.removeAttribute('fetchpriority');
            el.append(grey);
        }
        el.addEventListener('pointerenter', (e) => {
            if (!state.on && !el.classList.contains('is-revealed')) setOrigin(el, e);
        });
    });

    // --- what is on screen ---------------------------------------------------
    if ('IntersectionObserver' in window) {
        const near = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) visible.add(entry.target);
                else { visible.delete(entry.target); entry.target.classList.remove('is-lensed'); }
            });
        }, { rootMargin: '150px' });
        [...notes, ...shots, ...tints].forEach((el) => near.observe(el));

        // Like the game, RavenView pulses on its own: marked shots bloom once.
        const pulse = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                pulse.unobserve(entry.target);
                setTimeout(() => bloom(entry.target), reduceMotion.matches ? 0 : 350);
            });
        }, { threshold: 0.6 });
        document.querySelectorAll('[data-rv-auto]').forEach((el) => pulse.observe(el));
    } else {
        [...notes, ...shots, ...tints].forEach((el) => visible.add(el));
    }

    function bloom(el) {
        if (el.classList.contains('is-revealed')) return;
        if (!el.classList.contains('is-lensed')) {
            el.style.setProperty('--rv-x', '50%');
            el.style.setProperty('--rv-y', '50%');
        }
        el.classList.remove('is-lensed');
        el.classList.add('is-revealed');
    }

    // --- notes ---------------------------------------------------------------
    function find(note) {
        if (state.found.has(note)) return;
        state.found.add(note);
        progress.delete(note);
        note.style.removeProperty('--near');
        note.style.removeProperty('--dev');
        note.classList.add('is-found');
        if (state.on) {
            lens.classList.remove('is-hit');
            void lens.offsetWidth;
            lens.classList.add('is-hit');
            lens.removeAttribute('data-label');
            if (navigator.vibrate) navigator.vibrate(25);
        }
        state.meter = Math.min(100, state.meter + FIND_BONUS);
        hud.classList.remove('is-bump');
        void hud.offsetWidth;
        hud.classList.add('is-bump');
        play('find');
        const left = notes.length - state.found.size;
        if (left === 0) closeCase();
        else say(left === 1 ? 'One note left.' : `${left} notes left.`);
        render();
    }
    notes.forEach((note) => {
        // Keyboard and screen-reader users examine a note by reaching it.
        note.addEventListener('focus', () => find(note));
        note.addEventListener('click', () => { if (state.on) find(note); });
    });

    function closeCase() {
        state.closed = true;
        root.classList.add('case-closed');
        const wasOn = state.on;
        setOn(false, true);
        // Colour comes back as a ring from wherever the case was cracked.
        if (wasOn && !reduceMotion.matches) {
            lens.hidden = false;
            lens.classList.add('is-burst');
            lens.addEventListener('animationend', () => {
                lens.hidden = true;
                lens.classList.remove('is-burst');
            }, { once: true });
        }
        say('Case closed. Colour is back for good.');
        if (closedNote) closedNote.hidden = false;
        if (closedPanel) {
            closedPanel.hidden = false;
            closedPanel.querySelector('a')?.focus({ preventScroll: true });
            closedPanel.querySelector('[data-case-dismiss]')?.addEventListener('click', () => {
                closedPanel.hidden = true;
            }, { once: true });
        }
        setTimeout(() => play('closed'), 150);
    }

    // --- RavenView on / off --------------------------------------------------
    function setOn(on, quiet = false) {
        if (on && state.closed) { say('Case closed. Nothing left to find.'); return; }
        if (on && state.meter < MIN_TO_START) { say('Recharging. Give it a second.'); return; }
        state.on = on;
        stopInvite();
        root.classList.toggle('ravenview', on);
        toggle.setAttribute('aria-pressed', String(on));
        lens.hidden = !on;
        lens.classList.toggle('is-touch', state.touch);
        if (on) {
            if (state.touch) centreLens();
            if (state.touch && !state.taught) lens.dataset.label = 'Drag me. Hold still on a smudge.';
            say(state.touch ? 'Drag the lens. Hold it still on a smudge.' : 'Sweep the lens. Hold it still on a smudge.');
            if (!quiet) play('on');
        } else {
            shots.forEach((el) => el.classList.remove('is-lensed'));
            notes.forEach((el) => { el.style.removeProperty('--near'); el.style.removeProperty('--dev'); });
            progress.clear();
            if (!quiet) play(state.meter <= 0 ? 'empty' : 'off');
            if (!state.closed) say(state.meter <= 0 ? 'Meter empty. Recharging.' : 'Press R to look again.');
        }
        loop();
    }

    function centreLens() {
        state.x = window.innerWidth / 2;
        state.y = window.innerHeight * 0.45;
    }

    toggle.addEventListener('click', () => setOn(!state.on));
    document.addEventListener('keydown', (e) => {
        if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
        const tag = e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target.isContentEditable) return;
        if (e.key === 'r' || e.key === 'R') setOn(!state.on);
        else if (e.key === 'Escape') {
            if (state.on) setOn(false);
            if (closedPanel && !closedPanel.hidden) closedPanel.hidden = true;
        }
    });
    window.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') { state.touch = true; return; }
        state.touch = false;
        state.x = e.clientX;
        state.y = e.clientY;
    }, { passive: true });
    window.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'touch' && !state.touch) { state.touch = true; centreLens(); }
    }, { passive: true });
    window.addEventListener('resize', () => { if (state.touch) centreLens(); });
    window.addEventListener('scroll', () => { state.scrolled = performance.now(); }, { passive: true });

    // Touch: grab the lens and drag it. Touches elsewhere still scroll the page.
    lens.addEventListener('pointerdown', (e) => {
        if (!state.on) return;
        state.drag = { id: e.pointerId, dx: state.x - e.clientX, dy: state.y - e.clientY };
        lens.setPointerCapture(e.pointerId);
        lens.classList.add('is-held');
        state.taught = true;
    });
    lens.addEventListener('pointermove', (e) => {
        if (!state.drag || e.pointerId !== state.drag.id) return;
        const r = radius() * 0.5;
        state.x = Math.min(window.innerWidth - r, Math.max(r, e.clientX + state.drag.dx));
        state.y = Math.min(window.innerHeight - r, Math.max(r, e.clientY + state.drag.dy));
    });
    const release = () => { state.drag = null; lens.classList.remove('is-held'); };
    lens.addEventListener('pointerup', release);
    lens.addEventListener('pointercancel', release);

    if (soundBtn) {
        soundBtn.addEventListener('click', () => {
            const on = setSound(soundBtn.getAttribute('aria-pressed') !== 'true');
            soundBtn.setAttribute('aria-pressed', String(on));
            soundBtn.textContent = on ? 'Sound on' : 'Sound off';
            play('find');
        });
    }

    // --- frame loop (only runs while looking or recharging) -----------------
    function loop() {
        if (state.raf) return;
        state.last = performance.now();
        state.raf = requestAnimationFrame(frame);
    }

    function frame(now) {
        state.raf = 0;
        const dt = Math.min(0.1, (now - state.last) / 1000);
        state.last = now;

        if (state.on) {
            state.meter -= (100 / DRAIN_SECONDS) * dt;
            if (state.meter <= 0) { state.meter = 0; setOn(false); }
        } else if (state.meter < 100) {
            state.meter = Math.min(100, state.meter + (100 / REGEN_SECONDS) * dt);
            if (state.meter === 100 && !state.closed && state.found.size < notes.length) say('Press R to look again.');
        }

        if (state.on) scan(dt);
        render();
        if (state.on || (state.meter < 100 && !state.closed)) state.raf = requestAnimationFrame(frame);
    }

    function scan(dt) {
        const r = radius();
        // On touch nothing develops while the page is moving under the lens.
        const steady = !state.touch || performance.now() - state.scrolled > 150;
        const rate = 1 / DEVELOP_SECONDS[state.touch ? 'touch' : 'mouse'];
        let warm = 0;
        let dev = 0;
        lens.style.setProperty('--lens-r', `${r}px`);
        root.style.setProperty('--lens-r', `${r}px`);
        lens.style.transform = `translate3d(${state.x - r}px, ${state.y - r}px, 0)`;

        visible.forEach((el) => {
            const box = el.getBoundingClientRect();
            // distance from the lens centre to the nearest point of the element
            const dx = Math.max(box.left - state.x, 0, state.x - box.right);
            const dy = Math.max(box.top - state.y, 0, state.y - box.bottom);
            const dist = Math.hypot(dx, dy);
            if (el.hasAttribute('data-ab')) {
                if (state.found.has(el)) return;
                const near = Math.max(0, 1 - dist / (r * SENSE));
                let p = progress.get(el) || 0;
                p = dist < r * 0.45 && steady ? p + rate * dt : Math.max(0, p - rate * dt * 2);
                progress.set(el, p);
                warm = Math.max(warm, near);
                dev = Math.max(dev, p);
                el.style.setProperty('--near', near.toFixed(3));
                el.style.setProperty('--dev', Math.min(1, p).toFixed(3));
                if (p >= 1) find(el);
            } else if (el.hasAttribute('data-tint')) {
                if (dist < r * 0.8) { el.classList.add('is-lit'); visible.delete(el); }
            } else if (!el.classList.contains('is-revealed')) {
                if (dist === 0 && !state.touch) {
                    // The lens centre crossed the shot: it is scanned and stays in colour.
                    el.style.setProperty('--rv-x', `${state.x - box.left}px`);
                    el.style.setProperty('--rv-y', `${state.y - box.top}px`);
                    el.classList.remove('is-lensed');
                    el.classList.add('is-revealed');
                } else if (dist < r) {
                    el.style.setProperty('--rv-x', `${state.x - box.left}px`);
                    el.style.setProperty('--rv-y', `${state.y - box.top}px`);
                    el.classList.add('is-lensed');
                } else {
                    el.classList.remove('is-lensed');
                }
            }
        });
        lens.style.setProperty('--warm', warm.toFixed(3));
        lens.style.setProperty('--dev', Math.min(1, dev).toFixed(3));
    }
}
