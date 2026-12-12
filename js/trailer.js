// Detective Ma trailer: a click-to-load YouTube embed.
//
// To switch it on, paste the 11-character video ID into data-youtube-id on the
// <figure class="trailer"> in index.html (from https://www.youtube.com/watch?v=THIS_PART).
// Until then the block keeps its poster and its "Watch the trailer on itch.io" link.
// Nothing is requested from YouTube before the visitor presses play, and the player
// comes from youtube-nocookie.com.

const YOUTUBE_ID = /^[\w-]{11}$/;

export function initTrailer() {
    document.querySelectorAll('[data-trailer]').forEach((figure) => {
        const id = figure.dataset.youtubeId?.trim() ?? '';
        if (!YOUTUBE_ID.test(id)) return;   // placeholder or typo: leave the itch.io link alone
        const title = figure.dataset.title || 'Trailer';
        const frame = figure.querySelector('.trailer-frame');
        const fallback = figure.querySelector('[data-trailer-fallback]');
        const tag = figure.querySelector('[data-trailer-tag]');

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'trailer-link';
        button.innerHTML = '<span class="play" aria-hidden="true"></span><span>Play the trailer</span>';
        button.setAttribute('aria-label', `Play: ${title} (loads a YouTube player)`);
        fallback.replaceWith(button);
        if (tag) tag.firstChild.nodeValue = 'Trailer';   // keeps the hidden colon after the label

        button.addEventListener('click', () => {
            const player = document.createElement('iframe');
            player.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`;
            player.title = title;
            player.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
            player.allowFullscreen = true;
            player.referrerPolicy = 'strict-origin-when-cross-origin';
            frame.replaceChildren(player);
            player.focus();
        }, { once: true });
    });
}
