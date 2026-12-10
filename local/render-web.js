// Browser renderer for the GitHub Pages build: the same stage.html as the Node renderer, but every
// frame is rasterised in the page (DOM → SVG foreignObject → canvas) and encoded with WebCodecs
// (H.264 + AAC) into an MP4 by mp4-muxer. Carousels become PNGs + a ZIP. Needs desktop Chrome/Edge.
import { Muxer, ArrayBufferTarget } from "./mp4-muxer.mjs?v=1796929728940";
import { decode } from "./align.js?v=1796929728940";

const FPS = 30, SR = 48000;

/* ── hidden full-size stage ──────────────────────────── */
async function openStage(height) {
  const f = document.createElement("iframe");
  Object.assign(f.style, { position: "fixed", left: "-20000px", top: "0", width: "1080px", height: height + "px", border: "0" });
  f.src = "stage.html?v=1796929728929";
  document.body.appendChild(f);
  await new Promise((ok) => f.addEventListener("load", ok, { once: true }));
  const w = f.contentWindow;
  for (let i = 0; i < 200 && !w.ready; i++) await new Promise((r) => setTimeout(r, 25));
  return { f, w, doc: f.contentDocument, close: () => f.remove() };
}

/* ── DOM → canvas ────────────────────────────────────── */
const toDataURL = (blob) => new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(blob); });
const fontCache = new Map(), imgCache = new Map();

// stage.css + the @font-face rules (one merged latin + Czech file per face), woff2 inlined
async function stageCSS(doc) {
  let css = "";
  for (const l of doc.querySelectorAll('link[rel="stylesheet"]')) {
    const href = l.href;
    if (!fontCache.has(href)) {
      let text = await fetch(href).then((r) => r.text());
      if (/@font-face/.test(text)) {
        const blocks = text.split(/(?=\/\*)/).filter((b) => /@font-face/.test(b));
        text = "";
        for (const b of blocks) {
          const m = b.match(/url\(([^)]+\.woff2)\)/); if (!m) continue;
          const data = await toDataURL(await fetch(new URL(m[1], href)).then((r) => r.blob()));
          text += b.replace(/src:[^;]+;/, `src: url(${data}) format('woff2');`);
        }
      }
      fontCache.set(href, text);
    }
    css += fontCache.get(href) + "\n";
  }
  return css;
}
// photos → JPEG data URLs (max 1400 px), cached for the whole render
async function inlineImage(url) {
  if (url.startsWith("data:")) return url;
  if (!imgCache.has(url)) imgCache.set(url, (async () => {
    const bmp = await createImageBitmap(await fetch(url).then((r) => r.blob()));
    const k = Math.min(1, 1400 / Math.max(bmp.width, bmp.height));
    const c = new OffscreenCanvas(Math.round(bmp.width * k), Math.round(bmp.height * k));
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    return toDataURL(await c.convertToBlob({ type: "image/jpeg", quality: 0.9 }));
  })());
  return imgCache.get(url);
}

