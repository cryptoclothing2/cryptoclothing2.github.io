#!/usr/bin/env python3
"""Hexagonal glass prism app symbols on the product cards (preview, 17 Dec 2026).
Idempotent. Applies to the homepage and /products/ grids only, and mirrors into scripts/live-pages.
Called at the end of scripts/no-crypto-transform.py so a rebuild keeps it."""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
MARK = "/* Prism card icons (preview, 17 Dec 2026) */"

def emblem(kind, uid):
    g = uid
    defs = (f'<defs><linearGradient id="{g}-l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="var(--em-a)"/><stop offset="1" stop-color="var(--em-b)"/></linearGradient>'
            f'<linearGradient id="{g}-m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--em-a)" stop-opacity=".55"/><stop offset="1" stop-color="var(--em-b)" stop-opacity=".18"/></linearGradient></defs>')
    S = f'stroke="url(#{g}-l)" fill="none" stroke-linecap="round" stroke-linejoin="round"'
    if kind == "pay":
        body = (f'<path d="M17 11a12 12 0 0 1 0 18" {S} stroke-width="2.4" opacity=".75"/><path d="M12.5 6.5a18 18 0 0 1 0 27" {S} stroke-width="2.4" opacity=".45"/>'
                f'<path d="M34 5 22 22h7l-3 13 13-18h-7z" fill="url(#{g}-l)" stroke="#ffffff" stroke-opacity=".55" stroke-width=".8" stroke-linejoin="round"/>')
    elif kind == "book":
        body = (f'<rect x="10" y="9" width="26" height="25" rx="5" fill="url(#{g}-m)" {S} stroke-width="2.2"/>'
                f'<path d="M10 16.5h26M17 5.5v6M29 5.5v6" {S} stroke-width="2.4"/>'
                f'<path d="M25 19.5l1.7 4 4 1.7-4 1.7-1.7 4-1.7-4-4-1.7 4-1.7z" fill="#ffffff"/>'
                f'<circle cx="16.5" cy="28.5" r="1.5" fill="var(--em-a)"/><circle cx="30" cy="29" r="1.3" fill="var(--em-a)"/>')
    elif kind == "invoice":
        body = (f'<path d="M13 5h14l7 7v22.5l-3.5-2-3.5 2-3.5-2-3.5 2-3.5-2L13 34.5z" fill="url(#{g}-m)" {S} stroke-width="2.2"/>'
                f'<path d="M27 5v7h7" {S} stroke-width="2"/>'
                f'<path d="M26 14.5 19.5 24h4.5l-2 6.5 7-9.5h-4.5z" fill="#ffffff"/>'
                f'<path d="M17 18h3M17 28h2" {S} stroke-width="2"/>')
    elif kind == "intel":
        body = (f'<path d="M7 20c4.5-7.5 9-10.5 16-10.5S34.5 12.5 39 20c-4.5 7.5-9 10.5-16 10.5S11.5 27.5 7 20z" fill="url(#{g}-m)" {S} stroke-width="2.2"/>'
                f'<circle cx="23" cy="20" r="6.2" {S} stroke-width="2"/>'
                f'<circle cx="23" cy="20" r="2.6" fill="#ffffff"/>'
                f'<path d="M23 9.5V6M12 11l-2-2.5M34 11l2-2.5" {S} stroke-width="1.8" opacity=".8"/>'
                f'<circle cx="23" cy="4.5" r="1.6" fill="var(--em-a)"/><circle cx="8.5" cy="7" r="1.4" fill="var(--em-b)"/><circle cx="37.5" cy="7" r="1.4" fill="var(--em-b)"/>'
                f'<path d="M14 33.5a12 12 0 0 0 18 0" {S} stroke-width="1.6" opacity=".55" stroke-dasharray="2 3"/>')
    elif kind == "connect":
        body = (f'<path d="M6 8.5A3.5 3.5 0 0 1 9.5 5h17A3.5 3.5 0 0 1 30 8.5v8a3.5 3.5 0 0 1-3.5 3.5H15l-5.5 4.5V22h0A3.5 3.5 0 0 1 6 18.5z" fill="url(#{g}-m)" {S} stroke-width="2.2"/>'
                f'<path d="M30 14h6.5A3.5 3.5 0 0 1 40 17.5v7A3.5 3.5 0 0 1 36.5 28H36v4.5L31 28h-6" {S} stroke-width="2" opacity=".8"/>'
                f'<circle cx="13" cy="13.5" r="1.7" fill="#ffffff"/><circle cx="18" cy="13.5" r="1.7" fill="#ffffff"/><circle cx="23" cy="13.5" r="1.7" fill="#ffffff"/>'
                f'<circle cx="40" cy="8" r="1.5" fill="var(--em-a)"/><path d="M33 7.5a5 5 0 0 1 4 0" {S} stroke-width="1.5" opacity=".7"/>')
    elif kind == "id":
        body = (f'<path d="M23 3.5 37 8.5v9.5c0 8.5-5.8 15-14 18.5C14.8 33 9 26.5 9 18V8.5z" fill="url(#{g}-m)" {S} stroke-width="2.2"/>'
                f'<circle cx="23" cy="15.5" r="4" {S} stroke-width="2"/>'
                f'<path d="M15.8 27.5c1.2-4.2 3.8-6.2 7.2-6.2s6 2 7.2 6.2" {S} stroke-width="2"/>'
                f'<path d="M23 3.5v3" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>')
    elif kind == "digital":
        body = (f'<rect x="8" y="7" width="30" height="22" rx="3.5" fill="url(#{g}-m)" {S} stroke-width="2.2"/>'
                f'<path d="M8 13h30M19 29v5M27 29v5M15 34h16" {S} stroke-width="2"/>'
                f'<path d="M25 15.5 20 23h3.5l-1.5 4.5 5.5-7.5H24z" fill="#ffffff"/>'
                f'<circle cx="11.5" cy="10" r="1" fill="var(--em-a)"/><circle cx="14.5" cy="10" r="1" fill="var(--em-b)"/>')
    else:  # enterprise
        body = (f'<path d="M9 35V9.5L22 5v30M22 14l14 4.5V35M6 35h34" fill="url(#{g}-m)" {S} stroke-width="2.2"/>'
                f'<path d="M14 13h3M14 18.5h3M14 24h3M14 29.5h3M27 22h3M27 27.5h3M31.5 22h0M27 33v-2" {S} stroke-width="2"/>'
                f'<path d="M36 4.5l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2z" fill="#ffffff"/>')
    return f'<svg class="pi-emblem" viewBox="0 0 46 40" aria-hidden="true" focusable="false">{defs}{body}</svg>'

