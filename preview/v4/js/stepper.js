// Sketch to Mesh: walk through the eight stages in order. The rig stage is optional in the add-on,
// so the checkbox decides whether the walk-through runs it or routes around it.
// This is an illustration of the order of work; the add-on itself runs in Blender.

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function initStepper() {
    const root = document.querySelector('[data-stepper]');
    if (!root) return;
    const stages = [...root.querySelectorAll('.stage')];
    const play = root.querySelector('[data-play]');
    const label = root.querySelector('[data-play-label]');
    const option = root.querySelector('[data-s2m-opt]');
    const rig = root.querySelector('[data-rig]');
    const log = root.querySelector('[data-log]');
    const name = (stage) => stage.querySelector('b').textContent;
    let run = 0;   // bumping this cancels a walk-through that is still going

    const reset = () => {
        stages.forEach((stage) => stage.classList.remove('is-run', 'is-done', 'is-skipped'));
        const optional = root.querySelector('[data-optional]');
        optional.classList.toggle('is-skipped', !rig.checked);
        optional.querySelector('.skip-note').hidden = rig.checked;
    };

    async function walk() {
        const mine = ++run;
        reset();
        label.textContent = 'Walk through again';
        const active = stages.filter((stage) => !stage.classList.contains('is-skipped'));
        const summary = `Done: ${active.length} of ${stages.length} stages ran${rig.checked ? '' : ' (rig skipped: a static prop)'}. The asset is in Unreal with LODs and collision${rig.checked ? ', rigged' : ''}.`;
        if (reducedMotion()) {
            active.forEach((stage) => stage.classList.add('is-done'));
            log.textContent = summary;
            return;
        }
        for (const [i, stage] of active.entries()) {
            stage.classList.add('is-run');
            log.textContent = `Stage ${i + 1} of ${active.length}: ${name(stage)}`;
            await wait(620);
            if (mine !== run) return;
            stage.classList.replace('is-run', 'is-done');
        }
        log.textContent = summary;
    }

    play.addEventListener('click', walk);
    rig.addEventListener('change', () => {
        run += 1;
        reset();
        log.textContent = rig.checked ? 'Rig stage on: a Rigify rig and a UE skeleton are added before export.' : 'Rig stage off: a static prop goes straight from collision to export.';
    });
    play.hidden = false;
    option.hidden = false;
    log.hidden = false;
    reset();
    log.textContent = 'Eight stages. The rig stage only runs when the asset needs to move.';
}
