#!/usr/bin/env python3
"""DALI CHAT on the www.dali-ai.co.uk homepage (preview, 18 Dec 2026). Idempotent.
Hero pill, front showcase section right after the hero, and a sixth ecosystem card.
Mirrors into scripts/live-pages. Called at the end of scripts/no-crypto-transform.py."""
import os, sys, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
import importlib.util
spec = importlib.util.spec_from_file_location("prism_icons", os.path.join(ROOT, "scripts/prism-icons.py"))
pi = importlib.util.module_from_spec(spec); spec.loader.exec_module(pi)

CHAT = "https://chat.dali-ai.co.uk"
DM = '<span class="dali-mark">DALI</span>'
LIVE = '<span class="chip chip-live badge-live-now"><span class="chip-dot" aria-hidden="true"></span>LIVE NOW</span>'
ARROW = '<svg class="ico" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
MARK = "/* DALI CHAT homepage (preview, 18 Dec 2026) */"

def chat_emblem(uid):
    g = uid
    defs = (f'<defs><linearGradient id="{g}-l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="var(--em-a)"/><stop offset="1" stop-color="var(--em-b)"/></linearGradient>'
            f'<linearGradient id="{g}-m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--em-a)" stop-opacity=".6"/><stop offset="1" stop-color="var(--em-b)" stop-opacity=".22"/></linearGradient>'
            f'<linearGradient id="{g}-d" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="var(--em-a)"/></linearGradient></defs>')
    S = f'stroke="url(#{g}-l)" stroke-linejoin="round"'
    # Speech bubble with the DALI D, taken from the official DALI CHAT logo (/workspace/dali-chat/public/logo.svg).
    body = (f'<path d="M23 3.5C13.6 3.5 6 9.6 6 17.2c0 4.2 2.4 8 6.2 10.5l-1.6 5.3c-.2.8.7 1.5 1.4 1l6.3-4c1.5.4 3 .6 4.7.6 9.4 0 17-6.1 17-13.4S32.4 3.5 23 3.5z" fill="url(#{g}-m)" {S} stroke-width="1.8"/>'
            f'<path d="M17.6 10.8h5.6c4.6 0 7.6 2.7 7.6 6.5s-3 6.5-7.6 6.5h-5.6c-.7 0-1.2-.5-1.2-1.2V12c0-.7.5-1.2 1.2-1.2zm3.4 3.7v5.8h2c2.2 0 3.6-1.2 3.6-2.9s-1.4-2.9-3.6-2.9z" fill="url(#{g}-d)" fill-rule="evenodd"/>'
            f'<path d="M39.5 29.5l1 2.3 2.3 1-2.3 1-1 2.3-1-2.3-2.3-1 2.3-1z" fill="#ffffff" opacity=".9"/>')
    return f'<svg class="pi-emblem" viewBox="0 0 46 40" aria-hidden="true" focusable="false">{defs}{body}</svg>'

def chat_prism(uid):
    return (f'<span class="pi pi-chat" aria-hidden="true"><span class="pi-aura"></span>'
            f'<span class="pi-prism"><span class="pi-mesh"></span><span class="pi-shine"></span>{chat_emblem(uid)}</span></span>')

def rep(s, old, new, label):
    if s.count(old) != 1:
        raise SystemExit(f"MISS {label}: {s.count(old)}")
    return s.replace(old, new)

def orbit_chat_badge():
    emblem = chat_emblem("nc-chat").replace('class="pi-emblem"', 'class="dali-app-emblem"')
    return ('<span class="dali-app-badge dali-app-badge-chat" role="img" aria-label="DALI CHAT"><span class="dali-app-aura" aria-hidden="true"></span>'
            '<span class="dali-app-prism" aria-hidden="true"><span class="dali-app-mesh"></span><span class="dali-app-shine"></span>' + emblem +
            '<span class="dali-app-label"><span class="dali-mark">DALI</span><span>CHAT</span></span></span></span>')