function makeRaster(stage, css, width, height) {
  const canvas = new OffscreenCanvas(width, height), g = canvas.getContext("2d");
  const ser = new XMLSerializer(), base = stage.ownerDocument.baseURI;
  return async () => {
    let html = "";
    for (const el of stage.children) if (el.style.display !== "none") html += ser.serializeToString(el);
    // absolute → inlined images
    const found = [...html.matchAll(/url\((?:&quot;|'|")?([^"')&]+)(?:&quot;|'|")?\)/g)].map((m) => m[1]).filter((u) => !u.startsWith("data:") && !u.startsWith("#"));
    for (const u of new Set(found)) html = html.split(u).join(await inlineImage(new URL(u, base).href));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><foreignObject x="0" y="0" width="100%" height="100%">` +
      `<div xmlns="http://www.w3.org/1999/xhtml"><style>${css}</style><div id="stage" class="${stage.className}">${html}</div></div></foreignObject></svg>`;
    const img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    await img.decode();
    g.fillStyle = "#000"; g.fillRect(0, 0, width, height);
    g.drawImage(img, 0, 0);
    return canvas;
  };
}

/* ── audio ───────────────────────────────────────────── */
// Everything is synthesized here (no licensed music): a 120 BPM hockey-arena beat that ducks
// under the voice, plus sound design tied to the scenes — whoosh on every cut, pop on each clue,
// ticks on the countdown, a drop + impact on the reveal.
const rnd = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2147483648) - 1;

// Energetic short-form bed, 128 BPM (the stage pulses on the same grid): four-on-the-floor kick, clap,
// 16th hats with open hats on the off-beats, off-beat bass and detuned-saw chord stabs that pump against the kick
// (sidechain feel), a snare fill at the end of every 4-bar phrase, a riser + drop-out into the reveal.
export const BPM = 128;
function beat(total, scenes) {
  const n = Math.ceil(total * SR), L = new Float32Array(n), Rr = new Float32Array(n), noise = rnd(99);
  const spb = 60 / BPM, s16 = spb / 4;
  const CH = [[110, 130.81, 164.81], [87.31, 110, 130.81], [130.81, 164.81, 196], [98, 123.47, 146.83]]; // Am F C G
  const reveal = scenes.find((x) => x.type === "greveal"), count = scenes.find((x) => x.type === "gcount");
  const cta = scenes.find((x) => x.type === "cta");
  const add = (buf, at, len, fn) => { const a = Math.max(0, Math.floor(at * SR)); for (let i = 0; i < len * SR && a + i < n; i++) buf[a + i] += fn(i / SR); };
  const both = (at, len, fn, pan = 0) => { add(L, at, len, (x) => fn(x) * (1 - Math.max(0, pan))); add(Rr, at, len, (x) => fn(x) * (1 + Math.min(0, pan))); };
  const quiet = (t) => (reveal && t >= reveal.start - 0.9 && t < reveal.start) ? 1 : 0;        // drop-out before the reveal
  const soft = (t) => count && t >= count.start && t < count.end;                               // countdown: kick + ticks only
  for (let b = 0; b * spb < total; b++) {
    const t = b * spb, bar = Math.floor(b / 4), inBar = b % 4, phraseEnd = bar % 4 === 3 && inBar === 3;
    if (quiet(t)) continue;
    // kick: pitch-swept sine + click
    let ph = 0;
    both(t, 0.3, (x) => { ph += (2 * Math.PI * (48 + 130 * Math.exp(-x * 38))) / SR; return Math.sin(ph) * Math.exp(-x * 9) * 0.95 + (x < 0.004 ? 0.4 * (1 - x / 0.004) : 0); });
    if (soft(t)) continue;
    // clap on 2 & 4 (three quick noise bursts + short tail)
    if (inBar === 1 || inBar === 3) for (const o of [0, 0.011, 0.022]) { let p = 0; both(t + o, 0.18, (x) => { const v = noise(); const hp = v - p; p = v; return hp * 0.42 * Math.exp(-x * (o === 0.022 ? 16 : 60)); }, 0); }
    // hats: 16ths, open hat on the off-beat
    for (let k = 0; k < 4; k++) {
      const open = k === 2, at = t + k * s16; let p = 0;
      both(at, open ? 0.16 : 0.035, (x) => { const v = noise(); const hp = v - p; p = v; return hp * (open ? 0.17 : k % 2 ? 0.09 : 0.06) * Math.exp(-x * (open ? 18 : 120)); }, open ? 0.25 : -0.2);
    }
    // off-beat bass (8th after the kick), pumping
    const ch = CH[bar % 4], root = ch[0] / 2;
    let bp = 0; both(t + spb / 2, spb / 2, (x) => { bp += (2 * Math.PI * root) / SR; return Math.tanh(Math.sin(bp) * 3 + 0.5 * Math.sin(bp * 2)) * 0.34 * Math.min(1, x / 0.01) * Math.exp(-x * 3); });
    // detuned-saw chord stab on the off-beat, pumping against the kick
    for (const [f, pan] of ch.map((f, i) => [f * 2, [-0.35, 0, 0.35][i]])) for (const det of [-0.006, 0.006]) {
      let sp = Math.random(), lp = 0;
      both(t + spb / 2, spb * 0.45, (x) => { sp = (sp + (f * (1 + det)) / SR) % 1; const saw = 2 * sp - 1; lp += 0.18 * (saw - lp); return lp * 0.06 * Math.exp(-x * 5); }, pan);
    }
    // snare fill at the end of each 4-bar phrase
    if (phraseEnd) for (let k = 0; k < 4; k++) { let p = 0; both(t + k * s16, 0.09, (x) => { const v = noise(); const hp = v - p; p = v; return (hp * 0.3 + Math.sin(2 * Math.PI * 200 * x) * 0.15) * (0.5 + k * 0.17) * Math.exp(-x * 30); }); }
  }
  // riser into the reveal (and into the CTA when there is no reveal)
  const target = reveal || cta;
  if (target && target.start > 2) { let lp = 0; both(target.start - 1.6, 1.6, (x) => { const k = x / 1.6; lp += (0.02 + 0.5 * k * k) * (noise() - lp); return lp * 0.5 * k * k; }); }
  // gentle glue: soft clip
  for (let i = 0; i < n; i++) { L[i] = Math.tanh(L[i] * 1.1) * 0.9; Rr[i] = Math.tanh(Rr[i] * 1.1) * 0.9; }
  return [L, Rr];
}

function sfx(total, scenes) {
  const n = Math.ceil(total * SR), out = new Float32Array(n), noise = rnd(7);
  const add = (at, len, fn) => { const a = Math.max(0, Math.floor(at * SR)); for (let i = 0; i < len * SR && a + i < n; i++) out[a + i] += fn(i / SR); };
  scenes.forEach((s, k) => {
    if (k > 0) { let lp = 0; add(s.start - 0.16, 0.32, (x) => { const c = 0.02 + 0.5 * Math.sin(Math.PI * x / 0.32); lp += c * (noise() - lp); return lp * 0.9 * Math.sin(Math.PI * x / 0.32); }); }
    if (s.type === "gclue") { let ph = 0; add(s.start + 0.05, 0.16, (x) => { ph += (2 * Math.PI * (880 + 1800 * x)) / SR; return Math.sin(ph) * 0.28 * Math.exp(-x * 26); }); }
    if (s.type === "gcount") { const step = Math.max(0.6, (s.end - s.start - 0.3) / 3); for (let i = 0; i < 3; i++) add(s.start + i * step, 0.09, (x) => Math.sin(2 * Math.PI * (i === 2 ? 1568 : 1175) * x) * 0.32 * Math.exp(-x * 40)); }
    if (s.type === "greveal") {
      let ph = 0; add(s.start, 0.7, (x) => { ph += (2 * Math.PI * (38 + 120 * Math.exp(-x * 18))) / SR; return Math.sin(ph) * Math.exp(-x * 5) * 1.0; });
      let lp = 0; add(s.start, 1.4, (x) => { lp += 0.35 * (noise() - lp); return (noise() - lp) * 0.32 * Math.exp(-x * 3.2); });
    }
  });
  return out;
}

async function soundtrack(spec, tl, voice, voiceBlob) {
  const len = Math.ceil(tl.total * SR), ctx = new OfflineAudioContext(2, len, SR);
  const bus = ctx.createDynamicsCompressor(); // limiter on the mix
  bus.threshold.value = -8; bus.knee.value = 3; bus.ratio.value = 20; bus.attack.value = 0.001; bus.release.value = 0.12;
  const trim = ctx.createGain(); trim.gain.value = 0.85;
  bus.connect(trim); trim.connect(ctx.destination);
  const scenes = tl.scenes.map((x, i) => ({ ...x, type: spec.scenes[i]?.type }));
  const buf = (data) => { const b = ctx.createBuffer(1, len, SR); b.copyToChannel(data, 0); const s = ctx.createBufferSource(); s.buffer = b; return s; };

  let vb = null, vgain = 1;
  if (voice && voiceBlob) {
    vb = await decode(voiceBlob);
    const d = vb.getChannelData(0); let sum = 0, cnt = 0;
    for (let i = 0; i < d.length; i++) { const v = d[i] * d[i]; if (v > 1e-5) { sum += v; cnt++; } }
    vgain = Math.min(8, 0.18 / Math.max(Math.sqrt(sum / Math.max(1, cnt)), 1e-4)); // speech at a steady level
  }
  if (spec.music !== false) {
    const [bl, br] = beat(tl.total, scenes), mb = ctx.createBuffer(2, len, SR); mb.copyToChannel(bl.subarray(0, len), 0); mb.copyToChannel(br.subarray(0, len), 1);
    const m = ctx.createBufferSource(); m.buffer = mb; const g = ctx.createGain(), base = vb ? 0.2 : 0.36;
    // sidechain-style ducking: follow the voice envelope (20 ms steps), fade in/out at the ends
    g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(base, 0.15);
    if (vb) {
      const d = vb.getChannelData(0), at = voice.at ?? 0.25, step = Math.round(vb.sampleRate * 0.02);
      for (let i = 0; i < d.length; i += step) {
        let pk = 0; for (let k = i; k < Math.min(i + step, d.length); k++) pk = Math.max(pk, Math.abs(d[k]));
        const t = at + i / vb.sampleRate; if (t > 0.15 && t < tl.total - 0.7) g.gain.setTargetAtTime(pk > 0.02 ? base * 0.5 : base, t, 0.05);
      }
    }
    g.gain.setValueAtTime(base, Math.max(0.2, tl.total - 0.7)); g.gain.linearRampToValueAtTime(0, tl.total);
    m.connect(g); g.connect(bus); m.start(0);
  }
  if (spec.sound !== "none") { const fx = buf(sfx(tl.total, scenes)), g = ctx.createGain(); g.gain.value = vb ? 0.55 : 0.8; fx.connect(g); g.connect(bus); fx.start(0); }
  if (vb) { const g = ctx.createGain(); g.gain.value = vgain; const s = ctx.createBufferSource(); s.buffer = vb; s.connect(g); g.connect(bus); s.start(voice.at ?? 0.25); }
  return ctx.startRendering();
}

// full mix as WAV for the studio preview (so play-back = exactly what the MP4 will sound like)
export async function previewMix(spec, tl, voice, voiceBlob) {
  const a = await soundtrack(spec, tl, voice, voiceBlob), n = a.length, L = a.getChannelData(0), R = a.getChannelData(1);
  const b = new ArrayBuffer(44 + n * 4), v = new DataView(b), str = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, "RIFF"); v.setUint32(4, 36 + n * 4, true); str(8, "WAVE"); str(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true);
  v.setUint32(24, SR, true); v.setUint32(28, SR * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); str(36, "data"); v.setUint32(40, n * 4, true);
  for (let i = 0, o = 44; i < n; i++, o += 4) { v.setInt16(o, Math.max(-1, Math.min(1, L[i])) * 32767, true); v.setInt16(o + 2, Math.max(-1, Math.min(1, R[i])) * 32767, true); }
  return new Blob([b], { type: "audio/wav" });
}

async function pickCodec(list, Kind, base) {
  for (const codec of list) {
    const { supported } = await Kind.isConfigSupported({ ...base, codec }).catch(() => ({}));
    if (supported) return codec;
  }
  return null;
}

/* ── reel → MP4 ──────────────────────────────────────── */
export async function renderReel(spec, catalog, voice, voiceBlob, { onProgress = () => {} } = {}) {
  if (!("VideoEncoder" in window)) throw new Error("Tenhle prohlížeč neumí kódovat video — otevři to v Chromu na počítači");
  const W = 1080, H = 1920;
  const st = await openStage(H);
  try {
    const tl = await st.w.loadReel(spec, catalog, voice);
    await st.w.preload();
    const raster = makeRaster(st.doc.getElementById("stage"), await stageCSS(st.doc), W, H);

    const vbase = { width: W, height: H, bitrate: 9_000_000, framerate: FPS };
    const vcodec = await pickCodec(["avc1.640028", "avc1.4d0028", "avc1.640032", "avc1.42003e"], VideoEncoder, vbase);
    if (!vcodec) throw new Error("Prohlížeč neumí H.264 — použij Chrome nebo Edge");
    const audio = await soundtrack(spec, tl, voice, voiceBlob);
    const abase = { sampleRate: SR, numberOfChannels: 2, bitrate: 192_000 };
    const acodec = await pickCodec(["mp4a.40.2"], AudioEncoder, abase).then((c) => c || pickCodec(["opus"], AudioEncoder, abase));

    const muxer = new Muxer({ target: new ArrayBufferTarget(), fastStart: "in-memory",
      video: { codec: "avc", width: W, height: H, frameRate: FPS },
      audio: acodec ? { codec: acodec === "opus" ? "opus" : "aac", sampleRate: SR, numberOfChannels: 2 } : undefined });
    let err = null;
    const ve = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: (e) => (err = e) });
    ve.configure({ ...vbase, codec: vcodec, avc: { format: "avc" }, latencyMode: "quality" });

    const frames = Math.round(tl.total * FPS);
    for (let f = 0; f < frames; f++) {
      if (err) throw err;
      st.w.renderAt((f + 0.001) / FPS);
      const canvas = await raster();
      const vf = new VideoFrame(canvas, { timestamp: Math.round((f * 1e6) / FPS), duration: Math.round(1e6 / FPS) });
      ve.encode(vf, { keyFrame: f % (FPS * 2) === 0 });
      vf.close();
      while (ve.encodeQueueSize > 6) await new Promise((r) => setTimeout(r, 5));
      if (f % 5 === 0) onProgress((f / frames) * 0.95);
    }
    await ve.flush();

    if (acodec) {
      const ae = new AudioEncoder({ output: (c, m) => muxer.addAudioChunk(c, m), error: (e) => (err = e) });
      ae.configure({ ...abase, codec: acodec });
      const L = audio.getChannelData(0), R = audio.getChannelData(1), N = 1024;
      for (let i = 0; i < audio.length; i += N) {
        const n = Math.min(N, audio.length - i), data = new Float32Array(n * 2);
        data.set(L.subarray(i, i + n), 0); data.set(R.subarray(i, i + n), n);
        const ad = new AudioData({ format: "f32-planar", sampleRate: SR, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round((i * 1e6) / SR), data });
        ae.encode(ad); ad.close();
      }
      await ae.flush();
    }
    if (err) throw err;
    muxer.finalize();
    const video = new Blob([muxer.target.buffer], { type: "video/mp4" });

    // cover for the IG grid, same moment as the Node renderer
    st.w.renderAt(Math.min(tl.scenes[0].end - 0.05, 1.2));
    const cover = await (await raster()).convertToBlob({ type: "image/jpeg", quality: 0.92 });
    onProgress(1);
    return { video, cover, audioCodec: acodec };
  } finally { st.close(); }
}

/* ── carousel → PNG + ZIP ────────────────────────────── */
export async function renderCarousel(spec, catalog, { onProgress = () => {} } = {}) {
  const W = 1080, H = spec.kind === "story" ? 1920 : 1350;
  const st = await openStage(H);
  try {
    const n = await st.w.loadSlides(spec, catalog, { export: true });
    const css = await stageCSS(st.doc), stage = st.doc.getElementById("stage");
    const slides = [];
    for (let i = 0; i < n; i++) {
      await st.w.showSlide(i);
      const c = await makeRaster(stage, css, W, H)();
      slides.push(await c.convertToBlob({ type: "image/png" }));
      onProgress((i + 1) / n);
    }
    const zip = await zipStore(await Promise.all(slides.map(async (b, i) => [`${spec.kind === "story" ? "story" : "slide"}-${String(i + 1).padStart(2, "0")}.png`, new Uint8Array(await b.arrayBuffer())])));
    return { slides, zip };
  } finally { st.close(); }
}

/* ── tiny ZIP writer (stored, no compression — PNGs are compressed already) ── */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (d) => { let c = 0xffffffff; for (let i = 0; i < d.length; i++) c = CRC[(c ^ d[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
async function zipStore(files) {
  const enc = new TextEncoder(), parts = [], central = [];
  let off = 0;
  for (const [name, data] of files) {
    const nm = enc.encode(name), crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(8, 0, true);
    h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nm.length, true);
    parts.push(h, nm, data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true);
    c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
    central.push(c, nm);
    off += 30 + nm.length + data.length;
  }
  const size = central.reduce((a, x) => a + x.byteLength, 0), end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
  end.setUint32(12, size, true); end.setUint32(16, off, true);
  return new Blob([...parts, ...central, end], { type: "application/zip" });
}
