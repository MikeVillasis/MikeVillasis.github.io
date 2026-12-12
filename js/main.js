// Two small enhancements; the page is complete without them.

// 1. Mark the current section in the nav.
const links = [...document.querySelectorAll('.tabs a[href^="#"]')];
if ('IntersectionObserver' in window && links.length) {
    const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            links.forEach((a) => {
                if (a.getAttribute('href') === `#${entry.target.id}`) a.setAttribute('aria-current', 'true');
                else a.removeAttribute('aria-current');
            });
        });
    }, { rootMargin: '-40% 0px -55% 0px' });
    links.forEach((a) => {
        const section = document.querySelector(a.getAttribute('href'));
        if (section) io.observe(section);
    });
}

// 2. Only one video plays at a time.
const videos = [...document.querySelectorAll('video')];
videos.forEach((video) => {
    video.addEventListener('play', () => videos.forEach((other) => { if (other !== video) other.pause(); }));
});
