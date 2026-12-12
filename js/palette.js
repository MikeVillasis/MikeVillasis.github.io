// Jump palette, after the editor's command palette: "/" or Ctrl/Cmd+K, or the "Jump to" button.
// Optional by design: everything it reaches is also a normal link on the page.

const ACTIONS = [
    { label: 'Open the resume (PDF)', hint: 'new tab', href: 'docs/MiguelVillasisResume.pdf', blank: true, words: 'cv download' },
    { label: 'Email Miguel', hint: 'miguelvillasism@gmail.com', href: 'mailto:miguelvillasism@gmail.com', words: 'contact mail hire' },
    { label: 'LinkedIn', hint: 'new tab', href: 'https://www.linkedin.com/in/miguel-villasismiranda/', blank: true },
    { label: 'IMDb credits', hint: 'new tab', href: 'https://www.imdb.com/name/nm13754785/', blank: true, words: 'film tv shows' },
    { label: 'GitHub', hint: 'new tab', href: 'https://github.com/MikeVillasis', blank: true, words: 'code source' },
    { label: 'Play Detective Ma on itch.io', hint: 'new tab', href: 'https://mikebellamy.itch.io/detective-ma', blank: true, words: 'game download trailer' },
];
const PLACES = [
    { label: 'Pipeline graph', hint: 'Work', href: '#pipeline-title', words: 'mainframe tools usd fbx slate unreal diagram' },
    { label: 'Two runs: Ma and Martin', hint: 'Detective Ma', href: '#detective-ma-runs', words: 'ravenview crime scene compare' },
    { label: 'How Detective Ma was made', hint: 'Detective Ma', href: '#detective-ma-made', words: 'ai agents claude process' },
];

export function initPalette() {
    const dialog = document.getElementById('palette');
    if (!dialog || typeof dialog.showModal !== 'function') return;
    const input = dialog.querySelector('input');
    const list = dialog.querySelector('#pal-list');
    const openers = [...document.querySelectorAll('[data-palette-open]')];

    const sections = [...document.querySelectorAll('.tabs a[href^="#"]')].map((a) => ({
        label: a.textContent.trim().replace(/^\d+\s*/, ''), n: a.querySelector('.n')?.textContent ?? '', href: a.getAttribute('href'), hint: 'section',
    }));
    const groups = [
        ['Sections', [{ label: 'Top', n: '00', href: '#top', hint: 'section', words: 'home start hero' }, ...sections]],
        ['On this page', PLACES.filter((place) => document.querySelector(place.href))],
        ['Actions', ACTIONS],
    ];
    let options = [];
    let active = 0;

    const render = () => {
        const query = input.value.trim().toLowerCase();
        const terms = query.split(/\s+/).filter(Boolean);
        list.replaceChildren();
        options = [];
        groups.forEach(([name, items]) => {
            const hits = items.filter((item) => {
                const hay = `${item.label} ${item.hint ?? ''} ${item.words ?? ''} ${name}`.toLowerCase();
                return terms.every((term) => hay.includes(term));
            });
            if (!hits.length) return;
            const heading = document.createElement('li');
            heading.className = 'pal-group';
            heading.setAttribute('role', 'presentation');
            heading.textContent = name;
            list.append(heading);
            hits.forEach((item) => {
                const li = document.createElement('li');
                li.setAttribute('role', 'option');
                li.id = `pal-opt-${options.length}`;
                const a = document.createElement('a');
                a.href = item.href;
                a.tabIndex = -1;
                if (item.blank) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
                if (item.n) { const n = document.createElement('span'); n.className = 'pal-n'; n.textContent = item.n; a.append(n, ' '); }
                a.append(item.label);
                if (item.hint) { const hint = document.createElement('small'); hint.textContent = item.hint; a.append(' ', hint); }
                li.append(a);
                list.append(li);
                options.push(li);
            });
        });
        if (!options.length) {
            const none = document.createElement('li');
            none.className = 'pal-none';
            none.setAttribute('role', 'presentation');
            none.textContent = 'Nothing matches. Try "resume", "pipeline" or "contact".';
            list.append(none);
        }
        select(0);
    };
    const select = (index) => {
        if (!options.length) { input.removeAttribute('aria-activedescendant'); return; }
        active = (index + options.length) % options.length;
        options.forEach((option, i) => option.setAttribute('aria-selected', String(i === active)));
        input.setAttribute('aria-activedescendant', options[active].id);
        options[active].scrollIntoView({ block: 'nearest' });
    };

    const open = () => {
        if (dialog.open) return;
        input.value = '';
        render();
        dialog.showModal();
        input.focus();
    };
    const close = () => { if (dialog.open) dialog.close(); };

    input.addEventListener('input', render);
    input.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowDown') { select(active + 1); event.preventDefault(); }
        else if (event.key === 'ArrowUp') { select(active - 1); event.preventDefault(); }
        else if (event.key === 'Home' && !input.value) { select(0); event.preventDefault(); }
        else if (event.key === 'End' && !input.value) { select(options.length - 1); event.preventDefault(); }
        else if (event.key === 'Enter' && options.length) { options[active].querySelector('a').click(); event.preventDefault(); }
    });
    list.addEventListener('pointermove', (event) => {
        const option = event.target.closest('[role="option"]');
        if (option && options.indexOf(option) !== active) select(options.indexOf(option));
    });
    // Following any result closes the palette; so does a click on the backdrop.
    list.addEventListener('click', (event) => { if (event.target.closest('a')) close(); });
    dialog.addEventListener('click', (event) => { if (event.target === dialog) close(); });

    document.addEventListener('keydown', (event) => {
        const typing = event.target.closest?.('input:not([type="checkbox"], [type="radio"], [type="range"]), textarea, select, [contenteditable="true"]');
        const combo = (event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 'k';
        const slash = event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !typing;
        if (!combo && !slash) return;
        event.preventDefault();
        if (dialog.open) close(); else open();
    });
    openers.forEach((button) => {
        button.hidden = false;
        button.addEventListener('click', open);
    });
}
