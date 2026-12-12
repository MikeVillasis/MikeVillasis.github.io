// Media: nothing heavy loads until the reader asks for it.
export function initMedia() {
    // Trailers: the YouTube iframe is only created on click.
    const stage = document.querySelector('[data-youtube-stage]');
    document.querySelectorAll('button[data-youtube]').forEach((btn) => {
        btn.addEventListener('click', () => {
            if (!stage) return;
            const frame = document.createElement('iframe');
            frame.src = `https://www.youtube-nocookie.com/embed/${btn.dataset.youtube}?autoplay=1&rel=0`;
            frame.title = btn.dataset.youtubeTitle || 'Trailer';
            frame.allow = 'autoplay; encrypted-media; picture-in-picture';
            frame.allowFullscreen = true;
            stage.replaceChildren(frame);
            stage.hidden = false;
            stage.scrollIntoView({ block: 'nearest', behavior: 'auto' });
        });
    });

    // Videos: colour while playing, one at a time, paused when scrolled away.
    const videos = [...document.querySelectorAll('video')];
    videos.forEach((video) => {
        video.addEventListener('play', () => {
            video.classList.add('is-playing');
            videos.forEach((other) => { if (other !== video) other.pause(); });
        });
        video.addEventListener('pause', () => video.classList.remove('is-playing'));
        video.addEventListener('ended', () => video.classList.remove('is-playing'));
    });
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting && !entry.target.paused) entry.target.pause();
            });
        }, { threshold: 0.1 });
        videos.forEach((v) => io.observe(v));
    }
}
