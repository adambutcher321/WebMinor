/* ============================================================================
   scroll-world — portable scroll-scrubbed camera-flight engine
   ----------------------------------------------------------------------------
   Framework-agnostic. Vanilla JS, zero dependencies. It builds its own DOM and
   injects its own (namespaced) CSS into a container you give it, so it drops into
   plain HTML, Next.js (call from a ref/useEffect), Vue (onMounted), a server-
   rendered page, anything.

   USAGE
     mountScrollWorld(document.getElementById('world'), {
       brand: { name: 'Pearl & Co.', href: '#top' },
       diveScroll: 1.3,   // viewport-heights of scroll per dive clip
       connScroll: 0.9,   // ...per connector clip
       hint: 'scroll to fly in',
       nav: true,         // show the top section nav
       atmosphere: true,  // subtle gradient + drifting particles behind the clips
       sections: [
         { id, label, still, stillAlone, clip, clipMobile, clipPortrait, accent,
           // stillAlone: a fuller picture for visitors who get no video (reduced motion)
           range: [0, 189],  // first and last frame of the clip to use (see THE FILM)
           scroll: 1.6,   // optional per-section override of diveScroll — more scroll
                          // distance = a slower, longer dwell in this scene
           linger: 0.5,   // optional 0..1 — remaps time so the camera settles mid-scene
                          // (exactly where the copy peaks) and moves quicker at the
                          // edges. 0 = linear (default). Keep ≤ 0.6; 1 = full pause.
           eyebrow, title, body, tags:[…],
           cta:{ primary:{label,href}, secondary:{label,href} } }, // last section only
         …
       ],
       connectors: [clipUrl, …],          // length = sections.length - 1 (nulls allowed)
       connectorsMobile: [clipUrl, …],    // optional lighter connectors for phones (same length)
       connectorsPortrait: [clipUrl, …],  // optional middle-slice connectors for upright phones
       connectorRanges: [[first, last], …],   // frames of each connector to use (see THE FILM)
       fps: 24,                           // frame rate of every clip

   THE FILM
   The clips are joined into one strip of film with one playhead. `range` says which
   frames of each clip are in it: the last frame of one must be the same picture as
   the first frame of the next, or the join shows. Scroll moves the playhead along a
   curve with no corners in it, so the camera never changes speed abruptly at a join.

   Where the browser has WebCodecs, frames are decoded ahead of the playhead and
   drawn to a canvas, so every screen refresh gets the picture it should. Asking a
   <video> to seek instead is several times slower and shows as lurching; it is kept
   for browsers without WebCodecs, driven by the same playhead.

   MOBILE (the clipMobile/connectorsMobile variants are the opt-in "mobile beta";
   the rest of the phone handling below is always on)
     The engine is phone-aware out of the box: on a coarse-pointer / ≤860px viewport it
       - loads `clipMobile` / `connectorsMobile` when provided (encode these smaller +
         tighter-GOP — seek cost on a phone decoder is dominated by frames-from-keyframe,
         so a 720p, -g 4 file scrubs far smoother than the 1080p desktop master; see
         pipeline.md). Falls back to the desktop `clip` if no mobile variant is given.
       - coalesces seeks (never issues a new currentTime while the decoder is still
         `seeking`) so fast flicks can't pile up and freeze the video.
       - keeps the still as a live poster until the clip actually paints its first frame,
         and primes each video (muted play→pause) on first touch — this is what stops iOS
         from showing a blank scene before the first seek.
       - drops the drifting particles and ignores URL-bar-only resizes (no scroll jump).
     Nothing here is required — a config with only `clip`/`connectors` still works on
     phones; the mobile variants just make it lighter and smoother.

   THEME (CSS custom properties; set on the container or :root to override)
     --sw-bg         page background (match your scene bg for seamless posters)
     --sw-ink        primary text
     --sw-ink-soft   secondary text
     --sw-accent     default accent (each section overrides via its `accent`)
     --sw-font-display / --sw-font-body

   REQUIREMENTS ON YOUR ASSETS
     - clips encoded native-res, crf~20, -g 8, +faststart, no audio (see pipeline.md)
     - connectors' endpoints are the neighbouring dives' ACTUAL frames (see SKILL Step 5)
     - (optional) mobile variants at ~720p, -g 4 for smoother phone scrubbing
   The engine loads each clip as a Blob (always seekable) and scrubs currentTime; it does
   NOT depend on HTTP byte-range support.
   ========================================================================== */

