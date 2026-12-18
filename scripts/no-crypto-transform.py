#!/usr/bin/env python3
"""No-crypto preview transform for www.dali-ai.co.uk.

Source of truth for the crypto version: /workspace/no-crypto-preview/crypto-archive-c7874a3 (exact copy of live c7874a3, outside this repo).
The same originals are in git history at c7874a3.
  python3 scripts/no-crypto-transform.py          -> writes the no-crypto pages
  python3 scripts/no-crypto-transform.py --restore -> puts the crypto version back
Every replacement asserts it matched, so a missed item fails loudly.
"""
import re, sys, os, shutil, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# Kept outside the site repo so GitHub Pages never serves the crypto version.
ARCH = os.environ.get("CRYPTO_ARCHIVE", "/workspace/no-crypto-preview/crypto-archive-c7874a3")
os.chdir(ROOT)

if "--restore" in sys.argv:
    files = subprocess.check_output(["git", "-C", ARCH, "ls-files"] if os.path.isdir(os.path.join(ARCH, ".git")) else ["bash", "-c", f"cd {ARCH} && find . -type f"], text=True).split("\n")
    for f in filter(None, files):
        f = f[2:] if f.startswith("./") else f
        os.makedirs(os.path.dirname(f) or ".", exist_ok=True)
        shutil.copy2(os.path.join(ARCH, f), f)
    print("Restored crypto version from scripts/crypto-archive")
    sys.exit(0)

def rd(p): return open(os.path.join(ARCH, p), encoding="utf8").read()
def wr(p, s):
    open(p, "w", encoding="utf8").write(s)
    m = os.path.join("scripts/live-pages", p)
    if os.path.exists(m): open(m, "w", encoding="utf8").write(s)

def rep(s, old, new, count=1, label=""):
    n = s.count(old)
    if n != count:
        raise SystemExit(f"MISS {label or old[:70]!r}: expected {count}, found {n}")
    return s.replace(old, new)

def cut_element(s, start_pat, tag, label):
    """Remove the element whose opening tag matches start_pat, honouring nesting."""
    m = re.search(start_pat, s)
    if not m: raise SystemExit(f"MISS element {label}")
    i = m.start()
    depth = 0
    for t in re.finditer(rf"<(/?){tag}\b[^>]*>", s[i:]):
        depth += -1 if t.group(1) else 1
        if depth == 0:
            j = i + t.end()
            # swallow trailing newline/indent left behind
            k = j
            while k < len(s) and s[k] in " \t": k += 1
            if k < len(s) and s[k] == "\n": j = k + 1
            ls = s.rfind("\n", 0, i) + 1
            if s[ls:i].strip() == "": i = ls
            return s[:i] + s[j:]
    raise SystemExit(f"unbalanced {label}")

DM = '<span class="dali-mark">DALI</span>'

# ---------------- shared footer + footer DPI on every page ----------------
FOOT_OLD = f' {DM} does not currently offer cryptoasset investment, exchange or custody services, and nothing on this site is an invitation to buy, sell or hold cryptoassets. Blockchain and messaging payment features are in development and are not available.</p>'
COIN_OLD = ' Coin symbols on this site are original illustrations, not third party logos.'

def shared(s, p):
    if FOOT_OLD in s:
        s = s.replace(FOOT_OLD, '</p>')
    if COIN_OLD in s:
        s = s.replace(COIN_OLD, '')
    s = re.sub(r'<li><span>DPI: <span class="dali-mark">DALI</span> Price Intelligence</span> <span class="chip chip-in-development badge-dev badge-dev-neon">(?:(?!</li>).)*</span></li>', '', s, flags=re.S)
    s = s.replace('/assets/og/dali-ai-systems-wide-20261206b.jpg', '/assets/og/dali-ai-systems-wide-20261217.jpg')
    s = s.replace('/assets/og/dali-ai-systems-square-20261206b.jpg', '/assets/og/dali-ai-systems-square-20261217.jpg')
    s = s.replace('The DALI contactless D logo with six illustrative currency coins in orbit. Welcome to the New Age of Money.',
                  'The DALI contactless D logo with pound, dollar and euro coins in orbit. Welcome to the New Age of Money.')
    return s

pages = [x for x in subprocess.check_output("git ls-files '*.html'", shell=True, text=True).split() if not x.startswith('scripts/')]