def orbit(s):
    if 'data-app-orbit="chat"' in s:
        return s
    # Eight items on the shared ring, evenly spaced every 45 degrees, apps and coins alternating.
    step = 45
    for k, i in (('app-orbit="pay"', 0), ('coin-orbit="gbp"', 1), ('app-orbit="book"', 2), ('coin-orbit="usd"', 3),
                 ('app-orbit="invoice"', 4), ('coin-orbit="eur"', 5), ('app-orbit="intel"', 6)):
        pat = rf'style="--r:[0-9.]+;--dur:[^"]*" data-{k}'
        m = re.search(pat, s)
        if not m:
            raise SystemExit(f"MISS ring {k}")
        ph = step * i
        s = s[:m.start()] + f'style="--r:0.345;--dur:32s;--phase:{ph}deg;--delay:{-ph / 360 * 32:.3f}s" data-{k}' + s[m.end():]
    ph = step * 7
    chat = (f'\n      <div class="dali-orbit dali-orbit-app" style="--r:0.345;--dur:32s;--phase:{ph}deg;--delay:{-ph / 360 * 32:.3f}s" data-app-orbit="chat">\n'
            '        <div class="dali-arm"><div class="dali-level">\n          ' + orbit_chat_badge() + '\n        </div></div>\n      </div>')
    i = s.index('data-app-orbit="intel"')
    end = s.index('</div></div>\n      </div>', i) + len('</div></div>\n      </div>')
    s = s[:end] + chat + s[end:]
    s = s.replace('illustrative pound, dollar and euro coins and the DALI PAY, DALI BOOK, DALI INVOICE and DALI INTEL apps.',
                  'illustrative pound, dollar and euro coins and the DALI PAY, DALI BOOK, DALI INVOICE, DALI INTEL and DALI CHAT apps.')
    return s

def products_eco(p="products/index.html"):
    s = open(p, encoding="utf8").read()
    if 'accent-chat' in s:
        return
    id_start = '<li class="eco-node eco-pos-4 accent-id">'
    if s.count(id_start) != 1:
        raise SystemExit("MISS products ID node")
    i = s.index(id_start)
    chat_node = (f'<li class="eco-node eco-pos-5 accent-chat"><a href="{CHAT}" target="_blank" rel="noopener noreferrer" data-eco="dali-chat">'
                 f'<span class="eco-icon pi-host">{chat_prism("pi-p-8-chat")}</span><span class="eco-name">DALI CHAT</span>{LIVE}</a></li>')
    s = s[:i] + chat_node + s[i:]
    s = rep(s, '<ul class="eco-nodes eco-nodes--five" aria-label="DALI ecosystem modules">', '<ul class="eco-nodes eco-nodes--five eco-nodes--six" aria-label="DALI ecosystem modules">', "products eco list")
    open(p, "w", encoding="utf8").write(s)
    m = os.path.join("scripts/live-pages", p)
    if os.path.exists(m):
        open(m, "w", encoding="utf8").write(s)

COLLECTIONS = [
    ("original", "", "Original Collection", "6 Daily AI Companions", ["Arjun", "Sophie", "Jordan", "Mira", "Kai", "Luna"], "Warm, private companions for daily support and conversation, with natural voices.", "Open Original"),
    ("anime", "/anime", "Anime Collection", "7 Anime Style Companions", ["Amara", "Scarlett", "Yuki", "Zuri", "Ren", "Dev", "Mochi"], "Seven anime style characters, each with their own personality and voice.", "Open Anime"),
    ("christmas", "/christmas", "Christmas Collection", "6 Festive Companions", ["Santa Claus", "Mrs Claus", "Holly", "Jingles", "Frosty", "Ginger"], "Festive companions with voice previews and festive ambience.", "Open Christmas"),
]

def collections_html():
    out = []
    for key, path, title, count, names, line, cta in COLLECTIONS:
        pills = "".join(f'<li>{n}</li>' for n in names)
        out.append(
            f'<li class="dc-col dc-col-{key}"><a class="dc-col-link" href="{CHAT}{path}" target="_blank" rel="noopener noreferrer">'
            f'<span class="dc-col-top"><span class="dc-col-title">{title}</span><span class="dc-col-count">{count}</span></span>'
            f'<span class="dc-col-line">{line}</span>'
            f'<ul class="dc-col-names" aria-label="{title} companions">{pills}</ul>'
            f'<span class="dc-col-cta">{cta} {ARROW}</span></a></li>')
    return '<div class="dc-cols-wrap"><h3 class="dc-cols-h">Three Collections To Choose From</h3><ul class="dc-cols">' + "".join(out) + '</ul></div>'

