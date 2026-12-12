// Evidence board: a pinned card opens its case file with a stamp.
import { play } from './sound.js';

export function initBoard() {
    document.querySelectorAll('.pin[href^="#"], .topbar__nav a[href^="#"]').forEach((link) => {
        link.addEventListener('click', () => {
            const head = document.querySelector(`${link.getAttribute('href')} .evidence__head`);
            if (!head) return;
            head.classList.remove('is-opened');
            void head.offsetWidth; // restart the stamp animation
            head.classList.add('is-opened');
            play('open');
        });
    });

    // Mark the current section in the top bar.
    const links = [...document.querySelectorAll('.topbar__nav a')];
    const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            links.forEach((a) => {
                if (a.getAttribute('href') === `#${entry.target.id}`) a.setAttribute('aria-current', 'true');
                else a.removeAttribute('aria-current');
            });
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => io.observe(s));
}