def emblem(kind):
    g = f"nc-{kind}"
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
    else:
        body = (f'<path d="M7 20c4.5-7.5 9-10.5 16-10.5S34.5 12.5 39 20c-4.5 7.5-9 10.5-16 10.5S11.5 27.5 7 20z" fill="url(#{g}-m)" {S} stroke-width="2.2"/>'
                f'<circle cx="23" cy="20" r="6.2" {S} stroke-width="2"/>'
                f'<circle cx="23" cy="20" r="2.6" fill="#ffffff"/>'
                f'<path d="M23 9.5V6M12 11l-2-2.5M34 11l2-2.5" {S} stroke-width="1.8" opacity=".8"/>'
                f'<circle cx="23" cy="4.5" r="1.6" fill="var(--em-a)"/><circle cx="8.5" cy="7" r="1.4" fill="var(--em-b)"/><circle cx="37.5" cy="7" r="1.4" fill="var(--em-b)"/>'
                f'<path d="M14 33.5a12 12 0 0 0 18 0" {S} stroke-width="1.6" opacity=".55" stroke-dasharray="2 3"/>')
    return f'<svg class="dali-app-emblem" viewBox="0 0 46 40" aria-hidden="true" focusable="false">{defs}{body}</svg>'

def badge(kind, name):
    return (f'<span class="dali-app-badge dali-app-badge-{kind}" role="img" aria-label="DALI {name}">'
            f'<span class="dali-app-aura" aria-hidden="true"></span>'
            f'<span class="dali-app-prism" aria-hidden="true"><span class="dali-app-mesh"></span><span class="dali-app-shine"></span>{emblem(kind)}'
            f'<span class="dali-app-label"><span class="dali-mark">DALI</span><span>{name}</span></span></span></span>')

def orbit_badge(s, coin, kind, name):
    pat = rf'<div class="dali-orbit" style="([^"]*)" data-coin-orbit="{coin}">\s*<div class="dali-arm"><div class="dali-level">.*?</button>\s*</div></div>\s*</div>'
    m = re.search(pat, s, re.S)
    if not m: raise SystemExit(f"MISS orbit {coin}")
    new = (f'<div class="dali-orbit dali-orbit-app" style="{m.group(1)}" data-app-orbit="{kind}">\n'
           f'        <div class="dali-arm"><div class="dali-level">\n          {badge(kind, name)}\n        </div></div>\n      </div>')
    return s[:m.start()] + new + s[m.end():], m.start() + len(new)

def set_ring(s, attr, radius, phase, seconds):
    pat = rf'style="--r:[0-9.]+;--dur:[^"]*" data-{attr}'
    m = re.search(pat, s)
    if not m: raise SystemExit(f"MISS ring {attr}")
    delay = -(phase / 360) * seconds
    return s[:m.start()] + f'style="--r:{radius};--dur:{seconds}s;--phase:{phase}deg;--delay:{delay:.3f}s" data-{attr}' + s[m.end():]

def community_nodes(s):
    for c in ("sol", "btc", "eth"):
        s = cut_element(s, rf'<g class="cn cn-{c}">', "g", f"community {c}")
    for x, y in (("342.7", "149.1"), ("342.7", "226.9"), ("111.8", "86.1")):
        s = rep(s, f'<line class="sp" x1="200" y1="188" x2="{x}" y2="{y}"/>', '', 1, f"spoke {x}")
    return s

def eco_cards(s):
    s = cut_element(s, r'<li class="eco-next-card accent-dpi', "li", "dpi card")
    s = cut_element(s, r'<li class="eco-next-card accent-market', "li", "crypto market card")
    s = cut_element(s, r'<li class="eco-next-card accent-crypto', "li", "crypto adoption card")
    s = cut_element(s, r'<div class="eco-detail" data-eco-detail="crypto-adoption"', "div", "crypto adoption detail")
    return s

