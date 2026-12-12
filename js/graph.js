// The pipeline node graph. Nodes are ordinary HTML laid out by CSS grid; this module draws the wires
// between them as SVG curves (so it re-flows from a left-to-right graph on desktop to a top-to-bottom
// one on a phone), and links the graph to the eight notes below it: pick either, both light up.
//
// The graph is data-driven from the markup:
//   data-node="id"            a node the wires can attach to
//   data-tool="id"            a node Miguel built or owns (becomes a button; matches a note's data-tool)
//   data-lit="a b"            the tools that light this node
//   data-wires="a>b:t1,t2; c<>d:t1"   wires on the canvas (<> is two-way) and the tools that light each

const SVG = 'http://www.w3.org/2000/svg';
const el = (name, attrs = {}) => {
    const node = document.createElementNS(SVG, name);
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
    return node;
};

export function initGraph() {
    const graph = document.querySelector('[data-graph]');
    if (!graph) return;
    const canvas = graph.querySelector('[data-g-canvas]');
    const svg = graph.querySelector('.g-wires');
    const status = graph.querySelector('[data-g-status]');
    const stepBox = graph.querySelector('[data-g-step]');
    const counter = graph.querySelector('[data-g-count]');
    const notes = [...document.querySelectorAll('[data-tools] [data-tool]')];
    const order = notes.map((note) => note.dataset.tool);
    const idleText = 'Eight things I built or own on this pipeline. Pick a numbered node or a note below, or step through with the arrows.';

    // Nodes Miguel owns become real buttons (plain text without JS, so nothing dead is focusable).
    canvas.querySelectorAll('[data-tool]').forEach((span) => {
        const button = document.createElement('button');
        button.type = 'button';
        [...span.attributes].forEach((attr) => button.setAttribute(attr.name, attr.value));
        button.append(...span.childNodes);
        button.setAttribute('aria-pressed', 'false');
        span.replaceWith(button);
    });
    // Each note's title becomes a button for the same tool.
    notes.forEach((note) => {
        const title = note.querySelector('h3');
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'tool-pick';
        button.setAttribute('aria-pressed', 'false');
        button.append(...title.childNodes);
        title.append(button);
    });

    const nodes = new Map([...canvas.querySelectorAll('[data-node]')].map((node) => [node.dataset.node, node]));
    const wires = canvas.dataset.wires.split(';').map((spec) => spec.trim()).filter(Boolean).map((spec) => {
        const [, from, arrow, to, tools] = spec.match(/^(\w+)(<>|>)(\w+):([\w,]+)$/);
        return { from, to, twoWay: arrow === '<>', tools: tools.split(','), parts: [] };
    });

    // ---- wires -------------------------------------------------------------------------------
    function draw() {
        const box = canvas.getBoundingClientRect();
        if (!box.width) return;
        const rect = (id) => {
            const r = nodes.get(id).getBoundingClientRect();
            return { left: r.left - box.left, right: r.right - box.left, top: r.top - box.top, bottom: r.bottom - box.top,
                cx: r.left - box.left + r.width / 2, cy: r.top - box.top + r.height / 2, w: r.width, h: r.height };
        };
        // A wire runs along whichever axis separates its two nodes: sideways on desktop, downwards on a phone.
        const plans = wires.map((wire) => {
            const a = rect(wire.from); const b = rect(wire.to);
            const vertical = b.top >= a.bottom - 1;
            return { wire, a, b, vertical };
        });
        // Wires that share a target spread out along its edge, in the order their sources sit.
        const slots = new Map();
        plans.forEach((plan) => {
            const key = `${plan.wire.to}:${plan.vertical}`;
            if (!slots.has(key)) slots.set(key, []);
            slots.get(key).push(plan);
        });
        slots.forEach((group) => {
            group.sort((p, q) => (p.vertical ? p.a.cx - q.a.cx : p.a.cy - q.a.cy));
            group.forEach((plan, i) => { plan.slot = (i + 1) / (group.length + 1); });
        });

        svg.replaceChildren();
        plans.forEach(({ wire, a, b, vertical, slot }, index) => {
            let d; let start; let end;
            if (vertical) {
                start = [a.cx, a.bottom]; end = [b.left + b.w * slot, b.top];
                const bend = Math.max(14, (end[1] - start[1]) / 2);
                d = `M${start[0]},${start[1]} C${start[0]},${start[1] + bend} ${end[0]},${end[1] - bend} ${end[0]},${end[1]}`;
            } else {
                start = [a.right, a.cy]; end = [b.left, b.top + b.h * slot];
                const bend = Math.max(14, (end[0] - start[0]) / 2);
                d = `M${start[0]},${start[1]} C${start[0] + bend},${start[1]} ${end[0] - bend},${end[1]} ${end[0]},${end[1]}`;
            }
            const group = el('g');
            const base = el('path', { class: 'w', d });
            // The pulse is one short dash travelling the path (pathLength 1 keeps the timing even on any length).
            const pulse = el('path', { class: 'p', d, pathLength: 1, style: `--d:${(-index * 0.37).toFixed(2)}s` });
            wire.parts = [base, pulse, el('circle', { cx: start[0], cy: start[1], r: 3 }), el('circle', { cx: end[0], cy: end[1], r: 3 })];
            if (wire.twoWay) {
                const back = el('path', { class: 'p rev', d, pathLength: 1, style: `--d:${(-index * 0.37 - 1.4).toFixed(2)}s` });
                wire.parts.push(back);
            }
            group.append(...wire.parts);
            svg.append(group);
        });
        paint();
    }

    // ---- selection ---------------------------------------------------------------------------
    let picked = null;   // set by click, the arrows or the keyboard
    let peeked = null;   // set by hover, cleared on leave

    function paint() {
        const tool = peeked ?? picked;
        canvas.classList.toggle('has-active', Boolean(tool));
        nodes.forEach((node) => node.classList.toggle('is-on', Boolean(tool) && node.dataset.lit.split(' ').includes(tool)));
        wires.forEach((wire) => wire.parts.forEach((part) => part.classList.toggle('is-on', Boolean(tool) && wire.tools.includes(tool))));
        notes.forEach((note) => note.classList.toggle('is-on', note.dataset.tool === tool));
        document.querySelectorAll('[data-g-canvas] button[data-tool], .tool-pick').forEach((button) => {
            const own = button.dataset.tool ?? button.closest('[data-tool]').dataset.tool;
            button.setAttribute('aria-pressed', String(own === picked));
        });
        counter.textContent = picked ? `${String(order.indexOf(picked) + 1).padStart(2, '0')} / ${String(order.length).padStart(2, '0')}` : 'Step through';
        const note = notes.find((item) => item.dataset.tool === tool);
        if (note) {
            const title = document.createElement('b');
            title.textContent = note.querySelector('h3').textContent.trim().replace(/^(\d+)\s*/, '$1 · ');
            status.replaceChildren(title, ' ', note.querySelector('p').textContent.replace(/\s+/g, ' ').trim());
        } else {
            status.textContent = idleText;
        }
        status.classList.toggle('is-idle', !note);
    }
    const pick = (tool) => { picked = picked === tool ? null : tool; peeked = null; paint(); };
    const step = (by) => {
        const at = order.indexOf(picked);
        if (at === -1) picked = by > 0 ? order[0] : order[order.length - 1];
        else picked = order[(at + by + order.length) % order.length];
        peeked = null;
        paint();
    };

    const toolOf = (target) => target.closest?.('button[data-tool], .tool[data-tool]')?.dataset.tool;
    canvas.addEventListener('click', (event) => { const tool = toolOf(event.target); if (tool) pick(tool); });
    // A click anywhere on a note picks it, unless the visitor is selecting its text.
    document.querySelector('[data-tools]').addEventListener('click', (event) => {
        const tool = toolOf(event.target);
        if (tool && String(getSelection()) === '') pick(tool);
    });
    // Hover previews without changing the selection (mouse only: touch would leave it stuck).
    if (matchMedia('(hover: hover)').matches) {
        [canvas, document.querySelector('[data-tools]')].forEach((area) => {
            area.addEventListener('pointerover', (event) => {
                if (event.pointerType !== 'mouse') return;
                const tool = toolOf(event.target) ?? null;
                if (tool !== peeked) { peeked = tool; paint(); }
            });
            area.addEventListener('pointerleave', () => { if (peeked) { peeked = null; paint(); } });
        });
    }
    graph.querySelector('[data-g-prev]').addEventListener('click', () => step(-1));
    graph.querySelector('[data-g-next]').addEventListener('click', () => step(1));
    graph.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && picked) { picked = null; paint(); }
    });

    stepBox.hidden = false;
    status.hidden = false;

    // Redraw when the layout changes: resize, the desktop/phone switch, late fonts.
    let frame = 0;
    const redraw = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(draw); };
    new ResizeObserver(redraw).observe(canvas);
    document.fonts?.ready.then(redraw);
    draw();

    // Pulses only run while the graph is on screen.
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(([entry]) => graph.classList.toggle('is-live', entry.isIntersecting), { rootMargin: '80px' }).observe(graph);
    } else {
        graph.classList.add('is-live');
    }
}
