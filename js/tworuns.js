// Detective Ma, the way the game works: the same scenes seen twice.
//   [data-two-runs]  a switch between Ma's run and Martin's run of the three Crime Scenes
//   [data-compare]   a divider to drag across one frame: grey on Ma's side, RavenView colour on Martin's

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function initRuns(board) {
    const seg = board.querySelector('[data-seg]');
    const buttons = [...seg.querySelectorAll('[data-run]')];
    const panels = [...board.querySelectorAll('[data-run-panel]')];
    const runs = board.querySelector('.runs');
    const loop = document.querySelector('[data-flow]');   // the six-step loop above the board
    let timer = 0;

    const show = (run, animate) => {
        buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.run === run)));
        panels.forEach((panel) => {
            const on = panel.dataset.runPanel === run;
            panel.classList.toggle('is-active', on);
            panel.inert = !on;   // the hidden run is out of the tab order and the accessibility tree
        });
        board.dataset.showing = run;
        if (loop) loop.dataset.showing = run;
        if (animate && !reducedMotion()) {
            // the game rewinds the scene between the two runs
            runs.classList.remove('is-rewinding');
            void runs.offsetWidth;
            runs.classList.add('is-rewinding');
            clearTimeout(timer);
            timer = setTimeout(() => runs.classList.remove('is-rewinding'), 600);
        }
    };
    buttons.forEach((button) => button.addEventListener('click', () => show(button.dataset.run, true)));
    seg.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        const next = buttons[(buttons.indexOf(document.activeElement) + 1) % buttons.length];
        next.focus();
        show(next.dataset.run, true);
        event.preventDefault();
    });
    seg.hidden = false;
    show('ma', false);
}

function initCompare(figure) {
    const stage = figure.querySelector('.rv-stage');
    const range = figure.querySelector('.rv-range');
    let touched = false;

    const set = (value) => {
        const pos = Math.min(100, Math.max(0, value));
        figure.style.setProperty('--pos', `${pos}%`);
        range.value = String(Math.round(pos));
        range.setAttribute('aria-valuetext', `${Math.round(100 - pos)}% of the frame in RavenView colour`);
    };
    const fromPointer = (event) => {
        const box = stage.getBoundingClientRect();
        set(((event.clientX - box.left) / box.width) * 100);
    };

    // Pointer: press anywhere on the frame and drag. touch-action: pan-y (CSS) leaves vertical scrolling alone.
    stage.addEventListener('pointerdown', (event) => {
        if (event.button !== 0) return;
        touched = true;
        stage.setPointerCapture(event.pointerId);
        fromPointer(event);
    });
    stage.addEventListener('pointermove', (event) => { if (stage.hasPointerCapture(event.pointerId)) fromPointer(event); });
    // Keyboard and assistive tech: a real range input sits under the handle.
    range.hidden = false;
    range.addEventListener('input', () => { touched = true; set(Number(range.value)); });
    set(50);

    // One slow sweep the first time it scrolls into view, to show that the line moves.
    if (reducedMotion() || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const started = performance.now();
        const sweep = (now) => {
            if (touched) return;
            const t = Math.min(1, (now - started) / 1600);
            set(50 + Math.sin(t * Math.PI * 2) * 16 * (1 - t * 0.35));
            if (t < 1) requestAnimationFrame(sweep); else set(50);
        };
        requestAnimationFrame(sweep);
    }, { threshold: 0.6 });
    io.observe(stage);
}

export function initTwoRuns() {
    document.querySelectorAll('[data-two-runs]').forEach(initRuns);
    document.querySelectorAll('[data-compare]').forEach(initCompare);
}