for p in pages:
    s = rd(p)
    s = shared(s, p)

    if p == "index.html":
        s = rep(s, ' <p class="w3-hero-limit">Crypto payments are not available yet.</p>\n'.strip() + "\n", "", 1, "hero limit") if ' <p class="w3-hero-limit">' in s else s
        s = re.sub(r'[ \t]*<p class="w3-hero-limit">Crypto payments are not available yet\.</p>\n', '', s)
        s = rep(s, ' Crypto payments are not available yet. Try the free demo.', ' Try the free demo.', 3, "meta desc")
        # Inner ring (r 0.225): the three coins GBP, EUR, USD at 0/120/240. Outer ring (r 0.315): PAY, BOOK, INVOICE, INTEL at 90 degree spacing.
        s, _ = orbit_badge(s, "btc", "pay", "PAY")
        s, _ = orbit_badge(s, "eth", "book", "BOOK")
        s, end = orbit_badge(s, "sol", "invoice", "INVOICE")
        intel = ('\n      <div class="dali-orbit dali-orbit-app" style="--r:0.315;--dur:38s;--phase:330deg;--delay:-34.833s" data-app-orbit="intel">\n'
                 '        <div class="dali-arm"><div class="dali-level">\n          ' + badge("intel", "INTEL") + '\n        </div></div>\n      </div>')
        s = s[:end] + intel + s[end:]
        # One shared ring (r 0.345, 32s): PAY, GBP, BOOK, USD, INVOICE, EUR, INTEL evenly spaced every 51.43 degrees.
        step = 360 / 7
        for k, i in (('app-orbit="pay"', 0), ('coin-orbit="gbp"', 1), ('app-orbit="book"', 2), ('coin-orbit="usd"', 3),
                     ('app-orbit="invoice"', 4), ('coin-orbit="eur"', 5), ('app-orbit="intel"', 6)):
            s = set_ring(s, k, 0.345, round(step * i, 2), 32)
        s = rep(s, '<span class="dali-trail" style="--r:0.225"></span>\n', '', 1, 'inner trail')
        s = rep(s, '<span class="dali-trail is-outer" style="--r:0.315"></span>', '<span class="dali-trail is-outer" style="--r:0.345"></span>', 1, 'outer trail')
        s = re.sub(r'[ \t]*<div class="dali-coin-info"[^>]*>.*?</div>\n', '', s, flags=re.S)
        s = rep(s, 'with six illustrative currency coins. Coin symbols are original <span class="dali-mark">DALI</span> illustrations. No prices or rates are shown.',
                'with illustrative pound, dollar and euro coins and the DALI PAY, DALI BOOK, DALI INVOICE and DALI INTEL apps.', 1, "figcaption")
        s = rep(s, 'Crypto, Messaging And Security Details', 'Messaging And Security Details', 1)
        s = rep(s, 'Send And Request Crypto <span class="dds-gradient-text">From A Conversation</span>', 'Send And Request Payments <span class="dds-gradient-text">From A Conversation</span>', 1)
        s = rep(s, f'{DM} PAY is building send and request for crypto from conversations, starting with Solana. It is being built for WhatsApp, Telegram and Microsoft Teams. Crypto payments are not available yet, so you can try how it is designed to work as a simulated demo.',
                f'{DM} PAY is building send and request for payments from conversations. It is being built for WhatsApp, Telegram and Microsoft Teams. You can try how it is designed to work as a simulated demo.', 1, "story lead")
        s = rep(s, ' and WhatsApp share links for payment requests.', ' and payment request links you can share in WhatsApp.', 1, "works today")
        s = rep(s, 'the conversations, Solana sends and requests, secure approval', 'the conversations, sends and requests, secure approval', 1)
        s = rep(s, 'Send and request crypto from conversations, starting with Solana. Ethereum and Bitcoin are being explored.', 'Send and request payments from conversations.', 1)
        s = rep(s, ' has no partnership with them. Solana, Ethereum and Bitcoin names identify those technologies only.', ' has no partnership with them.', 1)
        s = rep(s, 'Intelligent software. Blockchain assisted payments. Seamless digital experiences.', 'Intelligent software. Simple payments. Clear digital experiences.', 1)
        s = rep(s, 'Traditional Money And Digital Assets In One Experience', 'Payments And Conversations In One Experience', 1)
        s = rep(s, 'Over time we want pounds, cards and blockchain networks to sit behind one clear payment flow, so people choose how to pay without learning new systems. Solana is our first blockchain focus.',
                'Over time we want pounds and card payments to sit behind one clear payment flow, so people choose how to pay without learning new systems.', 1)
        s = cut_element(s, r'<section class="section w3-chain" id="blockchain"', "section", "blockchain section")
        s = rep(s, "with approval kept in the payer's own wallet and", "with approval kept on the payer's own device and", 1)
        s = rep(s, '<span>Network: Solana</span>', '', 1)
        s = rep(s, 'Approve in your wallet', 'Approve on your device', 1)
        s = rep(s, 'The amount, payee and network are set out clearly.', 'The amount and payee are set out clearly.', 1)
        s = rep(s, '<strong>Your Wallet Approves</strong><span>Approval happens in your own wallet, never in the chat.</span>', '<strong>You Approve Securely</strong><span>Approval happens on your own device, never in the chat.</span>', 1)
        s = rep(s, '<strong>The Network Processes It</strong><span>The transfer is recorded on the blockchain.</span>', '<strong>The Payment Is Processed</strong><span>The payment is processed securely by Stripe.</span>', 1)
        s = re.sub(r'<li>(?:(?!</li>).)*<strong>Wallet Ownership Verification\.</strong>.*?</li>', '', s, count=1, flags=re.S)
        s = community_nodes(s)
        s = cut_element(s, r'<li class="rx-card dds-glass dds-reveal rx-card-cx">', "li", "crypto exchange card")
        s = rep(s, 'payments, currency exchange or crypto and see', 'payments or currency exchange and see', 1)
        s = rep(s, 'Messaging platforms and wallet providers interested', 'Messaging platforms interested', 1)
        s = rep(s, 'digital identity and cryptocurrency adoption.', 'digital identity and connected business tools.', 1)
        s = re.sub(r'<li class="pt-area"><span>Cryptocurrency And Blockchain Infrastructure</span></li>', '', s, count=1)
        s = eco_cards(s)

    if p == "community/index.html":
        s = community_nodes(s)

    if p == "products/index.html":
        s = cut_element(s, r'<li class="card product-card accent-dpi">', "li", "products dpi card")
        s = rep(s, 'Multi currency and digital asset support, only through registered partners.', 'Digital business and commerce tools, in development.', 1)
        s = rep(s, '<span class="product-access">Disabled until approved</span>', '<span class="product-access">In Development</span>', 1)
        s = eco_cards(s)

    if p == "company/index.html":
        s = rep(s, 'Traditional currency payment connectivity through Stripe, with cryptocurrency payment connectivity to follow.', 'Traditional currency payment connectivity through Stripe.', 1)
        s = re.sub(r'<li><span>Solana-powered commercial payment infrastructure\.</span>.*?</li>', '', s, count=1, flags=re.S)
        s = rep(s, 'International currency and cryptocurrency exchange through appropriately regulated partners.', 'International currency exchange through appropriately regulated partners.', 1)
        s = re.sub(r'[ \t]*<p class="why-p">By positioning Solana as our preferred foundational blockchain network,.*?</p>\n', '', s, count=1, flags=re.S)

    if p == "products/dali-digital/index.html":
        s = s.replace('Multi currency and digital asset support, only through registered partners', 'Digital business and commerce tools, in development')
        s = s.replace('DALI Digital is a future option for multi currency and digital asset support through registered partners. It is disabled until approved.', 'DALI Digital is our plan for digital business and commerce tools. It is in development.')
        s = s.replace('A future option for multi currency and digital asset payments. It stays switched off until the right registrations and approvals are in place.', 'Digital business and commerce tools for the way you work. DALI Digital is in development.')
        s = rep(s, f'{DM} Digital is not available and is disabled until approved. {DM} does not offer crypto asset services.', f'{DM} Digital is in development and is not available yet.', 1)
        s = rep(s, f'Some businesses want to accept more than one currency, and some customers want to pay with digital assets. {DM} Digital is our plan for that, delivered only through registered partners.',
                f'Some businesses want simple digital tools to run their work and take payments in more than one currency. {DM} Digital is our plan for that.', 1)
        s = rep(s, 'Nothing in <span class="dali-mark">DALI</span> Digital is available today and it stays disabled until the necessary registrations and approvals are granted.', 'Nothing in <span class="dali-mark">DALI</span> Digital is available today.', 1)
        s = rep(s, '<strong>Digital Assets</strong>', '<strong>Digital Commerce Tools</strong>', 1)
        s = rep(s, '<p>Through registered partners only, once approved.</p>', '<p>Tools for digital business and online commerce.</p>', 1)
        s = s.replace('Disabled until approved', 'In Development')

    if p == "index.html":
        s = s.replace('class="cd-wallet ', 'class="cd-approve ')
    wr(p, s)

