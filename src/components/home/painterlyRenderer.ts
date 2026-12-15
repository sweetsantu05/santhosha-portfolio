// @ts-nocheck
/** Canvas 2D brush engine adapted with permission from krishnagupta.web.app/painting.js.
 * Deterministic structure-tensor flow field, four tapered stroke passes and spring dynamics.
 * The algorithm is retained; ownership, sound routing and cleanup belong to this instance.
 */
import { paintings } from '../../data/artwork';
type Options = {
    root: HTMLElement;
    canvas: HTMLCanvasElement;
    initialIndex: number;
    onPaintingChange: (index: number) => void;
    onError: (src: string) => void;
    audio: {
        readonly ready: boolean;
        play: (event: string, options: {
            x: number;
            strength: number;
        }) => void;
        ruffle: (strength: number, x: number) => void;
    };
};
export function createPainterlyRenderer({ root, canvas, initialIndex, onPaintingChange, onError, audio }: Options) {
    let disposed = false, generation = 0;
    const cleanups: Array<() => void> = [], reduced = matchMedia('(prefers-reduced-motion: reduce)');
    function listen(target: EventTarget, type: string, listener: EventListener) { target.addEventListener(type, listener); cleanups.push(() => target.removeEventListener(type, listener)); }
    const t = root, n = location.href, e = canvas, o = e.getContext("2d"), i = paintings.map((p, index) => ({ src: p.image, name: p.title, y: [1, .33, .5, .5][index] })), l = 1.18;
    if (!o)
        throw new Error("Canvas 2D is unavailable");
    let s = 0, c = 0, h = 1, u = initialIndex, d = [], f = [], m = null;
    const g = 32, w = document.createElement("canvas"), p = w.getContext("2d"), M = document.createElement("canvas"), y = M.getContext("2d");
    let v = "idle", x = null, b = null, E = 0, I = 0, A = 0, C = !0;
    const k = new Set;
    let T = 0, F = 0, S = null;
    const L = new Map;
    function P(t, n, e) { let o = Math.imul(0 | t, 374761393) ^ Math.imul(0 | n, 668265263) ^ Math.imul(0 | e, 1442695041); return o = Math.imul(o ^ o >>> 13, 1274126177), o ^= o >>> 16, (o >>> 0) / 4294967296; }
    function j(t, n, e) { const o = Math.floor(t), a = Math.floor(n), r = t - o, i = n - a, l = r * r * (3 - 2 * r), s = i * i * (3 - 2 * i), c = P(o, a, e), h = P(o + 1, a, e), u = P(o, a + 1, e); return c + (h - c) * l + (u - c) * s + (c - h - u + P(o + 1, a + 1, e)) * l * s; }
    const q = (t, n, e) => t < n ? n : t > e ? e : t;
    function R(t, n, e, o) { if (o < 1)
        return t.slice(); const a = new Float32Array(n * e), r = new Float32Array(n * e), i = 2 * o + 1; for (let r = 0; r < e; r++) {
        const e = r * n;
        let l = 0;
        for (let a = -o; a <= o; a++)
            l += t[e + q(a, 0, n - 1)];
        for (let r = 0; r < n; r++)
            a[e + r] = l / i, l += t[e + Math.min(r + o + 1, n - 1)] - t[e + Math.max(r - o, 0)];
    } for (let t = 0; t < n; t++) {
        let l = 0;
        for (let r = -o; r <= o; r++)
            l += a[q(r, 0, e - 1) * n + t];
        for (let s = 0; s < e; s++)
            r[s * n + t] = l / i, l += a[Math.min(s + o + 1, e - 1) * n + t] - a[Math.max(s - o, 0) * n + t];
    } return r; }
    const D = (t, n, e, o) => R(R(t, n, e, o), n, e, o);
    function z(t) { if (t = new URL(t, n).href, L.has(t))
        return L.get(t); const e = new Promise((n, e) => { const o = new Image; o.decoding = "async", o.onload = () => n(o), o.onerror = e, o.src = t; }); return L.set(t, e), e; }
    function B(t, n, e, o) { const a = q(e / s * t.w - .5, 0, t.w - 1.001), r = q(o / c * t.h - .5, 0, t.h - 1.001), i = 0 | a, l = 0 | r, h = a - i, u = r - l, d = l * t.w + i; return n[d] * (1 - h) * (1 - u) + n[d + 1] * h * (1 - u) + n[d + t.w] * (1 - h) * u + n[d + t.w + 1] * h * u; }
    function O(t, n, e) { const o = q(Math.round(n / s * t.w - .5), 0, t.w - 1), a = q(Math.round(e / c * t.h - .5), 0, t.h - 1); return t.angle[a * t.w + o]; }
    const H = true;
    function Q(t, n) { const e = t / s * 2 - 1, o = n / c * 2 - 1; return H ? .7 * Math.max(Math.abs(e), Math.abs(o)) : Math.pow(Math.pow(Math.abs(e), 4.5) + Math.pow(Math.abs(o), 4.5), 1 / 4.5) - (.13 * (j(.014 * t, .014 * n, 7) - .5) + .05 * (j(.055 * t, .055 * n, 11) - .5)); }
    const W = (t, n) => q((1 - Q(t, n)) / .08, 0, 1), X = document.createElement("canvas");
    function U(t) { t.setTransform(1, 0, 0, 1, 0, 0), t.globalCompositeOperation = "destination-in", t.drawImage(X, 0, 0), t.globalCompositeOperation = "source-over"; }
    function Y(t, n, e) { const o = new Path2D, a = [], r = []; for (let o = 0; o <= 8; o++) {
        const i = o / 8, l = (i - .5) * t, s = e * t * ((i - .5) * (i - .5) - .25);
        let c = .5 * n * (.62 + .38 * Math.sin(Math.PI * Math.min(1, 1.6 * i)));
        i > .6 && (c *= 1 - (i - .6) / .4 * .62), a.push(l, s - c), r.push(l, s + c);
    } const i = (r[1] - a[1]) / 2; o.moveTo(a[0], a[1]); for (let t = 1; t <= 8; t++)
        o.lineTo(a[2 * t], a[2 * t + 1]); o.lineTo(r[16], r[17]); for (let t = 7; t >= 0; t--)
        o.lineTo(r[2 * t], r[2 * t + 1]); return o.arc(a[0], a[1] + i, i, Math.PI / 2, 1.5 * Math.PI), o.closePath(), o; }
    const G = [{ wid: [18, 26], len: [26, 46], gap: 15, keep: () => 1, tone: "wash", alpha: 1, jitter: .05, win: [0, 650], grow: 230 }, { wid: [8, 12], len: [15, 30], gap: 9, keep: t => .5 + .5 * t, tone: "soft", alpha: .93, jitter: .07, win: [560, 1450], grow: 190 }, { wid: [3, 5], len: [8, 18], gap: 6, keep: t => .95 * t, tone: "sharp", alpha: .9, jitter: .08, win: [1350, 2250], grow: 150 }, { wid: [1.3, 2.2], len: [6, 12], gap: 5, keep: t => 1.7 * Math.max(0, t - .5), tone: "sharp", alpha: .95, jitter: .1, win: [2150, 2650], grow: 120 }];
    function J(t, n, e, o) { const a = (18 + 34 * o()) * Math.PI / 180, r = Math.cos(a), i = Math.sin(a), l = [.213 + .787 * r - .213 * i, .715 - .715 * r - .715 * i, .072 - .072 * r + .928 * i, .213 - .213 * r + .143 * i, .715 + .285 * r + .14 * i, .072 - .072 * r - .283 * i, .213 - .213 * r - .787 * i, .715 - .715 * r + .715 * i, .072 + .928 * r + .072 * i]; let s = l[0] * t + l[1] * n + l[2] * e, c = l[3] * t + l[4] * n + l[5] * e, h = l[6] * t + l[7] * n + l[8] * e; const u = .299 * s + .587 * c + .114 * h; return s = u + 1.35 * (s - u), c = u + 1.35 * (c - u), h = u + 1.35 * (h - u), s += .24 * (255 - s), c += .24 * (255 - c), h += .24 * (255 - h), "rgb(" + (0 | q(s, 0, 255)) + "," + (0 | q(c, 0, 255)) + "," + (0 | q(h, 0, 255)) + ")"; }
    function K(t, n, e, o) { const a = n / s, r = e / c; let i; return i = 0 === t ? (a + r) / 2 : 1 === t ? (a + (1 - r)) / 2 : 2 === t ? Math.hypot(a - .5, r - .5) / .71 : o(), i + .35 * (o() - .5); }
    function N(t, n, e) { const o = n.a + n.oa, a = Math.cos(o), r = Math.sin(o), i = n.x + n.ox, l = n.y + n.oy; if (e < 1) {
        const o = (s = Math.max(0, e), 1 - Math.pow(1 - s, 3)), c = .5 * n.len * (1 - o);
        t.setTransform(h * a * o, h * r * o, -h * r, h * a, h * (i - a * c), h * (l - r * c));
    }
    else
        t.setTransform(h * a, h * r, -h * r, h * a, h * i, h * l); var s; t.fillStyle = n.color, t.fill(n.path); }
    function V(t) { t.setTransform(1, 0, 0, 1, 0, 0), t.clearRect(0, 0, t.canvas.width, t.canvas.height); }
    function Z() { if (import.meta.env.DEV) { t.dataset.movingStrokes = String(k.size); t.dataset.idleSweep = String(Boolean(S)); } V(o), o.drawImage(w, 0, 0); for (let t = 0; t < f.length; t++) {
        const n = f[t];
        if (N(o, n, 1), n.oa || n.ox || n.oy) {
            const t = Math.min(.8, 1.1 * Math.abs(n.oa) + 6 * Math.abs(n.va) + .035 * Math.hypot(n.ox, n.oy));
            t > .02 && (o.globalAlpha = t, o.fillStyle = n.lit, o.fill(n.path), o.globalAlpha = 1);
        }
    } U(o); }
    function $(t, n) { !x || n <= 0 || (t.setTransform(1, 0, 0, 1, 0, 0), t.globalAlpha = n, t.imageSmoothingQuality = "high", t.drawImage(x, 0, 0, t.canvas.width, t.canvas.height), t.globalAlpha = 1); }
    let _ = 0;
    function tt(t, n, e, o, a) { const r = Math.hypot(e, o); if (r < .3 || !m)
        return; const i = 64, l = e / r, s = o / r, c = Math.min(r, 36) * a, h = q(Math.floor((t - i) / g), 0, m.cols - 1), u = q(Math.floor((t + i) / g), 0, m.cols - 1), d = q(Math.floor((n - i) / g), 0, m.rows - 1), f = q(Math.floor((n + i) / g), 0, m.rows - 1); for (let e = d; e <= f; e++)
        for (let o = h; o <= u; o++) {
            const a = m.cells[e * m.cols + o];
            for (let e = 0; e < a.length; e++) {
                const o = a[e], r = o.x - t, h = o.y - n, u = r * r + h * h;
                if (u > i * i)
                    continue;
                const d = 1 - Math.sqrt(u) / i, f = d * d;
                o.vx += l * c * f * .13, o.vy += s * c * f * .13;
                const m = o.a + o.oa, g = Math.cos(m) * s - Math.sin(m) * l;
                o.va += g * c * f * .011 / (.5 + .08 * o.wid), k.add(o);
            }
        } at(); }
    let nt = 0;
    function et(t) { if (A = 0, !C)
        return; if (document.documentElement.classList.contains("theme-vt"))
        return nt = 0, void (A = requestAnimationFrame(et)); const n = nt ? q((t - nt) / 16.67, .25, 3) : 1; if (nt = t, "painting" === v)
        return function (t) { for (function (t) { if (!audio || !audio.ready || t < _)
            return void (_ = t); let n = null; for (let e = I; e < d.length; e++) {
            const o = d[e];
            if (o.born > _ && o.born <= t) {
                n = o;
                break;
            }
        } if (_ = t, !n)
            return; const o = e.getBoundingClientRect(); audio.play("stroke", { x: o.left + n.x * (o.width / s), strength: 0 === n.pass ? 1 : .55 }); }(t); I < d.length && t >= d[I].born + d[I].grow;)
            N(y, d[I], 1), I++; V(o), b && o.drawImage(b, 0, 0), $(o, (t => q((t - 250) / 900, 0, 1))(t)), o.drawImage(M, 0, 0); for (let n = I; n < d.length; n++) {
            const e = d[n];
            e.born > t || N(o, e, (t - e.born) / e.grow);
        } return U(o), I >= d.length; }(t - E) && rt(), void at(); "live" === v && (function (t) { if (reduced.matches || S || t - T < 5e3 || t < F)
        return; const n = Math.random, e = n() < .5, o = c * (.2 + .6 * n()); S = { x: e ? -20 : s + 20, y: o, dx: (e ? 1 : -1) * (5 + 3 * n()), dy: 3 * (n() - .5), curve: .08 * (n() - .5) }, F = t + 7e3 + 5e3 * n(); }(t), function (t) { if (!S)
        return; const n = S; n.dy += n.curve * t; const e = n.dx * t, o = n.dy * t; n.x += e, n.y += o, tt(n.x, n.y, e, o, .45), (n.x < -40 || n.x > s + 40 || n.y < -40 || n.y > c + 40) && (S = null); }(n), k.size && (function (t) { for (const n of k)
        n.va += (-.075 * n.oa - .15 * n.va) * t, n.vx += (-.065 * n.ox - .15 * n.vx) * t, n.vy += (-.065 * n.oy - .15 * n.vy) * t, n.oa = q(n.oa + n.va * t, -1.4, 1.4), n.ox = q(n.ox + n.vx * t, -16, 16), n.oy = q(n.oy + n.vy * t, -16, 16), Math.abs(n.oa) + Math.abs(n.va) < .002 && Math.abs(n.ox) + Math.abs(n.oy) + Math.abs(n.vx) + Math.abs(n.vy) < .03 && (n.oa = n.ox = n.oy = n.va = n.vx = n.vy = 0, k.delete(n)); }(n), Z()), k.size || S ? at() : (nt = 0, clearTimeout(ot), C && (ot = setTimeout(at, Math.max(500, F - performance.now()))))); }
    let ot = 0;
    function at() { !disposed && !A && C && (A = requestAnimationFrame(et)); }
    function rt() { V(p), $(p, 1); for (const t of d)
        0 === t.pass && N(p, t, 1); p.setTransform(1, 0, 0, 1, 0, 0), f = d.filter(t => t.pass > 0), function () { const t = Math.ceil(s / g) + 1, n = Math.ceil(c / g) + 1; m = { cols: t, rows: n, cells: Array.from({ length: t * n }, () => []) }, f.forEach(e => { const o = q(Math.floor(e.x / g), 0, t - 1), a = q(Math.floor(e.y / g), 0, n - 1); m.cells[a * t + o].push(e); }); }(), b = null, v = "live", t.dataset.paintingPhase = v, Z(), F = performance.now() + 3500, t.classList.add("is-live"); }
    function it() { const t = e.getBoundingClientRect(); h = Math.min(2, window.devicePixelRatio || 1), s = Math.round(t.width), c = Math.round(t.height); for (const t of [e, w, M])
        t.width = Math.round(s * h), t.height = Math.round(c * h); !function () { const t = Math.max(1, Math.ceil(s / 2)), n = Math.max(1, Math.ceil(c / 2)), o = document.createElement("canvas"); o.width = t, o.height = n; const a = o.getContext("2d"), r = a.createImageData(t, n), i = r.data; for (let e = 0; e < n; e++)
        for (let n = 0; n < t; n++) {
            let o = q((.95 - Q(2 * n + 1, 2 * e + 1)) / .19, 0, 1);
            o = o * o * (3 - 2 * o), o > 0 && o < 1 && (o = q(o + .5 * (P(n, e, 3) - .5) * (1 - Math.abs(2 * o - 1)), 0, 1)), i[4 * (e * t + n) + 3] = 255 * o;
        } a.putImageData(r, 0, 0), X.width = e.width, X.height = e.height; const l = X.getContext("2d"); l.imageSmoothingQuality = "high", l.drawImage(o, 0, 0, X.width, X.height); }(); }
    let lt = 0;
    async function st(n, { animate: o = !0, over: h = !1 } = {}) { const build = ++generation; v = "loading"; t.dataset.paintingPhase = v; const u = i[n]; let f; try {
        f = await z(u.src);
    }
    catch (error) {
        if (!disposed && build === generation)
            onError(u.src);
        return;
    } if (disposed || build !== generation)
        return; const m = performance.now(), g = function (t, n = .5) { const e = s / c, o = 170, a = Math.max(8, Math.round(170 / e)), r = document.createElement("canvas"); r.width = o, r.height = a; const i = r.getContext("2d", { willReadFrequently: !0 }); let h = t.naturalWidth, u = t.naturalHeight; h / u > e ? h = u * e : u = h / e, i.drawImage(t, (t.naturalWidth - h) / 2, (t.naturalHeight - u) * n, h, u, 0, 0, o, a); const d = i.getImageData(0, 0, o, a).data, f = o * a, m = new Float32Array(f), g = new Float32Array(f), w = new Float32Array(f), p = new Float32Array(f); for (let t = 0; t < f; t++)
        m[t] = d[4 * t], g[t] = d[4 * t + 1], w[t] = d[4 * t + 2], p[t] = .299 * m[t] + .587 * g[t] + .114 * w[t]; const M = D(p, o, a, 1), y = new Float32Array(f), v = new Float32Array(f), x = new Float32Array(f), b = new Float32Array(f); for (let t = 1; t < a - 1; t++)
        for (let n = 1; n < 169; n++) {
            const e = t * o + n, a = M[e - o + 1] + 2 * M[e + 1] + M[e + o + 1] - (M[e - o - 1] + 2 * M[e - 1] + M[e + o - 1]), r = M[e + o - 1] + 2 * M[e + o] + M[e + o + 1] - (M[e - o - 1] + 2 * M[e - o] + M[e - o + 1]);
            y[e] = a * a, v[e] = r * r, x[e] = a * r, b[e] = Math.sqrt(a * a + r * r);
        } const E = D(y, o, a, 4), I = D(v, o, a, 4), A = D(x, o, a, 4), C = new Float32Array(f); for (let t = 0; t < f; t++)
        C[t] = .5 * Math.atan2(2 * A[t], E[t] - I[t]) + Math.PI / 2; const k = D(b, o, a, 2), T = Float32Array.from(k).sort(), F = T[Math.floor(.95 * T.length)] || 1; for (let t = 0; t < f; t++)
        k[t] = Math.min(1, k[t] / F); const S = [D(m, o, a, 4), D(g, o, a, 4), D(w, o, a, 4)], L = document.createElement("canvas"); L.width = o, L.height = a; const P = L.getContext("2d"), j = P.createImageData(o, a); for (let t = 0; t < f; t++) {
        const n = .299 * S[0][t] + .587 * S[1][t] + .114 * S[2][t];
        j.data[4 * t] = q(n + (S[0][t] - n) * l, 0, 255), j.data[4 * t + 1] = q(n + (S[1][t] - n) * l, 0, 255), j.data[4 * t + 2] = q(n + (S[2][t] - n) * l, 0, 255), j.data[4 * t + 3] = 255;
    } return P.putImageData(j, 0, 0), { w: o, h: a, angle: C, detail: k, ground: L, sharp: [m, g, w], soft: [D(m, o, a, 1), D(g, o, a, 1), D(w, o, a, 1)], wash: S }; }(f, u.y); await new Promise(t => setTimeout(t, 0)); if (disposed || build !== generation)
        return; const w = function (t, n) { const e = (o = n, function () { o = 1831565813 + (o |= 0) | 0; let t = Math.imul(o ^ o >>> 15, 1 | o); return t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t, ((t ^ t >>> 14) >>> 0) / 4294967296; }); var o; const a = [], r = Math.min(1, Math.max(.72, s / 460)); return G.forEach((n, o) => { const i = n.gap * r, h = []; for (let a = -i / 2; a < c + i; a += i)
        for (let c = -i / 2; c < s + i; c += i) {
            const s = c + (e() - .5) * i * 1.1, u = a + (e() - .5) * i * 1.1, d = W(s, u);
            if (d <= 0 || e() > 1.6 * d)
                continue;
            const f = B(t, t.detail, s, u);
            if (e() > n.keep(f))
                continue;
            const m = t[n.tone], g = 1 + 2 * (e() - .5) * n.jitter;
            let w = B(t, m[0], s, u) * g + 10 * (e() - .5), p = B(t, m[1], s, u) * g + 10 * (e() - .5), M = B(t, m[2], s, u) * g + 10 * (e() - .5);
            const y = .299 * w + .587 * p + .114 * M;
            w = 0 | q(y + (w - y) * l, 0, 255), p = 0 | q(y + (p - y) * l, 0, 255), M = 0 | q(y + (M - y) * l, 0, 255);
            const v = n.alpha, x = (n.len[0] + e() * (n.len[1] - n.len[0])) * r, b = (n.wid[0] + e() * (n.wid[1] - n.wid[0])) * r;
            let E = O(t, s, u) + .4 * (e() - .5);
            e() < .5 && (E += Math.PI), h.push({ x: s, y: u, a: E, len: x, wid: b, path: Y(x, b, .5 * (e() - .5)), color: "rgba(" + w + "," + p + "," + M + "," + v.toFixed(3) + ")", lit: J(w, p, M, e), pass: o, key: K(o, s, u, e), born: 0, grow: n.grow, ox: 0, oy: 0, oa: 0, vx: 0, vy: 0, va: 0 });
        } h.sort((t, n) => t.key - n.key); const [u, d] = n.win; h.forEach((t, n) => { t.born = u + (d - u) * (n / Math.max(1, h.length - 1)); }), a.push(...h); }), a; }(g, 1337 + 101 * n); if (lt = performance.now() - m, x = g.ground, b = null, h && (b = function () { const t = document.createElement("canvas"); return t.width = e.width, t.height = e.height, t; }(), b.getContext("2d").drawImage(e, 0, 0)), k.clear(), S = null, d = w, I = 0, V(y), onPaintingChange(n), t.dataset.strokeCount = String(d.length), t.dataset.buildMs = lt.toFixed(1), e.setAttribute("aria-label", "Interactive painting, " + u.name + ", redrawn as brush strokes. Move over it to ruffle the paint; click for another."), (!o || reduced.matches)) {
        for (const t of d)
            N(y, t, 1);
        return I = d.length, void rt();
    } v = "painting", t.dataset.paintingPhase = v, t.classList.remove("is-live"), E = performance.now(), at(); }
    function ct() { return !disposed && "live" === v && (u = (u + 1) % i.length, st(u, { over: !0 }), z(i[(u + 1) % i.length].src), !0); }
    const controller = { next: ct, restart: function () { return !disposed && "live" === v && (V(o), st(u, { over: !1 }), !0); }, get count() { return i.length; }, get lastBuild() { return lt; }, dispose };
    let ht = null, ut = null;
    function dt(t) { const n = e.getBoundingClientRect(); return { x: (t.clientX - n.left) * (s / n.width), y: (t.clientY - n.top) * (c / n.height) }; }
    function ft(t) { window.motion && window.motion.haptic(t); }
    listen(e, "pointermove", t => { if ("live" !== v)
        return void (ht = dt(t)); const n = t.getCoalescedEvents ? t.getCoalescedEvents() : [t]; let e = 0; for (const o of n.length ? n : [t]) {
        const t = dt(o);
        ht && (tt(t.x, t.y, t.x - ht.x, t.y - ht.y, 1), e += Math.hypot(t.x - ht.x, t.y - ht.y)), ht = t;
    } T = performance.now(), audio && k.size && e > .5 && audio.ruffle(Math.min(1, e / 26), t.clientX), "touch" === t.pointerType && k.size > 40 && ft("detent"); }), listen(e, "pointerleave", () => { ht = null; }), listen(e, "pointerdown", t => { ut = dt(t); }), listen(e, "pointerup", t => { if (!ut)
        return; const n = dt(t); Math.hypot(n.x - ut.x, n.y - ut.y) < 8 && ct() && ft("brush"), ut = null; }), listen(e, "pointercancel", () => { ut = null, ht = null; }), listen(e, "keydown", t => { "Enter" !== t.key && " " !== t.key || (t.preventDefault(), ct()); });
    let mt = !0, gt = 0;
    function wt() { const t = C; C = mt && !document.hidden, t && !C && (gt = performance.now()), !t && C && (gt && "painting" === v && (E += performance.now() - Math.max(gt, E)), gt = 0, nt = 0, at()); }
    const intersection = new IntersectionObserver(t => { mt = t[0].isIntersecting, wt(); }, { threshold: .01 });
    intersection.observe(e);
    listen(document, "visibilitychange", wt);
    let pt = 0, Mt = 0;
    const resize = new ResizeObserver(() => { const t = Math.round(e.getBoundingClientRect().width); Mt ? t !== Mt && (Mt = t, clearTimeout(pt), pt = setTimeout(() => { it(), st(u, { animate: !1 }); }, 150)) : Mt = t; });
    resize.observe(e);
    let started = false, initialTimer = 0;
    const entrance = new MutationObserver(start);
    function start() { if (started || disposed)
        return; const state = document.documentElement.dataset.entrance; if (state === "pending" || state === "active")
        return; started = true; entrance.disconnect(); initialTimer = setTimeout(() => { if (!disposed) {
        it();
        st(u);
    } }, 350); }
    entrance.observe(document.documentElement, { attributes: true, attributeFilter: ["data-entrance"] });
    start();
    function dispose() { disposed = true; generation++; cancelAnimationFrame(A); clearTimeout(ot); clearTimeout(pt); clearTimeout(initialTimer); intersection.disconnect(); resize.disconnect(); entrance.disconnect(); cleanups.forEach(fn => fn()); k.clear(); L.clear(); d = []; f = []; m = null; x = b = null; for (const offscreen of [w, M, X])
        offscreen.width = offscreen.height = 0; }
    return controller;
}