def products_showcase(p="products/index.html"):
    s = open(p, encoding="utf8").read()
    if 'id="dali-chat"' in s:
        return
    anchor = '<section class="section" aria-labelledby="eco-h">'
    if s.count(anchor) != 1:
        raise SystemExit(f"MISS products eco section {s.count(anchor)}")
    block = f"""<section class="section dc-section dc-products" id="dali-chat" aria-labelledby="chat-h"><div class="wrap">
        <div class="dc-card dds-glass dds-glass-edge">
          <div class="dc-main">
            <span class="pi-host dc-icon">{chat_prism("dc-prod")}</span>
            <div class="dc-copy">
              <p class="eyebrow">New From {DM} AI Systems</p>
              <div class="dc-title"><h2 id="chat-h">{DM} CHAT</h2>{LIVE}</div>
              <p class="dc-tag">Warm, Private AI Companions, Day Or Night.</p>
              <p class="dc-body">Warm, private 24/7 AI companions for daily support and conversation, now with three collections of companions and natural voices.</p>
              <ul class="dc-hooks">
                <li><strong>Free For Personal Use.</strong> A generous daily usage allowance. Upgrade for unlimited chats and extra companions.</li>
                <li><strong>For Businesses.</strong> Want to integrate or tailor {DM} CHAT for your teams, apps or customer experience? Talk to {DM} AI Systems.</li>
              </ul>
              <div class="actions">
                <a class="btn btn-primary dds-btn dds-btn-primary" href="{CHAT}" target="_blank" rel="noopener noreferrer"><span>Open {DM.replace('dali-mark"', 'dali-mark dali-mark--on-btn"')} CHAT</span>{ARROW}</a>
                <a class="btn btn-secondary dds-btn dds-btn-glass" href="/contact/"><span>Talk To {DM} AI Systems</span></a>
              </div>
              <p class="dc-note">18+ AI companion service. Not clinical therapy or medical advice.</p>
            </div>
          </div>
          {collections_html()}
        </div>
      </div></section>
"""
    i = s.index(anchor)
    s = s[:i] + block + s[i:]
    open(p, "w", encoding="utf8").write(s)
    m = os.path.join("scripts/live-pages", p)
    if os.path.exists(m):
        open(m, "w", encoding="utf8").write(s)

def main():
    p = "index.html"
    s = open(p, encoding="utf8").read()
    if 'id="dali-chat"' in s:
        print("dali chat already applied"); return
    s = orbit(s)
    # 1. Hero pill
    anchor = '<li><a class="ah-c-intel" href="#dali-intel"><i aria-hidden="true"></i><span class="dali-mark">DALI</span> INTEL <small class="badge-live-now">LIVE NOW</small></a></li>'
    s = rep(s, anchor, anchor + f'\n            <li><a class="ah-c-chat" href="{CHAT}" target="_blank" rel="noopener noreferrer"><i aria-hidden="true"></i><span class="dali-mark">DALI</span> CHAT <small class="badge-live-now">LIVE NOW</small></a></li>', "hero pill")
    # 2. Showcase right after the hero
    hero_end = s.index("</section>", s.index('<section class="w3-hero"')) + len("</section>")
    names = "".join(f'<li class="dc-name dc-n{i+1}"><i aria-hidden="true"></i>{n}</li>' for i, n in enumerate(["Arjun", "Sophie", "Jordan", "Mira", "Kai", "Luna"]))
    showcase = f'''

    <section class="section dc-section" id="dali-chat" aria-labelledby="chat-h">
      <div class="wrap">
        <div class="dc-card dds-glass dds-glass-edge dds-reveal">
          <div class="dc-main">
            <span class="pi-host dc-icon">{chat_prism("dc-show")}</span>
            <div class="dc-copy">
              <p class="dds-eyebrow">New From {DM} AI Systems</p>
              <div class="dc-title"><h2 id="chat-h">{DM} CHAT</h2>{LIVE}</div>
              <p class="w3-tag">Warm, Private AI Companions, Day Or Night.</p>
              <p class="w3-body">Warm, private 24/7 AI companions for daily support and conversation, now with three collections of companions and natural voices.</p>
              <ul class="dc-hooks">
                <li><strong>Free For Personal Use.</strong> A generous daily usage allowance. Upgrade for unlimited chats and extra companions.</li>
                <li><strong>For Businesses.</strong> Want to integrate or tailor {DM} CHAT for your teams, apps or customer experience? Talk to {DM} AI Systems.</li>
              </ul>
              <div class="actions">
                <a class="btn btn-primary dds-btn dds-btn-primary" href="{CHAT}" target="_blank" rel="noopener noreferrer"><span>Open {DM.replace('dali-mark"', 'dali-mark dali-mark--on-btn"')} CHAT</span>{ARROW}</a>
                <a class="btn btn-secondary dds-btn dds-btn-glass" href="/contact/"><span>Talk To {DM} AI Systems</span></a>
              </div>
              <p class="dc-note">18+ AI companion service. Not clinical therapy or medical advice.</p>
            </div>
          </div>
          {collections_html()}
        </div>
      </div>
    </section>'''
    s = s[:hero_end] + showcase + s[hero_end:]
    # 3. Ecosystem: sixth card, before DALI ID
    id_start = '<li class="eco-node eco-pos-4 accent-id">'
    i = s.index(id_start)
    chat_node = (f'<li class="eco-node eco-pos-5 accent-chat"><a href="{CHAT}" target="_blank" rel="noopener noreferrer" data-eco="dali-chat">'
                 f'<span class="eco-icon pi-host">{chat_prism("pi-h-6-chat")}</span><span class="eco-name">DALI CHAT</span>{LIVE}</a></li>')
    s = s[:i] + chat_node + s[i:]
    s = rep(s, '<ul class="eco-nodes eco-nodes--five" aria-label="DALI ecosystem modules">', '<ul class="eco-nodes eco-nodes--five eco-nodes--six" aria-label="DALI ecosystem modules">', "eco list")
    # Lead copy left unchanged.
    open(p, "w", encoding="utf8").write(s)
    m = os.path.join("scripts/live-pages", p)
    if os.path.exists(m):
        open(m, "w", encoding="utf8").write(s)
    css = "assets/dali-universe.css"
    c = open(css, encoding="utf8").read()
    if MARK not in c:
        open(css, "w", encoding="utf8").write(c.rstrip() + "\n" + CSS)
    products_eco()
    products_showcase()
    print("dali chat applied")

