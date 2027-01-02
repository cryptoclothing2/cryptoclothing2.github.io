// Automated check: in the Play with Albie games, any text on a coloured background
// (relative luminance under 0.7) must be white or near-white (luminance over 0.9).
// Also reports WCAG contrast of white text against each coloured background.
// Usage: node scripts/albie-games-contrast.cjs   (servers: DALI Two :4410, website :4491, DALI One :4420)
const { chromium } = require(process.env.PLAYWRIGHT_PATH || '/home/box/.dali-tools/node_modules/playwright');

async function flag(page, host) {
  // The release candidate enables the games on each host, so no override is needed.
}

function scan() {
  const parse = s => { const m = s && s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const lum = c => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
  const over = (top, bot) => ({ r: top.r * top.a + bot.r * (1 - top.a), g: top.g * top.a + bot.g * (1 - top.a), b: top.b * top.a + bot.b * (1 - top.a), a: 1 });
  const stops = img => { const out = []; const re = /rgba?\([^)]+\)/g; let m; while ((m = re.exec(img || ''))) out.push(parse(m[0])); return out; };
  // Background layers behind an element, composited down to an opaque colour.
  function bgLayers(elm) {
    const layers = []; let node = elm; let stopAt = null;
    // A gradient border (… padding-box, … border-box) only paints the border, not behind the text.
    const borderOnly = e => { const bi = getComputedStyle(e).backgroundImage || ''; return /border-box/.test(bi) && /padding-box/.test(bi); };
    while (node && node.nodeType === 1) {
      const cs = getComputedStyle(node);
      let img = cs.backgroundImage;
      if (img && img !== 'none') {
        const parts = img.split(/\),\s*(?=(?:repeating-)?(?:linear|radial|conic)-gradient|url\()/).map(x => x.endsWith(')') ? x : x + ')');
        const clips = (cs.backgroundClip || '').split(',').map(x => x.trim());
        if (clips.includes('padding-box') && clips.includes('border-box')) img = parts.filter((x, i) => clips[i % clips.length] !== 'border-box').join(', ') || 'none';
      }
      if (img && img !== 'none') { const st = stops(img); if (st.length) layers.push(st); }
      const bc = parse(cs.backgroundColor);
      if (bc && bc.a > 0) layers.push([bc]);
      if (bc && bc.a >= 1 && (!img || img === 'none')) break;
      node = node.parentElement;
    }
    layers.push([{ r: 255, g: 255, b: 255, a: 1 }]);
    return layers;
  }
  function combos(layers) {
    // returns candidate opaque background colours (one per gradient stop combination, capped)
    let acc = [null];
    for (let i = layers.length - 1; i >= 0; i--) {
      const next = [];
      for (const base of acc) for (const c of layers[i]) next.push(base ? over(c, base) : (c.a >= 1 ? c : over(c, { r: 255, g: 255, b: 255, a: 1 })));
      acc = next.slice(0, 64);
    }
    return acc;
  }
  const root = document.getElementById('albie2-root');
  const results = [];
  let k = 0; for (const e of root.querySelectorAll('*')) e.setAttribute('data-cc', String(k++));
  const els = root.querySelectorAll('.albie2-play, .albie2-play *, .albie2-games, .albie2-games *');
  for (const elm of els) {
    const own = [...elm.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()).map(n => n.textContent.trim()).join(' ');
    const isInput = elm.tagName === 'INPUT';
    if (!own || isInput) continue;
    const cs = getComputedStyle(elm);
    if (cs.display === 'none' || cs.visibility === 'hidden' || !elm.getClientRects().length) continue;
    if (elm.closest('[hidden]')) continue;
    const fill = cs.webkitTextFillColor && cs.webkitTextFillColor !== cs.color ? cs.webkitTextFillColor : cs.color;
    const tc = parse(fill) || parse(cs.color);
    const bgs = combos(bgLayers(elm));
    const tl = lum(tc);
    for (const bg of bgs) {
      const bl = lum(bg);
      const ratio = (Math.max(tl, bl) + 0.05) / (Math.min(tl, bl) + 0.05);
      const coloured = bl < 0.7;
      const fail = coloured && tl <= 0.9;
      const size = parseFloat(cs.fontSize); const bold = parseInt(cs.fontWeight, 10) >= 700;
      const large = size >= 24 || (bold && size >= 18.66);
      results.push({ id: elm.getAttribute('data-cc'),   el: (elm.className && elm.className.baseVal === undefined ? elm.className : elm.tagName).toString().split(' ').filter(c => c.startsWith('albie2')).slice(-1)[0] || elm.tagName, text: (own || elm.value || '').slice(0, 40), tl: +tl.toFixed(3), bl: +bl.toFixed(3), ratio: +ratio.toFixed(2), large, fail, lowContrast: coloured && ratio < (large ? 3 : 4.5) });
    }
  }
  return results;
}

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  let failures = 0, low = 0, checked = 0;
  const lowList = new Map();
  for (const [host, url] of [['two', 'http://127.0.0.1:4410/'], ['site', 'http://127.0.0.1:4491/'], ['one', 'http://127.0.0.1:4420/']]) {
    for (const width of [360, 390, 1280]) {
      const ctx = await browser.newContext({ viewport: { width, height: width === 1280 ? 800 : 844 } });
      const page = await ctx.newPage();
      await flag(page, host);
      await page.addInitScript(() => { try { localStorage.setItem('albie_skip_intro', '1'); } catch (e) {} });
      await page.goto(url, { waitUntil: 'load' });
      await page.click('#albie2-root .albie2-avatar-btn', { force: true });
      await page.waitForTimeout(900);
      const states = [];
      const sharp = require(process.env.SHARP_PATH || '/home/box/.dali-tools/node_modules/sharp');
      const grabVisible = async (label, only = null) => {
        let r = await page.evaluate(scan);
        if (only) r = r.filter(x => only.has(x.id));
        // Hide the games text, screenshot, and read the real background pixels behind each text element.
        await page.evaluate(() => { for (const e of document.querySelectorAll('#albie2-root .albie2-games, #albie2-root .albie2-games *, #albie2-root .albie2-play, #albie2-root .albie2-play *')) { e.style.setProperty('color', 'transparent', 'important'); e.style.setProperty('-webkit-text-fill-color', 'transparent', 'important'); e.style.setProperty('text-shadow', 'none', 'important'); } });
        const shot = await page.screenshot();
        await page.evaluate(() => { for (const e of document.querySelectorAll('#albie2-root .albie2-games, #albie2-root .albie2-games *, #albie2-root .albie2-play, #albie2-root .albie2-play *')) { e.style.removeProperty('color'); e.style.removeProperty('-webkit-text-fill-color'); e.style.removeProperty('text-shadow'); } });
        const { data, info } = await sharp(shot).removeAlpha().raw().toBuffer({ resolveWithObject: true });
        const dpr = info.width / page.viewportSize().width;
        const px = (x, y) => { x = Math.round(x * dpr); y = Math.round(y * dpr); if (x < 0 || y < 0 || x >= info.width || y >= info.height) return null; const i = (y * info.width + x) * info.channels; return { r: data[i], g: data[i + 1], b: data[i + 2], a: 1 }; };
        const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
        const lum = c => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
        const ids = [...new Set(r.map(x => x.id))];
        const rects = await page.evaluate(ids => ids.map(id => { const e = document.querySelector(`[data-cc="${id}"]`); const b = e.getBoundingClientRect(); return { id, x: b.left, y: b.top, w: b.width, h: b.height }; }), ids);
        const clip = await page.evaluate(ids => {
          const o = {};
          for (const id of ids) {
            const e = document.querySelector('[data-cc="' + id + '"]');
            const containers = [e.closest('.albie2-games-stage'), e.closest('.albie2-panel')].filter(Boolean);
            if (!containers.length) containers.push(document.getElementById('albie2-root'));
            const c = { l: 0, t: 0, r: innerWidth, b: innerHeight };
            for (const container of containers) {
              const b = container.getBoundingClientRect();
              c.l = Math.max(c.l, b.left + 1); c.t = Math.max(c.t, b.top + 1);
              c.r = Math.min(c.r, b.right - 1); c.b = Math.min(c.b, b.bottom - 1);
            }
            o[id] = c;
          }
          return o;
        }, ids);
        const out = [];
        for (const rc of rects) {
          const meta = r.find(x => x.id === rc.id);
          const cl = clip[rc.id];
          if (cl) { const x2 = Math.min(rc.x + rc.w, cl.r), y2 = Math.min(rc.y + rc.h, cl.b); rc.x = Math.max(rc.x, cl.l); rc.y = Math.max(rc.y, cl.t); rc.w = x2 - rc.x; rc.h = y2 - rc.y; }
          if (rc.w < 4 || rc.h < 4) continue;
          const pts = [];
          for (const fy of [0.2, 0.5, 0.8]) for (const fx of [0.06, 0.25, 0.5, 0.75, 0.94]) pts.push(px(rc.x + rc.w * fx, rc.y + rc.h * fy));
          // edges just inside the padding, where glyphs rarely sit
          for (const fx of [0.1, 0.3, 0.5, 0.7, 0.9]) { pts.push(px(rc.x + rc.w * fx, rc.y + 2)); pts.push(px(rc.x + rc.w * fx, rc.y + rc.h - 2)); }
          const ls = pts.filter(Boolean).map(lum);
          if (!ls.length) continue;
          const tl = meta.tl;
          // Judge the surface by its median pixel, so thin pencil scribbles drawn on the pale pearl board
          // (decoration, not the background) do not count as a coloured background. Then also test the
          // darkest and lightest sampled pixels for contrast.
          const sorted = [...ls].sort((a, b) => a - b);
          const median = sorted[Math.floor(sorted.length / 2)];
          const surfaceColoured = median < 0.7;
          for (const bl of [median, sorted[0], sorted[sorted.length - 1]]) {
            const ratio = (Math.max(tl, bl) + 0.05) / (Math.min(tl, bl) + 0.05);
            const coloured = surfaceColoured;
            out.push({ ...meta, bl: +bl.toFixed(3), ratio: +ratio.toFixed(2), fail: coloured && tl <= 0.9, surface: +median.toFixed(3), lowContrast: coloured && ratio < (meta.large ? 3 : 4.5) });
          }
        }
        return { r, out };
      };

      // Check every text element, including those below the fold of the games panel.
      const grab = async label => {
        await page.evaluate(() => {
          const list = [...document.querySelectorAll('#albie2-root, #albie2-root *')].filter(e => e.scrollTop || e.scrollLeft || e.scrollHeight > e.clientHeight || e.scrollWidth > e.clientWidth);
          window.__albieContrastScroll = { elements: list.map(e => [e, e.scrollTop, e.scrollLeft]), x: window.scrollX, y: window.scrollY };
        });
        const first = await grabVisible(label);
        const out = [...first.out];
        const sampled = new Set(out.map(x => x.id));
        const pending = new Map(first.r.filter(x => !sampled.has(x.id)).map(x => [x.id, x]));
        try {
          while (pending.size) {
            const id = pending.keys().next().value;
            await page.evaluate(id => {
              const e = document.querySelector('[data-cc="' + id + '"]');
              if (e) e.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
            }, id);
            await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
            const next = await grabVisible(label, new Set(pending.keys()));
            for (const x of next.out) { out.push(x); pending.delete(x.id); }
            if (pending.has(id)) {
              // Never silently skip text that could not be brought into view.
              const fallback = first.r.filter(x => x.id === id);
              console.log('FALLBACK', host, width, label, fallback[0].el, JSON.stringify(fallback[0].text), 'using computed background');
              out.push(...fallback);
              pending.delete(id);
            }
          }
        } finally {
          await page.evaluate(() => {
            const saved = window.__albieContrastScroll;
            for (const [e, top, left] of saved.elements) { e.scrollTop = top; e.scrollLeft = left; }
            window.scrollTo({ left: saved.x, top: saved.y, behavior: 'instant' });
            delete window.__albieContrastScroll;
          });
        }
        states.push([label, out]);
      };
      await grab('chat chips (Play with Albie)');
      await page.click('.albie2-play');
      await page.waitForSelector('.albie2-games:not([hidden])');
      await grab('hub');
      await page.locator('.albie2-games-speak').first().click().catch(() => {});
      await page.waitForTimeout(200);
      await grab('hub read aloud pressed');
      await page.locator('.albie2-games-speak').first().click().catch(() => {});
      // quiz: answer, then finish
      await page.click('[data-game="quiz"].albie2-games-card');
      await grab('quiz');
      for (let i = 0; i < 8; i++) {
        await page.locator('.albie2-games-option').nth(i % 2).click();
        if (i === 0) await grab('quiz answered');
        const nx = page.locator('.albie2-games-btn-next');
        if (await nx.count()) await nx.click(); else break;
        await page.waitForTimeout(80);
      }
      await page.waitForTimeout(200);
      await grab('quiz finished');
      await page.click('.albie2-games-back');
      await page.click('[data-game="energy"].albie2-games-card');
      await page.click('[data-object="clip"]');
      await page.waitForTimeout(150);
      await grab('energy');
      await page.click('.albie2-games-back');
      await page.click('[data-game="twins"].albie2-games-card');
      await grab('twins');
      await page.click('.albie2-games-back');
      await page.click('[data-game="photon"].albie2-games-card');
      await page.click('[data-colour="violet"]');
      await page.click('.albie2-games-btn-shine');
      await page.waitForTimeout(300);
      await grab('photon');
      await page.click('.albie2-games-back');
      await page.click('[data-game="brownian"].albie2-games-card');
      await page.locator('.albie2-games-option').first().click();
      await page.waitForTimeout(200);
      await grab('brownian');
      let f = 0, l = 0, n = 0;
      for (const [label, r] of states) for (const x of r) {
        n++;
        if (x.fail) { f++; console.log(`FAIL ${host} ${width} ${label}: ${x.el} "${x.text}" textLum ${x.tl} ${x.dbg} bgLum ${x.bl}`); }
        if (x.lowContrast) { l++; lowList.set(`${x.el}|${x.text}|${x.bl}`, `${host} ${width} ${label}: ${x.el} "${x.text}" ratio ${x.ratio} bgLum ${x.bl}${x.large ? ' (large)' : ''}`); }
      }
      failures += f; low += l; checked += n;
      console.log(`${host} ${width}: ${states.length} states, ${n} text/background samples, white-rule failures ${f}, contrast below target ${l}`);
      await ctx.close();
    }
  }
  for (const v of lowList.values()) console.log('LOW', v);
  console.log(`TOTAL samples ${checked}, white-rule failures ${failures}, contrast below target ${low}`);
  await browser.close();
  process.exit(failures ? 1 : 0);
})();
