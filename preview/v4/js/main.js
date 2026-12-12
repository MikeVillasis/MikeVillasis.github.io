// Entry point. Every piece here is an enhancement: with scripts off, the page still shows all of
// its content (see the "html.js" rules in css/site.css). Each piece starts on its own, so one
// failing never takes the others down.
import { initDetails } from './details.js';
import { initGraph } from './graph.js';
import { initTwoRuns } from './tworuns.js';
import { initStepper } from './stepper.js';
import { initTrailer } from './trailer.js';
import { initPalette } from './palette.js';

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function initNav() {
    // Mark the current section in the top bar and keep its tab in view on narrow screens.
    const tabs = document.querySelector('.tabs');
    const links = [...document.querySelectorAll('.tabs a[href^="#"]')];
    if (!('IntersectionObserver' in window) || !links.length) return;
    const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            links.forEach((a) => {
                const on = a.getAttribute('href') === `#${entry.target.id}`;
                if (on) {
                    a.setAttribute('aria-current', 'true');
                    const left = a.offsetLeft - (tabs.clientWidth - a.offsetWidth) / 2;
                    if (tabs.scrollWidth > tabs.clientWidth) tabs.scrollTo({ left, behavior: reducedMotion() ? 'auto' : 'smooth' });
                } else {
                    a.removeAttribute('aria-current');
                }
            });
        });
    }, { rootMargin: '-40% 0px -55% 0px' });
    links.forEach((a) => {
        const section = document.querySelector(a.getAttribute('href'));
        if (section) io.observe(section);
    });
}

function initSigns() {
    // Section signs light up once, as they come into view.
    const signs = [...document.querySelectorAll('.neon')];
    if (!('IntersectionObserver' in window)) return signs.forEach((s) => s.classList.add('lit'));
    const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('lit');
            io.unobserve(entry.target);
        });
    }, { rootMargin: '0px 0px -12% 0px' });
    signs.forEach((s) => io.observe(s));
}

function initVideos() {
    // Only one video plays at a time.
    const videos = [...document.querySelectorAll('video')];
    videos.forEach((video) => {
        video.addEventListener('play', () => videos.forEach((other) => { if (other !== video) other.pause(); }));
    });
}

[initNav, initSigns, initVideos, initDetails, initGraph, initTwoRuns, initStepper, initTrailer, initPalette]
    .forEach((init) => {
        try { init(); } catch (error) { console.error(`${init.name} failed`, error); }
    });
