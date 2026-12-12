// Hero facts as an Unreal-style Details panel: a live search and collapsible categories.
// The markup is a plain definition list; this only adds the two behaviours an editor user expects.

export function initDetails() {
    const panel = document.querySelector('[data-details]');
    if (!panel) return;
    const cats = [...panel.querySelectorAll('.dp-cat')];
    const rows = [...panel.querySelectorAll('.dp-row')];
    const empty = panel.querySelector('[data-dp-empty]');
    const count = panel.querySelector('[data-dp-count]');
    const searchBox = panel.querySelector('[data-dp-search]');
    const input = searchBox?.querySelector('input');

    // Category headers become disclosure buttons.
    cats.forEach((cat, i) => {
        const head = cat.querySelector('.dp-head');
        const list = cat.querySelector('dl');
        const button = document.createElement('button');
        button.type = 'button';
        button.className = head.className;
        button.textContent = head.textContent;
        list.id = `dp-cat-${i}`;
        button.setAttribute('aria-controls', list.id);
        button.setAttribute('aria-expanded', 'true');
        button.addEventListener('click', () => {
            const open = button.getAttribute('aria-expanded') !== 'true';
            button.setAttribute('aria-expanded', String(open));
            list.hidden = !open;
        });
        head.replaceWith(button);
    });

    if (!input) return;
    searchBox.hidden = false;
    const total = rows.length;
    const showCount = (shown) => { count.textContent = shown === total ? `${total} properties` : `${shown} of ${total}`; };
    showCount(total);

    const filter = () => {
        const query = input.value.trim().toLowerCase();
        let shown = 0;
        cats.forEach((cat) => {
            const head = cat.querySelector('.dp-head');
            const list = cat.querySelector('dl');
            // A category name matches all of its rows, as it does in the editor.
            const catHit = query && head.textContent.toLowerCase().includes(query);
            let any = false;
            cat.querySelectorAll('.dp-row').forEach((row) => {
                const hit = !query || catHit || row.textContent.toLowerCase().includes(query);
                row.hidden = !hit;
                if (hit) { any = true; shown += 1; }
            });
            cat.hidden = !any;
            // Searching opens every category that has a match; clearing leaves them open.
            if (query && any) { head.setAttribute('aria-expanded', 'true'); list.hidden = false; }
        });
        empty.hidden = shown > 0;
        showCount(shown);
    };
    input.addEventListener('input', filter);
    input.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && input.value) { input.value = ''; filter(); event.stopPropagation(); }
    });
}