def prism(kind, uid):
    return (f'<span class="pi pi-{kind}" aria-hidden="true"><span class="pi-aura"></span>'
            f'<span class="pi-prism"><span class="pi-mesh"></span><span class="pi-shine"></span>{emblem(kind, uid)}</span></span>')

KIND = {"dali-pay": "pay", "dali-book": "book", "dali-invoice": "invoice", "dali-intel": "intel", "dali-connect": "connect",
        "dali-id": "id", "dali-digital": "digital", "dali-enterprise": "enterprise"}

def span_end(s, start):
    depth = 0
    for m in re.finditer(r'<span\b|</span>', s[start:]):
        depth += 1 if m.group(0) == "<span" else -1
        if depth == 0:
            return start + m.end()
    raise SystemExit("unbalanced span")

def apply(p, tag):
    s = open(p, encoding="utf8").read()
    if 'class="pi pi-' in s:
        return 0
    out, pos, n = [], 0, 0
    for m in re.finditer(r'<span class="(eco-icon|tile-icon)">', s):
        if m.start() < pos:
            continue
        end = span_end(s, m.start())
        inner = s[m.end():end - 7]
        pre = s[max(0, m.start() - 600):m.start()]
        if "eco-coins" in inner or "dev-spanner" in inner:
            continue
        hrefs = re.findall(r'(?:/products/|//id\.dali-ai\.co\.uk)([a-z-]+)', pre)
        key = "dali-id" if "eco-id-svg" in inner else (hrefs[-1] if hrefs else "")
        kind = KIND.get(key)
        if not kind:
            continue
        n += 1
        out.append(s[pos:m.start()])
        out.append(f'<span class="{m.group(1)} pi-host">' + prism(kind, f"pi-{tag}-{n}-{kind}") + "</span>")
        pos = end
    out.append(s[pos:])
    s = "".join(out)
    open(p, "w", encoding="utf8").write(s)
    mir = os.path.join("scripts/live-pages", p)
    if os.path.exists(mir):
        open(mir, "w", encoding="utf8").write(s)
    return n