function mountScrollWorld(container, config) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Phone detection. `coarse` is captured once (input type doesn't change mid-session);
  // the ≤860px query is read live via isMobile() so a desktop resize/DevTools toggle
  // switches sources and seek behaviour without a reload.
  const coarse = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  const smallMQ = window.matchMedia('(max-width: 860px)');
  const isMobile = () => coarse || smallMQ.matches;
  const SECTIONS = config.sections || [];
  const CONNECTORS = config.connectors || [];
  const CONNECTORS_M = config.connectorsMobile || [];
  const CONNECTORS_P = config.connectorsPortrait || [];
  // The upright-phone clips are the middle 440x720 of the frame: all an upright
  // screen ever shows of a 16:9 clip. Any wider than this and it would show.
  const PORTRAIT_MAX = 440 / 720;
  const DIVE_W = config.diveScroll || 1.3;
  const CONN_W = config.connScroll || 0.9;
  const CROSSFADE = (config.crossfade != null) ? config.crossfade : 0.12;  // seam dissolve width (vh)
  // Copy legibility. Fractions of a scene's own scroll, measured from its centre:
  // COPY_HOLD is the half-width of the fully-opaque plateau and COPY_RAMP the
  // fade band at each end of it. 0.30 + 0.10 leaves the copy solid for 60% of
  // the scene and cuts the half-lit window at each seam to roughly 80px of
  // scroll, so a ghosted headline is never what a paused visitor is looking at.
  const COPY_HOLD = (config.copyHold != null) ? config.copyHold : 0.30;
  const COPY_RAMP = (config.copyRamp != null) ? config.copyRamp : 0.10;
  const HERO_HOLD = 0.34;   // opening statement stays solid for this much of the first dive
  const HERO_CLEAR = 0.12;  // and is fully gone this far before the dive ends
  const FINALE_CLEAR = 0.28; // and the closing statement releases over this much past the last dive
  const N = SECTIONS.length;
  if (!N) return;

  injectCSS();
  container.classList.add('sw-root');

  // ---- build the interleaved segment chain: dive0, conn0, dive1, … diveN-1 ----
  const SEGMENTS = [];
  SECTIONS.forEach((s, i) => {
    const dive = { kind: 'dive', si: i, clip: s.clip, clipM: s.clipMobile, clipP: s.clipPortrait, still: (reduce && s.stillAlone) || s.still, accent: s.accent,
                   w: s.scroll || DIVE_W, linger: s.linger || 0, range: s.range || [0, 191] };
    SEGMENTS.push(dive);
    s._seg = dive;
    // A connector is optional: if connectors[i] is falsy, the two dives simply
    // crossfade directly (no fly-over). Lets a page complete even when a
    // connector can't be generated (e.g. a content-filter false-positive).
    if (i < N - 1 && CONNECTORS[i]) {
      SEGMENTS.push({ kind: 'conn', si: i, clip: CONNECTORS[i], clipM: CONNECTORS_M[i], clipP: CONNECTORS_P[i],
                      still: (reduce && SECTIONS[i + 1].stillAlone) || SECTIONS[i + 1].still, accent: SECTIONS[i + 1].accent, w: CONN_W, linger: 0,
                      range: (config.connectorRanges || [])[i] || [0, 119] });
    }
  });
  const NSEG = SEGMENTS.length;

  // ---- join the clips into one film, and work out how scroll moves through it ----
  // s.f0 is where a clip starts on the film; s.a and s.b are the first and last of
  // its own frames in use. FLOW is film frames against scroll (in viewport heights):
  // a point at each join and mid-scene, with one agreed speed at each, so the camera
  // glides through instead of changing gear.
  const FPS = config.fps || 24;
  let filmLength = 0;
  SEGMENTS.forEach(s => { s.a = s.range[0]; s.b = s.range[1]; s.f0 = filmLength; filmLength += s.b - s.a; });
  const segAt = f => { let i = NSEG - 1; while (i > 0 && SEGMENTS[i].f0 > f) i--; return i; };
  const FLOW = [];
  {
    const speed = s => (s.b - s.a) / s.w;
    let x = 0;
    SEGMENTS.forEach((s, i) => {
      FLOW.push({ x, f: s.f0, v: i ? (speed(SEGMENTS[i - 1]) + speed(s)) / 2 : speed(s) });
      if (s.linger) FLOW.push({ x: x + s.w / 2, f: s.f0 + (s.b - s.a) / 2, v: speed(s) * (1 - s.linger) });
      x += s.w;
    });
    FLOW.push({ x, f: filmLength, v: speed(SEGMENTS[NSEG - 1]) * 0.6 });
    // Never steep enough for the curve to overshoot and run the film backwards.
    FLOW.forEach((k, i) => [FLOW[i - 1], FLOW[i + 1]].forEach(n => {
      if (n) k.v = Math.min(k.v, 3 * (n.f - k.f) / (n.x - k.x));
    }));
  }
  function filmAt(x) {
    const end = FLOW[FLOW.length - 1];
    if (x <= 0) return 0;
    if (x >= end.x) return end.f;
    let i = 0; while (FLOW[i + 1].x <= x) i++;
    const p = FLOW[i], q = FLOW[i + 1], h = q.x - p.x, t = (x - p.x) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * p.f + (t3 - 2 * t2 + t) * h * p.v + (3 * t2 - 2 * t3) * q.f + (t3 - t2) * h * q.v;
  }

  // ---- DOM ----
  const sky = el('div', 'sw-sky');
  if (config.atmosphere !== false) {
    sky.appendChild(el('div', 'sw-sky__grad'));
    sky.appendChild(el('div', 'sw-sky__glow'));
  }
  const particles = el('div', 'sw-particles'); sky.appendChild(particles);

  const scrollbar = el('div', 'sw-scrollbar');
  const scrollbarFill = el('span'); scrollbar.appendChild(scrollbarFill);

  const topbar = el('div', 'sw-topbar');
  if (config.brand) {
    const brand = el('a', 'sw-brand'); brand.href = (config.brand.href || '#');
    if (config.brand.logo) {
      const img = el('img', 'sw-brand__mark sw-brand__mark--img');
      img.src = config.brand.logo; img.alt = '';
      brand.appendChild(img);
    } else {
      brand.appendChild(el('span', 'sw-brand__mark'));
    }
    const nm = el('span', 'sw-brand__name'); nm.textContent = config.brand.name || '';
    if (config.brand.nameAccent) {
      const acc = el('span', 'sw-brand__name-accent'); acc.textContent = config.brand.nameAccent;
      nm.appendChild(acc);
    }
    brand.appendChild(nm);
    topbar.appendChild(brand);
  }
  const nav = el('nav', 'sw-nav'); if (config.nav !== false) topbar.appendChild(nav);
  if (config.cta && config.cta.label) {
    const c = el('a', 'sw-topcta'); c.href = config.cta.href || '#'; c.textContent = config.cta.label;
    topbar.appendChild(c);
  }

  const stage = el('div', 'sw-stage');
  const copylayer = el('div', 'sw-copylayer');
  const route = el('div', 'sw-route');
  const hint = el('div', 'sw-hint');
  const hintText = el('span'); hintText.textContent = config.hint || 'scroll'; hint.appendChild(hintText);
  hint.appendChild(el('i'));
  const track = el('div', 'sw-track');

  [sky, scrollbar, topbar, stage, copylayer, route, hint, track].forEach(n => container.appendChild(n));

  // segment scenes
  // The scenes are stacked in one viewport, so `loading=lazy` never defers any of
  // them: every still and the first clips used to race the opening still, which
  // is the page's LCP. Now only the first still loads up front, at high priority;
  // the other stills and all clips wait until it has arrived (see releaseMedia).
  let mediaReleased = false;
  SEGMENTS.forEach((s, i) => {
    const scene = el('div', 'sw-scene'); scene.style.setProperty('--sw-accent', s.accent || '');
    const img = el('img', 'sw-scene__still'); img.alt = ''; img.decoding = 'async';
    if (i === 0) { img.loading = 'eager'; img.fetchPriority = 'high'; if (s.still) img.src = s.still; }
    else { img.loading = 'lazy'; if (s.still) img.dataset.src = s.still; }
    scene.appendChild(img); stage.appendChild(scene);
    s.el = scene; s.img = img; s.video = null; s.data = null; s.url = '';
    s.loading = false; s.ready = false; s.painted = false;
  });

  function releaseMedia() {
    if (mediaReleased) return;
    mediaReleased = true;
    SEGMENTS.forEach(s => { if (s.img.dataset.src) { s.img.src = s.img.dataset.src; delete s.img.dataset.src; } });
    // read() is what requests the clips near the current scroll position; run it
    // now rather than waiting for the visitor's first scroll.
    requestAnimationFrame(read);
  }
  {
    // Wait until the first still has actually been painted, not just downloaded:
    // anything requested before that paint is charged to LCP by Lighthouse's
    // simulation, and the clips are 3.5 MB. Decode, two frames, then a beat.
    const first = SEGMENTS[0] && SEGMENTS[0].img;
    const afterPaint = () => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(releaseMedia, 600)));
    const onFirst = () => (first.decode ? first.decode().catch(() => {}) : Promise.resolve()).then(afterPaint);
    if (!first || !first.getAttribute('src')) releaseMedia();
    else {
      if (first.complete && first.naturalWidth) onFirst();
      else {
        first.addEventListener('load', onFirst, { once: true });
        first.addEventListener('error', releaseMedia, { once: true });
      }
      setTimeout(releaseMedia, 4000); // never hold the rest back for long on a bad connection
      // A visitor who starts scrolling straight away shouldn't wait for any of that.
      ['scroll', 'touchstart', 'wheel', 'keydown'].forEach(ev => window.addEventListener(ev, releaseMedia, { once: true, passive: true }));
    }
  }

  // per-section copy / route / nav
  const copies = [], dots = [];
  SECTIONS.forEach((s, i) => {
    const c = el('article', 'sw-copy'); c.style.setProperty('--sw-accent', s.accent || '');
    c.innerHTML =
      `<span class="sw-copy__num">${pad(i + 1)} / ${pad(N)}</span>` +
      (s.eyebrow ? `<span class="sw-copy__eyebrow">${esc(s.eyebrow)}</span>` : '') +
      (s.title ? `<h2 class="sw-copy__title">${esc(s.title)}</h2>` : '') +
      (s.body ? `<p class="sw-copy__body">${esc(s.body)}</p>` : '') +
      (s.tags && s.tags.length ? `<ul class="sw-copy__tags">${s.tags.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '') +
      (s.cta ? `<div class="sw-copy__cta">${ctaBtns(s.cta)}</div>` : '');
    copylayer.appendChild(c); copies.push(c);

    const dot = el('button', 'sw-route__dot'); dot.style.setProperty('--sw-accent', s.accent || '');
    dot.type = 'button'; dot.setAttribute('aria-label', `Go to ${s.label || 'scene ' + (i + 1)}`);
    dot.innerHTML = `<span class="sw-route__label">${esc(s.label || '')}</span><i></i>`;
    dot.addEventListener('click', () => jumpTo(i)); route.appendChild(dot); dots.push(dot);

    if (config.nav !== false) {
      const b = el('button', 'sw-nav__item'); b.textContent = s.label || '';
      b.addEventListener('click', () => jumpTo(i)); nav.appendChild(b);
    }
  });

  // ---- math ----
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  let vh = window.innerHeight, stageX = 0, totalW = 0, activeIndex = -1, ticking = false;
  let laidOutW = window.innerWidth;   // width the current layout was computed at (see onResize)

  function layout() {
    vh = window.innerHeight;
    laidOutW = window.innerWidth;
    stageX = window.innerWidth > 860 ? 4 : 0;
    let off = 0;
    SEGMENTS.forEach(s => { s.start = off * vh; off += s.w; s.end = off * vh; });
    totalW = off;
    // +0.45vh so the last flight completes and its copy releases; a full
    // viewport of trailing scroll left the reader dragging through an empty
    // frame after everything had already cleared.
    track.style.height = (totalW * vh + 0.45 * vh) + 'px';
    dropNarrowClips();
    read();
  }

  function jumpTo(i) {
    const seg = SECTIONS[i]._seg;
    window.scrollTo({ top: seg.start + (seg.end - seg.start) * 0.5, behavior: reduce ? 'auto' : 'smooth' });
  }

  // The lightest encode that still fills this screen.
  let slowMachine = false;   // set by the film player if full-size clips are too much for it
  function clipFor(s) {
    if (!isMobile()) return (slowMachine && s.clipM) || s.clip;
    if (s.clipP && window.innerWidth / window.innerHeight <= PORTRAIT_MAX) return s.clipP;
    return s.clipM || s.clip;
  }

  // A phone turned on its side needs the full-width clip in place of the upright
  // one. The still covers the gap until read() has fetched it.
  function dropNarrowClips() {
    if (SEGMENTS.some(s => s.url && s.url === s.clipP && clipFor(s) !== s.clipP)) dropClips();
  }

  // One film can't mix two sizes of picture, so the clips all go together.
  function dropClips() {
    if (film) film.clear();
    SEGMENTS.forEach(s => {
      s.el.classList.remove('has-clip');
      if (s.video) { const old = s.video.src; s.video.remove(); URL.revokeObjectURL(old); }
      s.video = null; s.data = null; s.url = ''; s.ready = false; s.loading = false; s.painted = false;
    });
    shown = -1;
  }

  function loadClip(s) {
    // Under prefers-reduced-motion we never load the clips at all — the stills stay up
    // and simply cross-dissolve as you scroll. No scrubbed video motion, no decode cost.
    if (reduce || !mediaReleased || s.loading || !s.clip) return;
    s.loading = true;
    const url = clipFor(s);
    s.url = url;
    fetch(url).then(r => r.ok ? r.arrayBuffer() : Promise.reject(new Error('404')))
      .then(data => {
        if (s.url !== url) return;   // turned round while this was on its way
        s.data = data;
        if (film) film.add(s); else addVideo(s);
        wake();
      }).catch(() => { if (s.url === url) s.loading = false; });
  }

  // ---- browsers without WebCodecs: one <video> per clip, seeked by the playhead ----
  function addVideo(s) {
    const url = s.url;
    const v = document.createElement('video');
    v.className = 'sw-scene__video';
    v.muted = true; v.playsInline = true; v.preload = 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    v.src = URL.createObjectURL(new Blob([s.data], { type: 'video/mp4' }));
    s.data = null;
    v.addEventListener('loadedmetadata', () => { s.ready = true; read(); });
    // Reveal the video (hide the still poster) only once a real frame has
    // painted — on iOS a seeked-but-never-played muted video stays blank, so
    // hiding the still on metadata alone would flash an empty scene.
    // `seeked` alone is still too early on a slow machine: the frame has been
    // found but not drawn. So ask to be told when it is, and stop waiting
    // after half a second for browsers that never say so while paused.
    const reveal = () => { if (s.url === url) { s.painted = true; s.el.classList.add('has-clip'); wake(); } };
    v.addEventListener('seeked', () => {
      if (!('requestVideoFrameCallback' in v)) { reveal(); return; }
      v.requestVideoFrameCallback(() => requestAnimationFrame(reveal));
      setTimeout(reveal, 500);
    }, { once: true });
    v.addEventListener('seeked', wake);
    v.addEventListener('loadeddata', () => {
      try { v.pause(); } catch (e) {}
      if (userReady) primeVideo(v);
      // Draw a frame now, while the clip is still off screen. Left until the
      // clip was on screen, every join opened on a still picture.
      try { v.currentTime = frameTime(s, restFrame(s)); } catch (e) {}
    });
    s.el.appendChild(v); s.video = v;
  }
  // The middle of a frame, so rounding can't land on its neighbour.
  const frameTime = (s, f) => (Math.round(f) + 0.5) / FPS;
  // Where a clip should be: on the playhead, or parked at the end it will be met from.
  function restFrame(s) { return clamp(s.a + playhead - s.f0, s.a, s.b); }

  function read() {
    const y = window.scrollY || window.pageYOffset;
    const fade = CROSSFADE * vh;
    let ci = 0, peakScene = 0;
    for (let i = 0; i < NSEG; i++) if (y >= SEGMENTS[i].start) ci = i;

    for (let i = 0; i < NSEG; i++) {
      const s = SEGMENTS[i];
      if (y > s.start - 1.6 * vh && y < s.end + 1.6 * vh) loadClip(s);
      const local = clamp((y - s.start) / (s.end - s.start), 0, 1);
      let outside = 0;
      if (y < s.start) outside = s.start - y; else if (y > s.end) outside = y - s.end;
      const op = smooth(1 - outside / fade);
      if (op > peakScene) peakScene = op;
      if (shown < 0) {
        s.el.style.opacity = op;
        s.el.style.zIndex = (i === ci) ? '120' : String(100 + Math.round(op * 10));
      }
      // The still is the clip's own first frame, so it sits exactly where the clip
      // will. It only drifts in while there is no clip to show.
      if (!s.painted) s.img.style.transform = `scale(${reduce ? 1 : (1 + local * 0.14).toFixed(3)})`;
    }
    sceneLight = peakScene;
    scrolled = y / vh;
    wake();

    let peakCop = 0;
    for (let i = 0; i < N; i++) {
      const seg = SECTIONS[i]._seg;
      const pr = clamp((y - seg.start) / (seg.end - seg.start), 0, 1);
      const before = y < seg.start, after = y > seg.end;
      let cop;
      if (i === 0) {
        // The opening statement holds while the visitor reads it, then clears
        // for the dive. It used to start fading from the very first pixel of
        // scroll, so it was already at 6% opacity 500px in.
        cop = after ? 0 : smooth(1 - (pr - HERO_HOLD) / (1 - HERO_HOLD - HERO_CLEAR));
      } else if (i === N - 1) {
        /*
          Reveals as the last dive settles, holds while the statement and its
          buttons are the thing on screen, then releases as the flight ends.
          It used to be `smooth(pr / 0.4)` alone, which clamps to 1 and stays
          there for ever — so once the final scene had faded out (it clears in
          CROSSFADE, about 108px past its end) the copy and the two CTAs were
          left floating over an empty sky for the rest of the page.
        */
        const past = clamp((y - seg.end) / (FINALE_CLEAR * vh), 0, 1);
        cop = before ? 0 : smooth(pr / 0.4) * (1 - smooth(past));
      } else {
        // A plateau, not a peak. This was `1 - |pr - 0.5| / 0.5` — a triangle
        // with full opacity at exactly one scroll position per scene, so every
        // other position rendered the copy mid-fade. Measured on the round-1
        // frames: 2.55:1 and 1.11:1 against ground, i.e. unreadable and
        // invisible, while the scene label beside it was fully lit.
        // Now the copy is solid across the middle COPY_HOLD*2 of the scene and
        // only ramps over COPY_RAMP at each seam.
        const d = Math.abs(pr - 0.5);
        cop = (before || after) ? 0 : smooth((COPY_HOLD + COPY_RAMP - d) / COPY_RAMP);
      }
      const c = copies[i];
      c.style.opacity = cop;
      c.style.transform = reduce ? 'none' : `translateY(${(0.5 - pr) * 4}vh)`;
      c.style.pointerEvents = cop > 0.5 ? 'auto' : 'none';
      if (cop > peakCop) peakCop = cop;
    }
    // The scrim only earns its darkness while copy is on top of it.
    copylayer.style.setProperty('--sw-scrim', peakCop.toFixed(3));

    const cur = SEGMENTS[ci];
    const near = clamp(cur.kind === 'dive' ? cur.si
      : (((y - cur.start) / (cur.end - cur.start)) > 0.5 ? cur.si + 1 : cur.si), 0, N - 1);
    if (near !== activeIndex) {
      activeIndex = near;
      dots.forEach((d, k) => d.classList.toggle('is-active', k === near));
      nav.querySelectorAll('.sw-nav__item').forEach((n, k) => n.classList.toggle('is-active', k === near));
      container.style.setProperty('--sw-accent', SECTIONS[near].accent || '');
    }
    /*
      The sky's glow is a soft white radial meant to sit behind the scenes. On
      its own it reads as a grey smudge behind nothing, which is what was left
      at the end of the flight once the last scene had faded. It follows the
      scenes now — lit while any of them is lit, gone with the last — so the
      page hands off to the "built with" strip on flat ground. `--sw-bg` and the
      page background are the same value, so nothing shows through underneath.
    */
    sky.style.opacity = peakScene.toFixed(3);

    scrollbarFill.style.transform = `scaleX(${clamp(y / (totalW * vh))})`;
    hint.style.opacity = clamp(1 - y / (0.5 * vh));
    if (particles) particles.style.transform = `translate3d(0, ${-y * 0.05}px, 0)`;
    ticking = false;
  }

  // ---- the playhead ----
  let playhead = -1, pace = 0;       // position on the film, and speed in frames a second
  let scrolled = 0, sceneLight = 1;  // from read(): scroll in viewport heights, and the final fade
  let running = false, lastTick = 0;
  const GLIDE = coarse ? 0.12 : 0.2; // seconds to catch up; touch scrolling is already smooth

  function wake() {
    if (running || reduce) return;
    running = true; lastTick = 0;
    requestAnimationFrame(tick);
  }

  function tick(now) {
    if (!container.isConnected) { if (film) film.destroy(); film = null; return; }  // left the page
    const dt = lastTick ? Math.min(0.05, (now - lastTick) / 1000) : 1 / 60;
    lastTick = now;
    // Always aim for a whole frame: the picture is only ever a mix of two while moving.
    const aim = Math.round(filmAt(scrolled));
    if (playhead < 0) playhead = aim;
    // A critically damped spring: speed itself has no jumps, so a mouse wheel's
    // steps arrive as one movement. Timed, so 60Hz and 120Hz screens feel the same.
    const w = 2 / GLIDE, k = w * dt, decay = 1 / (1 + k + 0.48 * k * k + 0.235 * k * k * k);
    const gap = playhead - aim, push = (pace + w * gap) * dt;
    pace = (pace - w * push) * decay;
    playhead = aim + (gap + push) * decay;
    let still = Math.abs(playhead - aim) < 0.03 && Math.abs(pace) < 1;
    if (still) { playhead = aim; pace = 0; }

    if (film) still = film.show(playhead, pace, aim, sceneLight, dt) && still;
    else still = showVideos(dt) && still;
    if (still) { running = false; return; }
    requestAnimationFrame(tick);
  }

  let shown = -1, heldFor = 0;   // which clip's <video> is on screen, and how long it has overstayed
  function showVideos(dt) {
    const eps = isMobile() ? 0.02 : 0.008;   // coarser seek step on phones = fewer decodes
    const at = segAt(playhead);
    let settled = true;
    for (let i = Math.max(0, at - 1); i <= Math.min(NSEG - 1, at + 1); i++) {
      const s = SEGMENTS[i];
      if (!s.ready || !s.video) continue;
      // Never queue a seek while the decoder is still resolving the last one.
      // On phones a fast flick would otherwise pile up seeks and freeze the clip;
      // the playhead moves on, so the next seek goes straight to the latest frame.
      if (s.video.seeking) { settled = false; continue; }
      const t = frameTime(s, restFrame(s));
      if (Math.abs(s.video.currentTime - t) > eps) { settled = false; try { s.video.currentTime = t; } catch (e) {} }
    }
    // Hold the last clip until the next has something to show. A flight between
    // scenes has no still of its own, only the next scene's, so it waits longest.
    if (at !== shown) {
      const s = SEGMENTS[at];
      heldFor += dt;
      if (s.painted || (shown >= 0 && s.kind === 'dive' && heldFor > 0.4)) { shown = at; heldFor = 0; } else if (shown >= 0) settled = false;
    }
    if (shown >= 0) SEGMENTS.forEach((s, i) => {
      s.el.style.opacity = i === shown ? sceneLight : 0;
      s.el.style.zIndex = i === shown ? '120' : '100';
    });
    return settled;
  }

  // ---- decode ahead and draw to a canvas where the browser can ----
  let film = null;
  if (!reduce && 'VideoDecoder' in window && 'EncodedVideoChunk' in window) {
    film = createFilm(stage, SEGMENTS, {
      segAt, length: filmLength, light: coarse, wake,
      onSlow() {   // smooth and slightly softer beats sharp and lurching
        if (isMobile() || !SEGMENTS.every(s => s.clipM)) return;
        slowMachine = true; dropClips(); read();
      },
      onFail() {   // hand what has arrived to the <video> player instead
        film = null;
        SEGMENTS.forEach(s => { if (s.data) addVideo(s); });
        read();
      },
    });
  }

  // iOS needs a user gesture before a muted video will decode/paint reliably. On the
  // first touch we prime every loaded clip (muted play→pause) so the first seek is
  // instant instead of showing a blank frame. `userReady` also makes freshly-loaded
  // clips prime themselves (see loadClip).
  let userReady = false;
  function primeVideo(v) {
    if (!isMobile() || !v) return;
    try { const p = v.play(); if (p && p.then) p.then(() => { try { v.pause(); } catch (e) {} }).catch(() => {}); }
    catch (e) {}
  }
  function onFirstGesture() {
    if (userReady) return;
    userReady = true;
    SEGMENTS.forEach(s => primeVideo(s.video));
  }
  window.addEventListener('pointerdown', onFirstGesture, { once: true, passive: true });
  window.addEventListener('touchstart', onFirstGesture, { once: true, passive: true });

  // Particles are a per-frame cost we can't afford alongside video scrubbing on a phone.
  seedParticles(particles, reduce || coarse);
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(read); } }, { passive: true });
  // Mobile browsers fire `resize` every time the URL bar slides in/out. Re-running
  // layout() there rebuilds the track height and yanks the scroll position, so on
  // touch we ignore height-only changes and only relayout when the width actually
  // changes (rotation still comes through orientationchange). layout() records the
  // width it laid out at.
  function onResize() {
    if (coarse && window.innerWidth === laidOutW) return;
    layout();
  }
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', layout);
  window.addEventListener('load', layout);
  layout();

  // ---- helpers ----
  function el(tag, cls) { const n = document.createElement(tag); if (cls) n.className = cls; return n; }
  function pad(n) { return String(n).padStart(2, '0'); }
  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  function ctaBtns(cta) {
    let h = '';
    if (cta.primary) h += `<a class="sw-btn sw-btn--primary" href="${esc(cta.primary.href || '#')}">${esc(cta.primary.label)}</a>`;
    if (cta.secondary) h += `<a class="sw-btn sw-btn--ghost" href="${esc(cta.secondary.href || '#')}">${esc(cta.secondary.label)}</a>`;
    return h;
  }
}

/*
  The film player. Clips are H.264 in short runs of frames that each start with a
  complete picture (a "run" below; 8 frames in ours). It keeps two things:

    - runs: every frame at full size, for the few runs around the playhead
    - strips: just the first frame of every run, small, for whole clips nearby

  Decoding aims to stay ahead of the playhead. When a flick outruns it, the strip
  fills in, and the time goes on the frames where the scroll is going to stop.
*/
function createFilm(stage, SEGMENTS, opts) {
  const { segAt, wake } = opts;
  const canvas = document.createElement('canvas');
  canvas.className = 'sw-film'; canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d', { alpha: false });
  stage.appendChild(canvas);

  const ID = 4096;               // frame id = clip * ID + frame; also its decoder timestamp
  const DISSOLVE = 4;            // frames over which one clip melts into the next
  const NEAR = 3;                // a sharp frame this close beats a small exact one
  let W = 0, H = 0, tw = 0, th = 0;
  let decoder = null, config = null, job = null, jobAge = 0, faults = 0, dead = false;
  let rate = 240, timed = 0;     // frames decoded a second, measured as we go
  const SLOW = 110;              // below this, full-size clips can't keep up with a scroll
  let runs = new Map(), pool = [], dirty = false, last = '', lastClip = -1, missing = 0, heading = 1;
  SEGMENTS.forEach((s, i) => { s.i = i; s.mp4 = null; s.strip = null; });

  // Full-size frames are 8MB each at 1080p, 1.3MB on an upright phone.
  const maxRuns = () => Math.max(3, Math.min(opts.light ? 6 : 5, Math.floor((opts.light ? 110e6 : 280e6) / (W * H * 4 * 8))));

  function add(s) {
    let m;
    try { m = readMp4(s.data); } catch (e) { fail(); return; }
    if (!config) {
      config = { codec: m.codec, description: m.description, codedWidth: m.width, codedHeight: m.height };
      VideoDecoder.isConfigSupported(config).then(r => { if (!r.supported) fail(); else wake(); }, fail);
      W = canvas.width = m.width; H = canvas.height = m.height;
      const small = Math.min(1, (opts.light ? 460 : 800) / Math.max(W, H));
      tw = Math.round(W * small); th = Math.round(H * small);
    }
    s.mp4 = m;
  }

  function fail() {
    if (dead) return;
    destroy(); opts.onFail();
  }

  function clear() {
    job = null; config = null;
    if (decoder) { try { decoder.close(); } catch (e) {} decoder = null; }
    runs.clear(); pool = []; last = ''; lastClip = -1; missing = 0;
    SEGMENTS.forEach(s => { s.mp4 = null; s.strip = null; });
    canvas.style.opacity = 0;
  }
  function destroy() { dead = true; clear(); canvas.width = canvas.height = 0; canvas.remove(); }

  // ---- decoding: one job at a time ----
  function start(next, samples) {
    if (!decoder || decoder.state === 'closed') {
      const mine = decoder = new VideoDecoder({
        output: f => { if (mine === decoder) keep(f); f.close(); },
        // Browsers take a decoder back when a tab sits idle. That isn't a fault:
        // the next job simply asks for a new one.
        error: e => {
          if (mine !== decoder) return;
          decoder = null; job = null;
          if (e.name !== 'QuotaExceededError' && ++faults > 2) fail(); else wake();
        },
      });
      decoder.configure(config);
    }
    const mine = job = next; jobAge = 0;
    const began = performance.now();
    try {
      samples.forEach(x => decoder.decode(new EncodedVideoChunk({
        type: x.key ? 'key' : 'delta', timestamp: next.s.i * ID + x.frame,
        data: new Uint8Array(next.s.data, x.at, x.size),
      })));
    } catch (e) { job = null; decoder = null; if (++faults > 2) fail(); return; }
    decoder.flush().then(() => {
      if (job !== mine) return;
      job = null; faults = 0;
      if (mine.run) {
        mine.run.level = mine.level;
        const r = samples.length / Math.max(0.002, (performance.now() - began) / 1000);
        // The first job includes starting the decoder up, so it doesn't count.
        if (++timed === 2) rate = r; else if (timed > 2) rate += (r - rate) * 0.2;
        if (timed === 4 && rate < SLOW) { opts.onSlow(); return; }
      }
      wake();
    }, () => {});   // closed or reset: the error handler, or clear(), has dealt with it
  }

  function keep(f) {
    if (!job) return;
    const n = f.timestamp % ID;
    if (job.run) {
      if (job.run.frames[n]) return;
      const c = pool.pop() || document.createElement('canvas');
      if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
      (c.ctx = c.ctx || c.getContext('2d', { alpha: false })).drawImage(f, 0, 0, W, H);
      job.run.frames[n] = c;
    } else {
      const st = job.s.strip, r = job.s.mp4.runOf[n];
      if (!st) return;
      st.ctx.drawImage(f, (r % st.cols) * tw, Math.floor(r / st.cols) * th, tw, th);
      st.has[r] = true;
    }
    dirty = true;
  }

  const runKey = (s, r) => s.i * ID + r;
  function runAt(pos) {   // the run holding a place on the film, if its clip has arrived
    const s = SEGMENTS[segAt(Math.max(0, Math.min(opts.length, pos)))];
    if (!s.mp4) return null;
    const f = Math.max(s.a, Math.min(s.b, Math.floor(s.a + pos - s.f0)));
    return { s, r: s.mp4.runOf[f] };
  }

  // What to decode next, most wanted first.
  function plan(pos, pace, aim) {
    const v = Math.abs(pace), comfortable = rate * 0.6;
    if (Math.abs(aim - pos) > 0.5) heading = aim > pos ? 1 : -1;
    // Every frame if there's time; every other one (nothing else is built from the
    // ones left out) if not; and past that the strip carries it, so work on the
    // place it is going to stop.
    const level = v < comfortable ? 0 : v / 2 < comfortable ? 1 : 0;
    const from = v / 2 < comfortable ? pos + heading * v * 8 / rate : aim;
    const want = [], room = maxRuns();
    for (let k = 0; k < room - 1; k++) want.push(runAt(from + heading * k * 8));
    want.push(runAt(pos - heading * 8));
    const seen = new Set(), list = want.filter(w => w && !seen.has(runKey(w.s, w.r)) && seen.add(runKey(w.s, w.r)));

    // Let go of the furthest runs once there are too many.
    if (runs.size > room) {
      const where = run => Math.abs(run.s.f0 + run.s.mp4.runs[run.r].first - run.s.a - pos);
      [...runs.entries()].filter(([key, run]) => !seen.has(key) && !(job && job.run === run))
        .sort((p, q) => where(q[1]) - where(p[1])).slice(0, runs.size - room)
        .forEach(([key, run]) => { pool.push(...Object.values(run.frames)); runs.delete(key); });
      pool.length = Math.min(pool.length, 16);
    }
    const here = segAt(pos);
    SEGMENTS.forEach(s => { if (s.strip && Math.abs(s.i - here) > 2) s.strip = null; });

    const needs = w => { const run = runs.get(runKey(w.s, w.r)); return !run || run.level > level; };
    const takeRun = w => {
      const key = runKey(w.s, w.r), run = runs.get(key) || { s: w.s, r: w.r, frames: {}, level: 9 };
      runs.set(key, run);
      start({ s: w.s, run, level }, w.s.mp4.runs[w.r].samples.filter(x => !level || !x.spare));
      return true;
    };
    const takeStrip = i => {
      const s = SEGMENTS[i];
      if (!s || !s.mp4) return false;
      const all = s.mp4.runs;
      if (!s.strip) {
        const cols = Math.ceil(Math.sqrt(all.length)), c = document.createElement('canvas');
        c.width = cols * tw; c.height = Math.ceil(all.length / cols) * th;
        s.strip = { c, cols, has: [], ctx: c.getContext('2d', { alpha: false }) };
      }
      const todo = all.map((x, r) => r).filter(r => !s.strip.has[r]).slice(0, 5);
      if (!todo.length) return false;
      start({ s }, todo.map(r => all[r].samples[0]));
      return true;
    };
    // Moving fast, the strips are what keeps the picture going, so they come first.
    if (v > comfortable && (takeStrip(here) || takeStrip(here + heading))) return true;
    // Standing still, fill in what's around us first: that is what the next scroll
    // needs, and how a slow machine is found out before it matters.
    const first = v < 1 ? list.find(needs) : list[0];
    if (first && needs(first)) return takeRun(first);
    if (takeStrip(here) || takeStrip(here + heading)) return true;
    const next = list.find(needs);
    if (next) return takeRun(next);
    return takeStrip(here + heading * 2) || takeStrip(here - heading);
  }

  // ---- drawing ----
  const sharp = (s, n) => { const run = runs.get(runKey(s, s.mp4.runOf[n])); return run && run.frames[n]; };
  // The best picture we have for a place in a clip: [canvas, its name, x, y, w, h].
  function picture(s, f) {
    const n = Math.round(f);
    for (let d = 0; d <= NEAR; d++) for (const m of d ? [n - d, n + d] : [n]) {
      const c = m >= s.a && m <= s.b && sharp(s, m);
      if (c) return [c, s.i + ':' + m, 0, 0, W, H];
    }
    if (s.strip) {
      const r = s.mp4.runOf[n], has = s.strip.has, cols = s.strip.cols;
      const pick = [n - s.mp4.runs[r].first > 4 ? r + 1 : r, r, r + 1, r - 1, r + 2, r - 2].find(q => has[q]);
      if (pick !== undefined) return [s.strip.c, s.i + 's' + pick, (pick % cols) * tw, Math.floor(pick / cols) * th, tw, th];
    }
    return null;
  }

  function show(pos, pace, aim, light, dt) {
    if (dead) return true;
    const i = segAt(pos), s = SEGMENTS[i], f = Math.min(s.b, s.a + pos - s.f0);
    const layers = [];
    if (s.mp4) {
      const n = Math.floor(f + 0.001), mix = f - n;
      const lo = mix > 0.02 && n + 1 <= s.b && sharp(s, n), hi = lo && sharp(s, n + 1);
      if (hi) layers.push([[lo, i + ':' + n, 0, 0, W, H], 1], [[hi, i + ':' + (n + 1), 0, 0, W, H], mix]);
      else { const p = picture(s, f); if (p) layers.push([p, 1]); }
      // Melt into the next clip over its last few frames, so that what little
      // difference there is between the two pictures never shows as a cut.
      const next = SEGMENTS[i + 1], left = s.b - f;
      if (layers.length && next && next.mp4 && left < DISSOLVE) {
        const p = picture(next, next.a);
        if (p) layers.push([p, 1 - left / DISSOLVE]);
      }
    }
    if (layers.length) {
      missing = 0; lastClip = i;
      const name = layers.map(l => l[0][1] + '@' + l[1].toFixed(2)).join();
      if (name !== last || dirty) {
        last = name;
        layers.forEach(([p, alpha]) => { ctx.globalAlpha = alpha; ctx.drawImage(p[0], p[2], p[3], p[4], p[5], 0, 0, W, H); });
      }
    } else missing += dt;
    dirty = false;
    // Nothing for this place yet (a slow connection): hold the last picture for a
    // moment, then let the still underneath show.
    const covered = lastClip >= 0 && (layers.length || lastClip === i || missing < 0.4);
    canvas.style.opacity = covered ? light : 0;

    if (job) {
      jobAge += dt;
      if (jobAge > 4) { fail(); return true; }   // a decoder that never answers
      return false;
    }
    return !(config && plan(pos, pace, aim)) && (layers.length > 0 || missing > 0.4 || lastClip < 0);
  }

  return { add, clear, destroy, show };
}

// Just enough of the MP4 format to find every frame of a one-track H.264 clip.
function readMp4(data) {
  const d = new DataView(data), u32 = p => d.getUint32(p);
  const boxes = (p, end) => {
    const out = {};
    while (p + 8 <= end) {
      const size = u32(p) || end - p, name = String.fromCharCode(d.getUint8(p + 4), d.getUint8(p + 5), d.getUint8(p + 6), d.getUint8(p + 7));
      if (size < 8) break;
      if (!out[name]) out[name] = [p + 8, p + size];
      p += size;
    }
    return out;
  };
  let at = [0, data.byteLength];
  for (const name of ['moov', 'trak', 'mdia', 'minf', 'stbl']) at = boxes(...at)[name];
  const t = boxes(...at), entry = t.stsd[0] + 8;
  const width = d.getUint16(entry + 32), height = d.getUint16(entry + 34);
  const avcC = boxes(entry + 86, entry + u32(entry)).avcC;
  const description = new Uint8Array(data.slice(avcC[0], avcC[1]));
  const codec = 'avc1.' + [1, 2, 3].map(i => description[i].toString(16).padStart(2, '0')).join('');
  const lengthSize = (description[4] & 3) + 1;

  const expand = (box, read) => {   // run-length tables: [how many, value]
    const out = [];
    for (let i = 0, p = box[0] + 8; i < u32(box[0] + 4); i++, p += 8) for (let k = u32(p); k > 0; k--) out.push(read(p + 4));
    return out;
  };
  const steps = expand(t.stts, u32), shifts = t.ctts ? expand(t.ctts, p => d.getInt32(p)) : [];
  const keys = new Set();
  if (t.stss) for (let i = 0; i < u32(t.stss[0] + 4); i++) keys.add(u32(t.stss[0] + 8 + i * 4) - 1);

  const fixed = u32(t.stsz[0] + 4), count = u32(t.stsz[0] + 8), samples = [];
  let time = 0;
  for (let chunk = 0, rule = 0; samples.length < count; chunk++) {
    const rules = u32(t.stsc[0] + 4), ruleAt = k => t.stsc[0] + 8 + k * 12;
    while (rule + 1 < rules && u32(ruleAt(rule + 1)) <= chunk + 1) rule++;
    let p = u32(t.stco[0] + 8 + chunk * 4);
    for (let k = u32(ruleAt(rule) + 4); k > 0 && samples.length < count; k--) {
      const i = samples.length, size = fixed || u32(t.stsz[0] + 12 + i * 4);
      // "Spare" frames are ones no other frame is built from, so can be left out.
      let spare = true;
      for (let q = p; q + lengthSize < p + size;) {
        let len = 0; for (let b = 0; b < lengthSize; b++) len = len * 256 + d.getUint8(q + b);
        const head = d.getUint8(q + lengthSize), type = head & 31;
        if (type >= 1 && type <= 5 && (head & 96)) spare = false;
        q += lengthSize + len;
      }
      samples.push({ at: p, size, key: !t.stss || keys.has(i), spare, shown: time + (shifts[i] || 0) });
      time += steps[i]; p += size;
    }
  }
  samples.slice().sort((a, b) => a.shown - b.shown).forEach((x, i) => { x.frame = i; });
  const runs = [], runOf = [];
  samples.forEach(x => {
    if (x.key) runs.push({ first: x.frame, samples: [] });
    runs[runs.length - 1].samples.push(x);
    runOf[x.frame] = runs.length - 1;
  });
  return { width, height, codec, description, runs, runOf };
}

function seedParticles(host, reduce) {
  if (!host || reduce) return;
  const kinds = ['dot', 'dot', 'ring'];
  const seeds = [7, 23, 41, 58, 71, 88, 12, 34, 52, 66, 83, 95, 18, 29, 47, 63, 77, 91, 5, 38, 55, 69, 82, 97];
  for (let k = 0; k < 20; k++) {
    const s = document.createElement('span');
    s.className = 'sw-pt sw-pt--' + kinds[k % kinds.length];
    s.style.left = seeds[k % seeds.length] + 'vw';
    s.style.top = ((seeds[(k * 3) % seeds.length] * 1.3) % 100) + 'vh';
    s.style.setProperty('--sw-sc', (0.5 + ((seeds[(k * 5) % seeds.length] % 60) / 60) * 1.1).toFixed(2));
    const dur = 14 + (seeds[(k * 7) % seeds.length] % 22);
    s.style.animationDuration = dur + 's';
    s.style.animationDelay = (-(seeds[(k * 2) % seeds.length] % dur)) + 's';
    host.appendChild(s);
  }
}

function injectCSS() {
  if (document.getElementById('sw-css')) return;
  const css = `
  .sw-root{--sw-bg:#F5EDE0;--sw-ink:#241d2b;--sw-ink-soft:#6a6072;--sw-accent:#8a7bb5;
    --sw-font-display:ui-rounded,"SF Pro Rounded","Segoe UI",system-ui,sans-serif;
    --sw-font-body:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,system-ui,sans-serif;
    color:var(--sw-ink);font-family:var(--sw-font-body);}
  html,body{margin:0;}
  /* body only: on html as well, body becomes its own scroller and nothing in the page can be sticky */
  body{overflow-x:hidden;}
  .sw-root{background:var(--sw-bg,#F5EDE0);}
  .sw-sky{position:fixed;inset:0;transform:translateZ(0);z-index:0;overflow:hidden;pointer-events:none;background:var(--sw-bg);}
  .sw-sky__grad{position:absolute;inset:-10%;background:linear-gradient(178deg,color-mix(in srgb,var(--sw-accent) 12%,var(--sw-bg)) 0%,var(--sw-bg) 55%,color-mix(in srgb,var(--sw-accent) 6%,var(--sw-bg)) 100%);}
  .sw-sky__glow{position:absolute;inset:0;background:radial-gradient(60% 42% at 74% 16%,color-mix(in srgb,var(--sw-accent) 22%,transparent),transparent 70%),radial-gradient(46% 34% at 50% 50%,color-mix(in srgb,#fff 45%,transparent),transparent 70%);}
  .sw-particles{position:absolute;inset:-6% -2%;will-change:transform;}
  .sw-pt{position:absolute;width:13px;height:13px;transform:scale(var(--sw-sc,1));opacity:0;animation:sw-drift linear infinite;}
  .sw-pt::before{content:"";position:absolute;inset:0;border-radius:50%;}
  .sw-pt--dot::before{background:radial-gradient(circle at 34% 30%,color-mix(in srgb,var(--sw-accent) 60%,#000),#000 82%);}
  .sw-pt--ring::before{background:transparent;border:2px solid color-mix(in srgb,var(--sw-accent) 55%,transparent);}
  @keyframes sw-drift{0%{opacity:0;transform:scale(var(--sw-sc)) translate(0,12vh) rotate(0)}12%{opacity:.5}88%{opacity:.45}100%{opacity:0;transform:scale(var(--sw-sc)) translate(4vw,-22vh) rotate(210deg)}}
  .sw-scrollbar{position:fixed;top:0;left:0;right:0;height:3px;z-index:60;background:color-mix(in srgb,var(--sw-accent) 14%,transparent);}
  .sw-scrollbar span{display:block;height:100%;width:100%;transform-origin:0 50%;transform:scaleX(0);background:var(--sw-accent);}
  .sw-topbar{position:fixed;top:0;left:0;right:0;z-index:50;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:clamp(14px,2.4vw,26px) clamp(18px,5vw,64px);}
  .sw-brand{display:flex;align-items:center;gap:10px;text-decoration:none;color:var(--sw-ink);}
  .sw-brand__mark{width:24px;height:28px;border-radius:7px 7px 10px 10px;background:linear-gradient(160deg,var(--sw-accent),color-mix(in srgb,var(--sw-accent) 60%,#000));box-shadow:0 6px 14px color-mix(in srgb,var(--sw-accent) 40%,transparent);}
  .sw-brand__mark--img{width:52px;height:52px;border-radius:0;background:none;box-shadow:none;object-fit:fill;}
  .sw-brand__name-accent{color:var(--sw-accent);}
  .sw-brand__name{font-family:var(--sw-font-display);font-weight:700;font-size:1.1rem;}
  .sw-nav{display:flex;gap:4px;padding:5px;background:color-mix(in srgb,#fff 55%,transparent);backdrop-filter:blur(10px);border:1px solid color-mix(in srgb,var(--sw-accent) 16%,transparent);border-radius:999px;}
  .sw-nav__item{font:inherit;font-size:.82rem;color:var(--sw-ink-soft);border:0;background:transparent;cursor:pointer;padding:7px 14px;border-radius:999px;transition:color .25s,background .25s;}
  .sw-nav__item:hover{color:var(--sw-ink);} .sw-nav__item.is-active{color:#fff;background:var(--sw-accent);}
  .sw-topcta{text-decoration:none;font-weight:600;font-size:.9rem;color:#fff;background:var(--sw-ink);padding:10px 20px;border-radius:999px;white-space:nowrap;}
  .sw-stage{position:fixed;inset:0;transform:translateZ(0);backface-visibility:hidden;z-index:10;pointer-events:none;}
  .sw-scene{position:absolute;inset:0;opacity:0;overflow:hidden;will-change:opacity;}
  .sw-scene__video,.sw-scene__still{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 42%;}
  .sw-scene__still{will-change:transform;} .sw-scene__video{z-index:1;opacity:0;transition:opacity .25s linear;} .sw-scene.has-clip .sw-scene__video{opacity:1;}
  .sw-film{position:absolute;inset:0;z-index:130;width:100%;height:100%;object-fit:cover;object-position:center 42%;opacity:0;transition:opacity .25s linear;}
  .sw-copylayer{position:fixed;inset:0;z-index:20;pointer-events:none;}
  .sw-copylayer::before{content:"";position:absolute;inset:0;opacity:var(--sw-scrim,1);transition:none;width:min(58vw,780px);background:linear-gradient(90deg,var(--sw-bg) 0%,color-mix(in srgb,var(--sw-bg) 82%,transparent) 34%,color-mix(in srgb,var(--sw-bg) 40%,transparent) 62%,transparent 100%);}
  .sw-copy{position:absolute;left:clamp(18px,5vw,64px);top:50%;transform:translateY(-50%);width:min(42vw,460px);opacity:0;will-change:opacity,transform;}
  .sw-copy__num{font-family:ui-monospace,Menlo,monospace;font-size:.74rem;letter-spacing:.12em;color:var(--sw-ink-soft);}
  .sw-copy__eyebrow{display:block;margin-top:18px;font-family:var(--sw-font-display);font-weight:700;font-size:.8rem;letter-spacing:.16em;text-transform:uppercase;color:var(--sw-accent);}
  .sw-copy__title{font-family:var(--sw-font-display);font-weight:700;color:var(--sw-ink);font-size:clamp(2rem,4.4vw,3.5rem);line-height:1.03;margin:12px 0 0;letter-spacing:-.01em;text-shadow:0 2px 20px color-mix(in srgb,var(--sw-bg) 70%,transparent);}
  .sw-copy__body{margin-top:18px;font-size:clamp(1rem,1.25vw,1.14rem);line-height:1.55;color:color-mix(in srgb,var(--sw-ink) 78%,var(--sw-ink-soft));max-width:40ch;text-shadow:0 1px 12px color-mix(in srgb,var(--sw-bg) 90%,transparent);}
  .sw-copy__tags{list-style:none;display:flex;flex-wrap:wrap;gap:8px;margin:24px 0 0;padding:0;}
  .sw-copy__tags li{font-size:.82rem;font-weight:600;color:color-mix(in srgb,var(--sw-accent) 70%,#000);padding:7px 14px;border-radius:999px;background:color-mix(in srgb,var(--sw-accent) 14%,#fff);border:1px solid color-mix(in srgb,var(--sw-accent) 30%,transparent);}
  .sw-copy__cta{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px;pointer-events:auto;}
  .sw-btn{text-decoration:none;font-weight:600;font-size:.95rem;padding:13px 24px;border-radius:999px;transition:transform .2s;}
  .sw-btn--primary{color:#fff;background:var(--sw-ink);} .sw-btn--primary:hover{transform:translateY(-2px);}
  .sw-btn--ghost{color:var(--sw-ink);border:1.5px solid color-mix(in srgb,var(--sw-ink) 25%,transparent);} .sw-btn--ghost:hover{transform:translateY(-2px);}
  .sw-route{position:fixed;right:clamp(14px,2.4vw,30px);top:50%;z-index:40;transform:translateY(-50%);display:flex;flex-direction:column;gap:22px;padding:18px 10px;}
  .sw-route::before{content:"";position:absolute;left:50%;top:22px;bottom:22px;width:2px;transform:translateX(-50%);background:var(--sw-accent);opacity:.28;}
  .sw-route__dot{position:relative;border:0;background:transparent;cursor:pointer;width:14px;height:14px;display:grid;place-items:center;}
  .sw-route__dot i{width:9px;height:9px;border-radius:50%;background:color-mix(in srgb,var(--sw-accent) 40%,transparent);transition:transform .3s,background .3s,box-shadow .3s;}
  .sw-route__dot:hover i{transform:scale(1.25);background:var(--sw-accent);}
  .sw-route__dot.is-active i{background:var(--sw-accent);transform:scale(1.4);box-shadow:0 0 0 5px color-mix(in srgb,var(--sw-accent) 22%,transparent);}
  .sw-route__label{position:absolute;right:24px;top:50%;transform:translateY(-50%) translateX(6px);white-space:nowrap;font-size:.78rem;font-weight:600;color:var(--sw-ink);background:color-mix(in srgb,#fff 85%,transparent);backdrop-filter:blur(6px);padding:5px 11px;border-radius:999px;opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;border:1px solid color-mix(in srgb,var(--sw-accent) 14%,transparent);}
  .sw-route__dot:hover .sw-route__label,.sw-route__dot.is-active .sw-route__label{opacity:1;transform:translateY(-50%) translateX(0);}
  .sw-hint{position:fixed;left:50%;bottom:26px;z-index:30;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:10px;font-size:.76rem;letter-spacing:.14em;text-transform:uppercase;color:var(--sw-ink-soft);transition:opacity .3s;}
  .sw-hint i{width:22px;height:34px;border-radius:12px;border:2px solid color-mix(in srgb,var(--sw-ink) 28%,transparent);position:relative;}
  .sw-hint i::after{content:"";position:absolute;left:50%;top:7px;width:4px;height:7px;border-radius:2px;background:var(--sw-accent);transform:translateX(-50%);animation:sw-wheel 1.7s ease-in-out infinite;}
  @keyframes sw-wheel{0%{opacity:0;top:6px}40%{opacity:1}100%{opacity:0;top:17px}}
  .sw-track{position:relative;z-index:1;width:100%;pointer-events:none;}
  @media (max-width:860px){
    .sw-nav{display:none;}
    .sw-copylayer::before{width:100%;height:60%;top:auto;bottom:0;background:linear-gradient(0deg,var(--sw-bg) 8%,color-mix(in srgb,var(--sw-bg) 70%,transparent) 46%,transparent 100%);}
    /* Anchor copy to the bottom, clear of the home indicator / collapsing URL bar.
       dvh + env() are progressive: browsers that lack them keep the vh fallback line. */
    .sw-copy{left:clamp(18px,5vw,64px);right:clamp(18px,5vw,64px);top:auto;bottom:clamp(64px,14vh,120px);transform:none;width:auto;max-width:560px;}
    .sw-copy{bottom:calc(clamp(56px,12dvh,110px) + env(safe-area-inset-bottom));}
    .sw-copy__title{font-size:clamp(1.9rem,7.5vw,2.7rem);}
    .sw-copy__body{max-width:none;font-size:clamp(.98rem,3.6vw,1.1rem);} .sw-scene__video,.sw-scene__still{object-position:center 46%;}
    .sw-hint{bottom:calc(20px + env(safe-area-inset-bottom));}
    .sw-route{gap:16px;right:6px;} .sw-route__label{display:none;}
  }
  /* Portrait phones crop a 16:9 clip hard; keep the framing centred so the focal
     subject (which the camera dives toward) stays in view. */
  @media (max-width:860px) and (orientation:portrait){
    .sw-scene__video,.sw-scene__still{object-position:center 44%;}
  }
  /* Touch: give the route dots a finger-sized hit area without growing the visible dot. */
  @media (hover:none) and (pointer:coarse){
    .sw-route{padding:14px 6px;}
    .sw-route__dot{width:28px;height:28px;}
    .sw-btn{padding:15px 26px;}
  }
  @media (prefers-reduced-motion:reduce){ .sw-hint i::after{animation:none;} .sw-pt{display:none;} }
  `;
  // Wrap in a cascade layer so the page's own theme tokens (unlayered
  // :root / .sw-root { --sw-bg / --sw-ink / --sw-accent … }) always win over
  // these defaults, regardless of injection order. Enables clean dark themes.
  const style = document.createElement('style'); style.id = 'sw-css';
  style.textContent = '@layer sw {\n' + css + '\n}';
  document.head.appendChild(style);
}

// Expose for module + global use.
if (typeof module !== 'undefined' && module.exports) module.exports = { mountScrollWorld };
if (typeof window !== 'undefined') window.mountScrollWorld = mountScrollWorld;