CSS = MARK + r"""
.ah-c-chat{--ac:#2dd4bf}
.dali-app-badge-chat{--em-a:#5eead4;--em-b:#a78bfa;--rim-1:#99f6e4;--rim-2:#2dd4bf;--rim-3:#8b5cf6;--aura-1:rgba(45,212,191,.55);--aura-2:rgba(167,139,250,.34)}
.pi-chat{--em-a:#5eead4;--em-b:#a78bfa;--rim-1:#99f6e4;--rim-2:#2dd4bf;--rim-3:#8b5cf6;--aura-1:rgba(45,212,191,.55);--aura-2:rgba(167,139,250,.34)}
.dc-section{padding-top:8px}
.dc-card{position:relative;border-radius:28px;padding:26px 20px;overflow:hidden;background:radial-gradient(90% 120% at 0% 0%,rgba(45,212,191,.16),transparent 60%),radial-gradient(90% 120% at 100% 100%,rgba(139,92,246,.18),transparent 62%),rgba(10,12,30,.72)}
.dc-main{display:grid;gap:18px;justify-items:center;text-align:center}
.dc-icon.dc-icon{width:92px;height:92px}
.dc-title{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px;margin:4px 0 6px}
.dc-title h2{margin:0;font-size:clamp(1.9rem,6vw,2.6rem);letter-spacing:.02em}
.dc-names{list-style:none;margin:14px 0 0;padding:0;display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
.dc-name{display:inline-flex;align-items:center;gap:7px;padding:6px 12px;border-radius:999px;font-size:.82rem;font-weight:650;color:#e6ebff;background:rgb(255 255 255/.05);box-shadow:inset 0 0 0 1px rgb(255 255 255/.12)}
.dc-name i{width:8px;height:8px;border-radius:50%;background:var(--nc);box-shadow:0 0 8px var(--nc)}
.dc-n1{--nc:#2dd4bf}.dc-n2{--nc:#f472d6}.dc-n3{--nc:#a78bfa}.dc-n4{--nc:#22e5ff}.dc-n5{--nc:#fbbf24}.dc-n6{--nc:#c4b5fd}
.dc-hooks{list-style:none;margin:16px 0 0;padding:0;display:grid;gap:10px;text-align:left}
.dc-hooks li{padding:12px 14px;border-radius:16px;font-size:.92rem;line-height:1.5;color:#c9d1ee;background:rgb(255 255 255/.04);box-shadow:inset 0 0 0 1px rgb(255 255 255/.1)}
.dc-hooks strong{color:#fff}
.dc-card .actions{justify-content:center;margin-top:18px}
.dc-note{margin:14px 0 0;font-size:.8rem;color:#9aa4c8}
/* Eight items share the hero ring: slightly smaller badges and coins on phones keep the spacing uncrowded. */
@media (max-width:640px){
  .dali-app-badge{width:50px;height:50px}
  .dali-app-aura{width:86px;height:86px;margin:-43px 0 0 -43px}
  .dali-app-emblem{width:24px;height:20px}
  .dali-app-label{font-size:7.8px}
  .dali-orbit[data-coin-orbit] .dali-coin{width:58px!important;height:58px!important}
}
@media (min-width:760px){
  .dc-card{padding:36px 40px}
  .dc-main{grid-template-columns:auto 1fr;align-items:center;gap:36px;justify-items:start;text-align:left}
  .dc-icon.dc-icon{width:150px;height:150px}
  .dc-title,.dc-names,.dc-card .actions{justify-content:flex-start}
  .dc-hooks{grid-template-columns:1fr 1fr}
}
/* Six ecosystem cards: BOOK, PAY, CONNECT, INVOICE, CHAT, ID */
@media (max-width:899px){
  .eco-nodes--five.eco-nodes--six .eco-node:last-child{grid-column:auto}
  .eco-nodes--five.eco-nodes--six .eco-node:last-child a{grid-template-columns:none;justify-content:normal}
  .eco-nodes--five.eco-nodes--six .eco-node:last-child .eco-icon{grid-row:auto}
  .eco-nodes--six .accent-chat .eco-name{white-space:nowrap}
}
@media (min-width:900px){
  .eco-nodes--five.eco-nodes--six .eco-pos-0{left:50%;top:9%}
  .eco-nodes--five.eco-nodes--six .eco-pos-1{left:85%;top:29%}
  .eco-nodes--five.eco-nodes--six .eco-pos-2{left:85%;top:71%}
  .eco-nodes--five.eco-nodes--six .eco-pos-3{left:50%;top:91%}
  .eco-nodes--five.eco-nodes--six .eco-pos-5{left:15%;top:71%}
  .eco-nodes--five.eco-nodes--six .eco-pos-4{left:15%;top:29%}
}

/* DALI CHAT collections (preview, 18 Dec 2026) */
.dc-tag{margin:0 0 8px;font-weight:700;color:#d9fdf6}
.dc-body{margin:0;color:#c9d1ee;line-height:1.6}
.dc-cols-wrap{margin-top:24px;padding-top:20px;border-top:1px solid rgb(255 255 255/.08)}
.dc-cols-h{margin:0 0 14px;font-size:1.05rem;letter-spacing:.01em;text-align:center;color:#eef2ff}
.dc-cols{list-style:none;margin:0;padding:0;display:grid;gap:12px}
.dc-col-link{--cc:#2dd4bf;position:relative;display:flex;flex-direction:column;gap:10px;height:100%;padding:18px 16px 16px;border-radius:20px;text-decoration:none;color:#e6ebff;background:radial-gradient(120% 90% at 0% 0%,color-mix(in srgb,var(--cc) 22%,transparent),transparent 62%),rgb(255 255 255/.035);box-shadow:inset 0 0 0 1px rgb(255 255 255/.1),inset 0 1px 0 rgb(255 255 255/.12);overflow:hidden}
.dc-col-link::before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:linear-gradient(90deg,var(--cc),transparent 85%)}
.dc-col-anime .dc-col-link{--cc:#f472d6}
.dc-col-christmas .dc-col-link{--cc:#f87171}
.dc-col-top{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:4px 10px}
.dc-col-title{font-size:1.08rem;font-weight:800;color:#fff}
.dc-col-count{font-size:.76rem;font-weight:700;color:var(--cc)}
.dc-col-line{font-size:.9rem;line-height:1.5;color:#c9d1ee}
.dc-col-names{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px}
.dc-col-names li{padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:650;color:#e6ebff;background:rgb(255 255 255/.05);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--cc) 40%,transparent)}
.dc-col-cta{display:inline-flex;align-items:center;gap:6px;margin-top:auto;font-size:.88rem;font-weight:750;color:#fff}
.dc-col-cta .ico{width:16px;height:16px;color:var(--cc)}
@media (hover:hover) and (pointer:fine){.dc-col-link{transition:transform .25s ease,box-shadow .25s ease}.dc-col-link:hover,.dc-col-link:focus-visible{transform:translateY(-3px);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--cc) 60%,transparent),0 14px 30px -18px var(--cc)}}
@media (min-width:760px){.dc-cols{grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.dc-cols-h{text-align:left}}
"""

if __name__ == "__main__":
    main()