CSS = MARK + r"""
.pi-host.pi-host{position:relative;display:grid;place-items:center;width:58px;height:58px;flex:none;background:none!important;box-shadow:none!important;border-radius:0;animation:none!important;overflow:visible;will-change:auto;transition:transform .25s ease}
.pi-host.pi-host::before,.pi-host.pi-host::after{content:none!important;display:none!important}
.pi{position:relative;display:block;width:100%;height:100%;--em-a:#22e5ff;--em-b:#8b5cf6}
.pi-aura{position:absolute;left:50%;top:50%;width:170%;height:170%;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(closest-side,var(--aura-1),var(--aura-2) 55%,transparent 78%);pointer-events:none}
.pi-prism{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;clip-path:polygon(50% 0,93% 25%,93% 75%,50% 100%,7% 75%,7% 25%);background:linear-gradient(150deg,var(--rim-1),var(--rim-2) 45%,var(--rim-3))}
.pi-prism::before{content:"";position:absolute;inset:2.5px;clip-path:polygon(50% 0,93% 25%,93% 75%,50% 100%,7% 75%,7% 25%);background:linear-gradient(160deg,rgba(255,255,255,.32) 0%,rgba(255,255,255,.06) 26%,rgba(10,12,30,.84) 52%,rgba(6,8,22,.95) 100%),radial-gradient(120% 90% at 50% 110%,var(--aura-1),transparent 70%),#0a0c1e}
.pi-mesh{position:absolute;inset:2.5px;clip-path:polygon(50% 0,93% 25%,93% 75%,50% 100%,7% 75%,7% 25%);background-image:linear-gradient(30deg,rgba(255,255,255,.08) 1px,transparent 1px),linear-gradient(150deg,rgba(255,255,255,.08) 1px,transparent 1px);background-size:11px 11px}
.pi-shine{position:absolute;left:16%;top:6%;width:44%;height:26%;border-radius:50%;background:radial-gradient(closest-side,rgba(255,255,255,.8),rgba(255,255,255,0));transform:rotate(-24deg);opacity:.8}
.pi-host .pi-emblem{position:relative;z-index:1;width:66%!important;height:58%!important;color:#fff;filter:none}
.pi-pay{--em-a:#22e5ff;--em-b:#8b5cf6;--rim-1:#a5f3fc;--rim-2:#22d3ee;--rim-3:#8b5cf6;--aura-1:rgba(34,229,255,.55);--aura-2:rgba(139,92,246,.32)}
.pi-book{--em-a:#f9a8d4;--em-b:#a855f7;--rim-1:#fbcfe8;--rim-2:#ec4899;--rim-3:#8b5cf6;--aura-1:rgba(236,72,153,.55);--aura-2:rgba(168,85,247,.32)}
.pi-invoice{--em-a:#fde68a;--em-b:#ec4899;--rim-1:#fef3c7;--rim-2:#f59e0b;--rim-3:#ec4899;--aura-1:rgba(251,191,36,.55);--aura-2:rgba(236,72,153,.30)}
.pi-intel{--em-a:#6ee7b7;--em-b:#22d3ee;--rim-1:#a7f3d0;--rim-2:#10b981;--rim-3:#22d3ee;--aura-1:rgba(16,185,129,.55);--aura-2:rgba(34,211,238,.32)}
.pi-connect{--em-a:#7dd3fc;--em-b:#3b82f6;--rim-1:#bae6fd;--rim-2:#0ea5e9;--rim-3:#22d3ee;--aura-1:rgba(14,165,233,.55);--aura-2:rgba(34,211,238,.32)}
.pi-id{--em-a:#a5b4fc;--em-b:#22d3ee;--rim-1:#c7d2fe;--rim-2:#6366f1;--rim-3:#22d3ee;--aura-1:rgba(99,102,241,.55);--aura-2:rgba(34,211,238,.30)}
.pi-digital{--em-a:#f0abfc;--em-b:#a855f7;--rim-1:#f5d0fe;--rim-2:#d946ef;--rim-3:#8b5cf6;--aura-1:rgba(217,70,239,.55);--aura-2:rgba(168,85,247,.32)}
.pi-enterprise{--em-a:#ddd6fe;--em-b:#c026d3;--rim-1:#ede9fe;--rim-2:#a855f7;--rim-3:#d946ef;--aura-1:rgba(168,85,247,.55);--aura-2:rgba(217,70,239,.30)}
@media (hover:hover) and (pointer:fine){
  a:hover .pi-host.pi-host,a:focus-visible .pi-host.pi-host,.product-card:hover .pi-host.pi-host{transform:translateY(-3px) scale(1.08)}
}
@media (hover:none),(pointer:coarse),(max-width:900px){
  .pi-host.pi-host,.pi-host.pi-host *{transition:none!important;animation:none!important}
  a:hover .pi-host.pi-host,a:active .pi-host.pi-host,a:focus-visible .pi-host.pi-host,.product-card:hover .pi-host.pi-host{transform:none}
}
"""

def main():
    total = {}
    for p, tag in (("index.html", "h"), ("products/index.html", "p")):
        total[p] = apply(p, tag)
    css = "assets/dali-universe.css"
    c = open(css, encoding="utf8").read()
    if MARK not in c:
        open(css, "w", encoding="utf8").write(c.rstrip() + "\n" + CSS)
    print("prism icons:", total)

if __name__ == "__main__":
    main()