# universe.js default text (served asset)
js = open(os.path.join(ARCH, "assets/universe.js"), encoding="utf8").read()
js = js.replace(' No prices or rates are shown. Crypto payments are not available yet.";', ' No prices or rates are shown.";', 1)
js = re.sub(r'\n\s+(BTC|ETH|SOL): \{ name: "[^"]*", status: "[^"]*" \},', '', js)
js = js.replace('/* Pause the Solana network scene (blockchain section) while it is off screen. */', '/* Pause the network scene while it is off screen. */')
open("assets/universe.js", "w", encoding="utf8").write(js)

CSS = """
/* No-crypto preview: DALI app badges added to the home hero orbit. */
/* The removed coin note gave the hero figure its width on phones; keep the figure full width. */
.w3-hero-visual{width:100%}
.dali-app-badge{position:absolute;left:0;top:0;display:block;width:78px;height:78px;transform:translate(-50%,-50%);font-family:Inter,Arial,sans-serif;color:#fff;--em-a:#22e5ff;--em-b:#8b5cf6}
.dali-app-aura{position:absolute;left:50%;top:50%;width:136px;height:136px;margin:-68px 0 0 -68px;border-radius:50%;background:radial-gradient(closest-side,var(--aura-1),var(--aura-2) 55%,transparent 78%);animation:nc-aura 4.8s ease-in-out infinite}
.dali-app-prism{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;clip-path:polygon(50% 0,93% 25%,93% 75%,50% 100%,7% 75%,7% 25%);background:linear-gradient(150deg,var(--rim-1),var(--rim-2) 45%,var(--rim-3))}
.dali-app-prism::before{content:"";position:absolute;inset:2.5px;clip-path:polygon(50% 0,93% 25%,93% 75%,50% 100%,7% 75%,7% 25%);background:linear-gradient(160deg,rgba(255,255,255,.32) 0%,rgba(255,255,255,.06) 26%,rgba(10,12,30,.84) 52%,rgba(6,8,22,.95) 100%),radial-gradient(120% 90% at 50% 110%,var(--aura-1),transparent 70%),#0a0c1e}
.dali-app-mesh{position:absolute;inset:2.5px;clip-path:polygon(50% 0,93% 25%,93% 75%,50% 100%,7% 75%,7% 25%);background-image:linear-gradient(30deg,rgba(255,255,255,.08) 1px,transparent 1px),linear-gradient(150deg,rgba(255,255,255,.08) 1px,transparent 1px);background-size:11px 11px}
.dali-app-shine{position:absolute;left:16%;top:6%;width:44%;height:26%;border-radius:50%;background:radial-gradient(closest-side,rgba(255,255,255,.8),rgba(255,255,255,0));transform:rotate(-24deg);opacity:.8}
.dali-app-prism::after{content:"";position:absolute;left:-30%;top:0;width:40%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.38),transparent);transform:translateX(0) skewX(-18deg);opacity:0;animation:nc-sheen 7s ease-in-out infinite}
.dali-app-emblem{position:relative;width:40px;height:34px;margin-top:4px;filter:drop-shadow(0 0 5px var(--em-a))}
.dali-app-label{position:relative;display:flex;flex-direction:column;align-items:center;line-height:1.05;font-size:11px;font-weight:800;letter-spacing:.09em;color:#fff;text-shadow:0 0 8px var(--em-a),0 1px 0 rgba(0,0,0,.6)}
.dali-app-label .dali-mark{font-size:8px;letter-spacing:.18em}
.dali-app-badge-pay{--em-a:#22e5ff;--em-b:#8b5cf6;--rim-1:#a5f3fc;--rim-2:#22d3ee;--rim-3:#8b5cf6;--aura-1:rgba(34,229,255,.55);--aura-2:rgba(139,92,246,.32)}
.dali-app-badge-book{--em-a:#f9a8d4;--em-b:#a855f7;--rim-1:#fbcfe8;--rim-2:#ec4899;--rim-3:#8b5cf6;--aura-1:rgba(236,72,153,.55);--aura-2:rgba(168,85,247,.32)}
.dali-app-badge-invoice{--em-a:#fde68a;--em-b:#ec4899;--rim-1:#fef3c7;--rim-2:#f59e0b;--rim-3:#ec4899;--aura-1:rgba(251,191,36,.55);--aura-2:rgba(236,72,153,.30)}
.dali-app-badge-intel{--em-a:#6ee7b7;--em-b:#22d3ee;--rim-1:#a7f3d0;--rim-2:#10b981;--rim-3:#22d3ee;--aura-1:rgba(16,185,129,.55);--aura-2:rgba(34,211,238,.32)}
.dali-app-badge-book .dali-app-aura{animation-delay:-1.2s}.dali-app-badge-invoice .dali-app-aura{animation-delay:-2.4s}.dali-app-badge-intel .dali-app-aura{animation-delay:-3.6s}
.dali-app-badge-book .dali-app-prism::after{animation-delay:-1.7s}.dali-app-badge-invoice .dali-app-prism::after{animation-delay:-3.4s}.dali-app-badge-intel .dali-app-prism::after{animation-delay:-5.1s}
@keyframes nc-aura{0%,100%{transform:scale(.92);opacity:.7}50%{transform:scale(1.08);opacity:1}}
@keyframes nc-sheen{0%,70%{transform:translateX(0) skewX(-18deg);opacity:0}74%{opacity:.9}88%{transform:translateX(340%) skewX(-18deg);opacity:0}100%{transform:translateX(340%) skewX(-18deg);opacity:0}}
@media (max-width:640px){
.dali-app-badge{width:58px;height:58px}
.dali-app-aura{width:100px;height:100px;margin:-50px 0 0 -50px}
.dali-app-emblem{width:27px;height:23px;margin-top:3px}
.dali-app-label{font-size:8.5px;letter-spacing:.06em}
.dali-app-label .dali-mark{font-size:6.5px}
}
@media (prefers-reduced-motion:reduce){.dali-app-aura,.dali-app-prism::after{animation:none}.dali-app-prism::after{opacity:0}}

/* Hero orbit performance on phones (owner, 17 Dec 2026: lag on iPhone Safari while scrolling). Same look, cheaper painting. */
@media (max-width: 900px), (pointer: coarse) {
  .dali-universe { contain: layout paint; }
  .dali-orbit, .dali-level { will-change: transform; -webkit-backface-visibility: hidden; backface-visibility: hidden; }
  /* Glows baked into static radial gradients instead of drop-shadow filters on moving items. */
  .hr-badge svg { filter: none; }
  .hr-badge::before { content: ""; position: absolute; left: 50%; top: 50%; width: 190%; height: 190%; transform: translate(-50%, -50%); border-radius: 50%; background: radial-gradient(closest-side, var(--hr-glow), transparent 72%); opacity: .75; z-index: -1; pointer-events: none; }
  .dali-app-emblem { filter: none; }
  .dali-centre img { filter: none; }
  .dali-centre::before { content: ""; position: absolute; left: 50%; top: 50%; width: 230%; height: 230%; transform: translate(-50%, -50%); border-radius: 50%; background: radial-gradient(closest-side, rgba(47,243,255,.30), rgba(138,61,255,.22) 55%, transparent 78%); z-index: -1; pointer-events: none; }
  /* No moving sheen inside the clipped prisms; the static glass highlight stays. */
  .dali-app-prism::after { animation: none; opacity: 0; }
  /* Coins keep their look but stop the inner 3D wobble, edge spin and shine while they orbit. */
  .dali-coin-body, .dali-coin-edge, .dali-coin-light { animation: none; }
  .dali-coin-body { transform: none; }
}
"""
css_path = "assets/dali-universe.css"
base = open(os.path.join(ARCH, css_path), encoding="utf8").read()
open(css_path, "w", encoding="utf8").write(base.rstrip() + "\n" + CSS)
w3 = open(os.path.join(ARCH, "assets/web3.css"), encoding="utf8").read().replace(".cd-wallet {", ".cd-approve {")
open("assets/web3.css", "w", encoding="utf8").write(w3)
print("no-crypto transform applied")
# Hexagonal prism app symbols on the product cards (preview, 17 Dec 2026).
subprocess.run([sys.executable, os.path.join(ROOT, 'scripts/prism-icons.py')], check=True)
# DALI CHAT on the homepage (preview, 18 Dec 2026).
subprocess.run([sys.executable, os.path.join(ROOT, 'scripts/dali-chat-home.py')], check=True)
