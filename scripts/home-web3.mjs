// Homepage body for www.dali-ai.co.uk (Web3 direction, December 2026).
// Pure template code: no data is fetched and nothing runs in the browser.
// Rules for copy here: describe only what works today as available; label
// demos "Illustrative"; mark everything else In Development or Exploring.

import { APP_LABEL, APP_URL, BUILD_URL, DEMO_LABEL, DEMO_URL } from "./journey.mjs";

const coin = (kind, label, extra = "") => `<span class="dds-coin dds-coin-${kind}${extra}" aria-hidden="true"><span>${label}</span></span>`;
const status = (kind, label) => `<span class="dds-status dds-status-${kind}">${label}</span>`;

// Animated network for the hero. Decorative only (aria-hidden); the caption under it carries the meaning.
function heroNetwork() {
  const c = { x: 300, y: 280 };
  const nodes = [
    { id: "ai", x: 300, y: 64, label: "Intelligent Software", tone: "lav" },
    { id: "msg", x: 516, y: 170, label: "Messaging", tone: "tur" },
    { id: "pay", x: 516, y: 398, label: "Card Payments", tone: "mint" },
    { id: "chain", x: 300, y: 500, label: "Blockchain", tone: "vio" },
    { id: "wallet", x: 84, y: 398, label: "Digital Wallets", tone: "blue" },
    { id: "id", x: 84, y: 170, label: "Verification", tone: "lav" }
  ];
  const path = (n) => {
    const mx = (c.x + n.x) / 2 + (n.y - c.y) * 0.18;
    const my = (c.y + n.y) / 2 - (n.x - c.x) * 0.18;
    return `M${c.x} ${c.y} Q${mx.toFixed(1)} ${my.toFixed(1)} ${n.x} ${n.y}`;
  };
  const ring = nodes.map((n, i) => {
    const m = nodes[(i + 1) % nodes.length];
    return `M${n.x} ${n.y} L${m.x} ${m.y}`;
  }).join(" ");
  const links = nodes.map((n, i) => `
      <path id="hn-p-${n.id}" class="hn-link hn-${n.tone}" d="${path(n)}"/>
      <path class="hn-flow hn-${n.tone} hn-d${i}" d="${path(n)}"/>
      <circle class="hn-pulse hn-${n.tone}" r="4"><animateMotion dur="${(3.2 + i * 0.45).toFixed(2)}s" begin="${(i * 0.6).toFixed(1)}s" repeatCount="indefinite" keyPoints="0;1" keyTimes="0;1" calcMode="linear"><mpath href="#hn-p-${n.id}"/></animateMotion></circle>`).join("");
  const dots = nodes.map((n, i) => `
      <g class="hn-node hn-${n.tone}">
        <circle class="hn-halo hn-d${i}" cx="${n.x}" cy="${n.y}" r="22"/>
        <circle class="hn-dot" cx="${n.x}" cy="${n.y}" r="9"/>
        <text class="hn-label" x="${n.x}" y="${n.y + (n.y > c.y ? 38 : -24)}" text-anchor="middle">${n.label}</text>
      </g>`).join("");
  // Background mesh of small nodes for depth.
  const mesh = [[150, 90], [460, 60], [560, 280], [440, 520], [140, 520], [40, 280], [220, 180], [390, 190], [400, 380], [200, 380]];
  const meshDots = mesh.map(([x, y], i) => `<circle class="hn-mesh hn-m${i % 4}" cx="${x}" cy="${y}" r="2.2"/>`).join("");
  const meshLines = mesh.map(([x, y], i) => { const [a, b] = mesh[(i + 3) % mesh.length]; return `M${x} ${y} L${a} ${b}`; }).join(" ");
  return `<svg class="hn" viewBox="0 0 600 560" role="presentation" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="hn-core" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#2ee6d6" stop-opacity=".55"/><stop offset=".55" stop-color="#9b5cff" stop-opacity=".22"/><stop offset="1" stop-color="#9b5cff" stop-opacity="0"/></radialGradient>
        <linearGradient id="hn-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b18cff"/><stop offset=".6" stop-color="#3ee8e0"/><stop offset="1" stop-color="#54f5b5"/></linearGradient>
      </defs>
      <path class="hn-meshline" d="${meshLines}"/>
      ${meshDots}
      <ellipse class="hn-orbit" cx="300" cy="280" rx="236" ry="226"/>
      <ellipse class="hn-orbit hn-orbit-2" cx="300" cy="280" rx="150" ry="144"/>
      <path class="hn-ring" d="${ring}"/>
      ${links}
      ${dots}
      <circle cx="300" cy="280" r="120" fill="url(#hn-core)"/>
    </svg>`;
}

function heroVisual() {
  return `<div class="hv hv-money" aria-hidden="true">
        ${heroNetwork()}
        <div class="hv-paycard dds-glass dds-glass-edge">
          <p class="hv-pay-top"><img class="hv-pay-mark dds-mark" src="/assets/dali-mark.svg" alt="" aria-hidden="true"><span>DALI PAY</span>${status("illustrative", "Illustrative")}</p>
          <p class="hv-pay-kicker">Payment Request</p>
          <p class="hv-pay-amount num">&pound;180.00</p>
          <p class="hv-pay-method">Card Payment Through Stripe</p>
          <ol class="hv-pay-steps">
            <li><span>01</span><span>Share A Payment Link</span></li>
            <li><span>02</span><span>Customer Pays By Card</span></li>
            <li class="is-done"><span>03</span><span>Marked Paid When Stripe Confirms</span></li>
          </ol>
        </div>
        <div class="hv-orbit hv-orbit-lg">
          <span class="hv-slot hv-s0">${coin("sol", "SOL", " hv-coin hv-coin-xl")}</span>
          <span class="hv-slot hv-s1">${coin("eth", "&#926;", " hv-coin hv-coin-lg")}</span>
          <span class="hv-slot hv-s2">${coin("gbp", "&pound;", " hv-coin hv-coin-xl")}</span>
          <span class="hv-slot hv-s3">${coin("btc", "&#8383;", " hv-coin hv-coin-lg")}</span>
          <span class="hv-slot hv-s4">${coin("eur", "&euro;", " hv-coin hv-coin-lg")}</span>
          <span class="hv-slot hv-s5">${coin("usd", "$", " hv-coin hv-coin-lg")}</span>
        </div>
      </div>`;
}

function chatDemo() {
  const steps = [
    ["Request Started In The Chat", "Sam asks for £25.00 for concert tickets."],
    ["DALI PAY Prepares It", "The amount, payee and network are set out clearly."],
    ["You Check The Details", "Name, amount and fees are shown before anything moves."],
    ["Your Wallet Approves", "Approval happens in your own wallet, never in the chat."],
    ["The Network Processes It", "The transfer is recorded on the blockchain."],
    ["Both Sides See Confirmation", "Each person gets the same receipt."]
  ];
  return `<div class="cd">
        <div class="cd-phone dds-glass" aria-hidden="true">
          <p class="cd-top"><span class="cd-avatar">S</span><span><strong>Sam</strong><span>Group chat</span></span>${status("illustrative", "Illustrative")}</p>
          <p class="cd-bubble cd-in cd-b0">Can you send your share for the tickets?</p>
          <div class="cd-card cd-b1">
            <p class="cd-card-top"><img class="cd-mark dds-mark" src="/assets/dali-mark.svg" alt="" aria-hidden="true"> DALI PAY request</p>
            <p class="cd-amount num">£25.00</p>
            <p class="cd-meta"><span>To Sam</span><span>Network: Solana</span></p>
          </div>
          <div class="cd-verify cd-b2"><span>Payee checked</span><span>Amount checked</span></div>
          <p class="cd-wallet cd-b3"><span class="cd-key"></span>Approve in your wallet</p>
          <div class="cd-chain cd-b4"><span></span><span></span><span></span><span></span></div>
          <p class="cd-bubble cd-out cd-done cd-b5">Paid. Receipt shared with you both.</p>
        </div>
        <div class="cd-side"><p class="cd-label">${status("illustrative", "Illustrative Flow")}<span>How an in chat payment is designed to work</span></p><ol class="cd-steps">${steps.map(([t, b], i) => `<li class="cd-step cd-b${i}"><span class="cd-num">${String(i + 1).padStart(2, "0")}</span><span><strong>${t}</strong><span>${b}</span></span></li>`).join("")}</ol></div>
      </div>`;
}

function chainVisual() {
  const blocks = [0, 1, 2, 3, 4];
  return `<svg class="cv" viewBox="0 0 560 150" role="presentation" aria-hidden="true" focusable="false">
      <defs><linearGradient id="cv-g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9b5cff"/><stop offset=".55" stop-color="#2ee6d6"/><stop offset="1" stop-color="#43f5ae"/></linearGradient></defs>
      <path id="cv-path" class="cv-track" d="M20 75 H540"/>
      ${blocks.map((i) => `<g class="cv-block cv-b${i}"><rect x="${30 + i * 104}" y="40" width="80" height="70" rx="14"/><path d="M${48 + i * 104} 66 h44 M${48 + i * 104} 78 h30 M${48 + i * 104} 90 h38"/></g>`).join("")}
      <circle class="cv-pulse" r="6"><animateMotion dur="5s" repeatCount="indefinite"><mpath href="#cv-path"/></animateMotion></circle>
    </svg>`;
}

export function homeBody({ site, products, bySlug, productUrl, esc, icons, icon, button, statusChip, ecosystemMap }) {
  const pay = bySlug["dali-pay"];
  const bp = bySlug["book-and-pay"];
  const intel = bySlug["dali-intel"];
  return `
    <section class="w3-hero" aria-labelledby="hero-h">
      <div class="w3-hero-bg" aria-hidden="true"><span class="w3-aurora w3-a1"></span><span class="w3-aurora w3-a2"></span><span class="w3-grid"></span></div>
      <div class="wrap w3-hero-grid">
        <div class="w3-hero-copy">
          <p class="dds-eyebrow">Crypto. Money. DALI PAY.</p>
          <h1 id="hero-h">Get Paid With <span class="dds-gradient-text">DALI PAY.</span></h1>
          <p class="w3-sub">Payments Software For The Crypto And Solana Era.</p>
          <p class="w3-hero-limit">Crypto payments are not available yet.</p>
        </div>
        <p class="w3-lead w3-hero-lead">Share a payment link in WhatsApp and take invoice card payments through Stripe, for the approved business. Booking deposits are in Early Access and still run in test mode.</p>
        <figure class="w3-hero-visual">
          <div class="hv-stage">${heroVisual()}</div>
          <figcaption class="w3-caption">Illustrative payment card and coin marks. Coin symbols are original DALI illustrations.</figcaption>
        </figure>
        <div class="w3-hero-more">
          <div class="actions">
            ${button({ label: DEMO_LABEL, href: DEMO_URL }, " dds-btn dds-btn-primary")}
            ${button({ label: APP_LABEL, href: APP_URL, kind: "secondary" }, " dds-btn dds-btn-glass")}
            ${button({ label: "Explore DALI PAY", href: productUrl(pay), kind: "ghost" })}
          </div>
          <p class="fine w3-hero-demo-note">The free demo is the DALI PAY app with a simulated £5,000,000 Demo Account. No sign up, card or payment needed.</p>
          <ul class="w3-hero-status" aria-label="Where things stand today">
            <li>${status("now", "Available Now")}<span>Invoice card payments through Stripe and WhatsApp share links</span></li>
            <li>${status("dev", "Early Access")}<span>Booking deposits, in test mode</span></li>
          </ul>
        </div>
      </div>
    </section>

    <section class="section w3-story" id="from-a-conversation" aria-labelledby="story-h">
      <div class="wrap">
        <div class="w3-head dds-reveal">
          <p class="dds-eyebrow">What We Are Building</p>
          <h2 id="story-h">Send And Request Crypto <span class="dds-gradient-text">From A Conversation</span></h2>
          <p class="w3-lead">DALI PAY is building send and request for crypto from conversations, starting with Solana. It is being built for WhatsApp, Telegram and Microsoft Teams. Crypto payments are not available yet, so you can try how it is designed to work as a simulated demo.</p>
        </div>
        <ol class="w3-cards w3-cards-4">
          <li class="w3-card dds-glass dds-reveal"><span class="w3-ico w3-ico-tur">${icons.chat}</span><h3>1. Conversation</h3><p>Start a send or a request from the chat you are already in.</p>${status("illustrative", "Simulated In The Demo")}</li>
          <li class="w3-card dds-glass dds-reveal"><span class="w3-ico w3-ico-lav">${icons.check}</span><h3>2. Review</h3><p>Check the recipient and the exact amount before anything happens.</p>${status("illustrative", "Simulated In The Demo")}</li>
          <li class="w3-card dds-glass dds-reveal"><span class="w3-ico w3-ico-vio">${icons.shield || icons.check}</span><h3>3. Approve Securely</h3><p>Approve on your own device with a passkey. DALI PAY never asks for a password in chat.</p>${status("illustrative", "Simulated In The Demo")}</li>
          <li class="w3-card dds-glass dds-reveal"><span class="w3-ico w3-ico-mint">${icons.check}</span><h3>4. Outcome</h3><p>See the result and a receipt in the conversation.</p>${status("illustrative", "Simulated In The Demo")}</li>
        </ol>
        <ul class="w3-cards w3-cards-3 w3-story-status">
          <li class="w3-card dds-glass dds-reveal">${status("now", "Works Today")}<p>Invoice card payments through Stripe for the approved business, and WhatsApp share links for payment requests.</p></li>
          <li class="w3-card dds-glass dds-reveal">${status("illustrative", "Simulated In The Demo")}<p>The £5,000,000 Demo Account, the conversations, Solana sends and requests, secure approval and receipts.</p></li>
          <li class="w3-card dds-glass dds-reveal">${status("dev", "Being Built")}<p>Send and request crypto from conversations, starting with Solana. Ethereum and Bitcoin are being explored.</p></li>
        </ul>
        <div class="actions">
          ${button({ label: DEMO_LABEL, href: DEMO_URL }, " dds-btn dds-btn-primary")}
        </div>
        <p class="fine">WhatsApp, Telegram and Microsoft Teams are trademarks of their owners. DALI is independent of WhatsApp, Meta, Telegram and Microsoft and has no partnership with them. Solana, Ethereum and Bitcoin names identify those technologies only.</p>
      </div>
    </section>

    <section class="section w3-brand" id="brand" aria-labelledby="brand-h">
      <div class="wrap">
        <div class="w3-head dds-reveal">
          <p class="dds-eyebrow">DALI AI SYSTEMS</p>
          <h2 id="brand-h">Building the infrastructure for a <span class="dds-gradient-text">connected financial future.</span></h2>
          <p class="w3-sub">Intelligent software. Blockchain assisted payments. Seamless digital experiences.</p>
          <p class="w3-lead">We build payment and business software for people who run their lives and work from their phones. DALI PAY is our flagship, and our next chapter brings money and conversations closer together.</p>
        </div>
      </div>
    </section>

    <section class="section w3-mission" id="mission" aria-labelledby="mission-h">
      <div class="wrap">
        <div class="w3-head dds-reveal">
          <p class="dds-eyebrow">Mission And Vision</p>
          <h2 id="mission-h">The Future Of Money Moves Through Conversations</h2>
        </div>
        <div class="w3-two">
          <article class="w3-panel dds-glass dds-glass-edge dds-reveal">
            <p class="w3-kicker">Our Mission</p>
            <h3>Make Paying Someone As Natural As Messaging Them</h3>
            <p>Most of life is arranged in a chat, yet paying for it still means leaving the conversation. We are building the software that closes that gap carefully, with verification at each step.</p>
          </article>
          <article class="w3-panel dds-glass dds-glass-edge dds-reveal">
            <p class="w3-kicker">Our Vision</p>
            <h3>Traditional Money And Digital Assets In One Experience</h3>
            <p>Over time we want pounds, cards and blockchain networks to sit behind one clear payment flow, so people choose how to pay without learning new systems. Solana is our first blockchain focus.</p>
          </article>
        </div>
      </div>
    </section>

    <section class="section w3-flagship" id="dali-pay" aria-labelledby="pay-h">
      <div class="wrap w3-split">
        <div class="dds-reveal">
          <p class="dds-eyebrow">Flagship Product</p>
          <h2 id="pay-h">DALI PAY</h2>
          <p class="w3-tag">Message. Authorise. Paid.</p>
          <p class="w3-body">Create a payment request, share the link in WhatsApp and follow it to confirmed receipt with LiveTrack. Business invoicing is in Early Access, and DALI PAY installs from the web on phones and computers.</p>
          <ul class="w3-checks">
            <li>${icons.check}<span><strong>Card Payments Through Stripe.</strong> A payment is only marked paid when Stripe confirms it.</span></li>
            <li>${icons.check}<span><strong>Shareable Requests.</strong> Share a payment link in WhatsApp or email. DALI PAY is being built for Telegram and Microsoft Teams too.</span></li>
            <li>${icons.check}<span><strong>Install From The Web.</strong> Add it to your home screen without an app store.</span></li>
          </ul>
          <div class="actions">
            ${button({ label: "Explore DALI PAY", href: productUrl(pay) }, " dds-btn dds-btn-primary")}
            ${button({ label: "Install DALI PAY", href: `${productUrl(pay)}#install`, kind: "secondary" }, " dds-btn dds-btn-glass")}
            ${button({ label: DEMO_LABEL, href: DEMO_URL, kind: "ghost" })}
          </div>
          <p class="fine">DALI PAY is not a bank and does not hold customer funds. Card payments are processed by Stripe.</p>
        </div>
        <div class="w3-pay-visual dds-reveal" aria-hidden="true">
          <div class="pv-card dds-glass">
            <p class="pv-top"><img class="pv-mark dds-mark" src="/assets/dali-mark.svg" alt="" aria-hidden="true"><span>DALI PAY</span>${status("illustrative", "Illustrative")}</p>
            <p class="pv-label">Payment request</p>
            <p class="pv-amount num">£180.00</p>
            <p class="pv-for">Website design deposit</p>
            <ol class="pv-track">
              <li class="pv-done">Request created</li>
              <li class="pv-done">Link shared in chat</li>
              <li class="pv-now">Card payment confirmed by Stripe</li>
              <li>Receipt sent</li>
            </ol>
          </div>
          <div class="pv-float pv-f1">${coin("gbp", "&pound;")}</div>
          <div class="pv-float pv-f2 dds-glass"><span class="pv-tick">${icons.check}</span>Paid</div>
        </div>
      </div>
    </section>

    <section class="section w3-chain" id="blockchain" aria-labelledby="chain-h">
      <div class="wrap">
        <div class="w3-head w3-head-center dds-reveal">
          <p class="dds-eyebrow">Blockchain Direction</p>
          <h2 id="chain-h">Designed With <span class="dds-gradient-text">Solana</span> At The Core</h2>
          <p class="w3-lead">Our first blockchain work focuses on Solana for its speed and low network costs. The architecture is designed to welcome further networks and traditional currencies as the platform grows.</p>
          <p>${status("dev", "In Development")}</p>
        </div>
        <div class="w3-chain-visual dds-glass dds-reveal">
          <div class="w3-coins" aria-hidden="true">
            ${coin("eth", "&#926;", " w3-coin-sm")}
            ${coin("sol", "SOL", " w3-coin-xl")}
            ${coin("btc", "&#8383;", " w3-coin-sm")}
          </div>
          ${chainVisual()}
        </div>
        <ul class="w3-cards w3-cards-3">
          <li class="w3-card dds-glass dds-reveal"><span class="w3-ico w3-ico-vio">${icons.bolt}</span><h3>Solana First</h3><p>Fast confirmation and small network fees suit day to day payments between people and businesses.</p>${status("dev", "In Development")}</li>
          <li class="w3-card dds-glass dds-reveal"><span class="w3-ico w3-ico-tur">${icons.code}</span><h3>Network Flexible</h3><p>Payments are modelled independently of any one chain, so additional networks can be added without rebuilding.</p>${status("explore", "Exploring")}</li>
          <li class="w3-card dds-glass dds-reveal"><span class="w3-ico w3-ico-mint">${icons.coin}</span><h3>Pounds And Digital Assets Together</h3><p>The long term goal is one transaction experience across card, bank and blockchain payments.</p>${status("explore", "Exploring")}</li>
        </ul>
        <p class="fine w3-note">There are no blockchain, wallet or cryptoasset payments in any DALI product today. DALI does not buy, sell, exchange, hold or give advice on cryptoassets, and nothing on this site is an invitation to do so.</p>
      </div>
    </section>

    <section class="section w3-msg" id="messaging" aria-labelledby="msg-h">
      <div class="wrap w3-split w3-split-rev">
        <div class="dds-reveal">
          <p class="dds-eyebrow">Messaging Infrastructure</p>
          <h2 id="msg-h">From Message To Transaction</h2>
          <p class="w3-body">We are designing payments that start inside the conversations people already have, with approval kept in the payer's own wallet and a clear confirmation for both sides.</p>
          <ul class="w3-platforms">
            <li><strong>WhatsApp</strong>${status("now", "Share Links Now")}</li>
            <li><strong>Telegram</strong>${status("dev", "Available After Approval")}</li>
            <li><strong>Microsoft Teams</strong>${status("dev", "Available After Approval")}</li>
            <li><strong>In Chat Payments</strong>${status("dev", "In Development")}</li>
          </ul>
          <p class="fine">Today you can share DALI PAY links in WhatsApp. Telegram and Microsoft Teams are Available After Approval. Paying inside a messaging platform is in development and depends on each platform's own approval. Platform names identify channels only and do not imply a partnership.</p>
        </div>
        <div class="dds-reveal">${chatDemo()}</div>
      </div>
    </section>

    <section class="section w3-security" id="trust" aria-labelledby="trust-h">
      <span id="security" class="anchor" aria-hidden="true"></span>
      <div class="wrap">
        <div class="w3-head w3-head-center dds-reveal">
          <p class="dds-eyebrow">Security And Verification</p>
          <h2 id="trust-h">Layered Checks, Clearly Labelled</h2>
          <p class="w3-lead">No payment system is immune to fraud, so we explain what is in place, label what is still being built and never claim certifications we do not hold.</p>
        </div>
        <div class="w3-two">
          <div class="w3-panel dds-glass dds-reveal">
            <p class="w3-kicker">${status("now", "Available Now")}</p>
            <h3>In Place Today</h3>
            <ul class="w3-sec">
              <li>${icons.shield}<span><strong>Paid Means Paid.</strong> A request is only marked paid when Stripe confirms the payment.</span></li>
              <li>${icons.lock}<span><strong>Verified Provider Events.</strong> LiveTrack moves on only when a verified payment provider event arrives.</span></li>
              <li>${icons.bolt}<span><strong>Not A Bank.</strong> DALI PAY does not hold customer funds. Card payments are processed by Stripe.</span></li>
              <li>${icons.check}<span><strong>Registered With The ICO.</strong> Information Commissioner's Office registration number ${esc(site.ico)}.</span></li>
            </ul>
          </div>
          <div class="w3-panel dds-glass dds-reveal">
            <p class="w3-kicker">${status("dev", "In Development")}</p>
            <h3>Built Into What Comes Next</h3>
            <ul class="w3-sec">
              <li>${icons.coin}<span><strong>Wallet Ownership Verification.</strong> Proof that a wallet belongs to the person using it before it can receive.</span></li>
              <li>${icons.chat}<span><strong>Anti Impersonation Safeguards.</strong> Checks that a request in a chat really comes from who it says.</span></li>
              <li>${icons.invoice}<span><strong>Transparent Confirmation.</strong> Payee, amount and fees shown in full before you approve.</span></li>
              <li>${icons.radar}<span><strong>Privacy Conscious Design.</strong> Collect the least data needed and keep approval in the payer's hands.</span></li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section class="section" id="ecosystem" aria-labelledby="eco-h">
      <div class="wrap">
        <div class="w3-head dds-reveal">
          <p class="dds-eyebrow">Product Ecosystem</p>
          <h2 id="eco-h">One Company, Connected Products</h2>
          <p class="w3-lead">Each product shares the same account, payment checks and records. Each one is marked Available Now, In Development or Exploring, so you can see exactly where it stands.</p>
        </div>
        <div class="dds-reveal">${ecosystemMap()}</div>
        <p class="strip-more"><a class="text-link" href="/products/">See all products ${icons.arrow}</a></p>
      </div>
    </section>

    <section class="section w3-road" id="roadmap" aria-labelledby="road-h">
      <span id="whats-next" class="anchor" aria-hidden="true"></span>
      <div class="wrap">
        <div class="w3-head w3-head-center dds-reveal">
          <p class="dds-eyebrow">Direction</p>
          <h2 id="road-h">Where We Are Heading</h2>
          <p class="w3-lead">We build in order and only switch features on when the right provider and regulatory approvals are in place.</p>
        </div>
        <ol class="w3-horizons">
          <li class="w3-hz dds-glass dds-reveal"><span class="w3-hz-num">01</span><p class="w3-hz-top"><strong>Now</strong>${status("now", "Available Now")}</p><h3>Payments And Business Tools</h3><p>Card payments, payment requests, invoicing and bookings for UK people and businesses.</p></li>
          <li class="w3-hz dds-glass dds-reveal"><span class="w3-hz-num">02</span><p class="w3-hz-top"><strong>Next</strong>${status("dev", "In Development")}</p><h3>Conversations And Wallets</h3><p>Payments that begin in messaging apps, wallet verification and Solana based transfers.</p></li>
          <li class="w3-hz dds-glass dds-reveal"><span class="w3-hz-num">03</span><p class="w3-hz-top"><strong>Later</strong>${status("explore", "Exploring")}</p><h3>Connected Money</h3><p>More networks and currencies behind one experience, delivered through regulated partners where required.</p></li>
        </ol>
      </div>
    </section>

    <section class="section w3-opps" id="opportunities" aria-labelledby="opp-h">
      <span id="how-it-works" class="anchor" aria-hidden="true"></span>
      <div class="wrap">
        <div class="w3-head dds-reveal">
          <p class="dds-eyebrow">Business And Developer Opportunities</p>
          <h2 id="opp-h">Build With DALI</h2>
        </div>
        <ul class="w3-cards w3-cards-4">
          <li class="w3-card dds-glass dds-reveal"><span class="w3-ico w3-ico-mint">${icons.calendar}</span><h3>For Businesses</h3><p>Take bookings with deposits and send invoices from one link with ${esc(bp.name)}.</p>${statusChip(bp.status)}<a class="text-link" href="${productUrl(bp)}">Explore ${esc(bp.name)} ${icons.arrow}</a><a class="text-link" href="https://pay.dali-ai.co.uk/b/oxfordautodetail0yzb7" rel="noopener">Try A Sample Booking Page ${icons.external}</a></li>
          <li class="w3-card dds-glass dds-reveal"><span class="w3-ico w3-ico-vio">${icons.code}</span><h3>For Developers</h3><p>Payment and invoicing integrations through the DALI PAY developer API.</p>${status("dev", "Available After Approval")}<a class="text-link" href="${productUrl(pay)}#developers">Developer Details ${icons.arrow}</a></li>
          <li class="w3-card dds-glass dds-reveal"><span class="w3-ico w3-ico-tur">${icons.chat}</span><h3>For Platform Partners</h3><p>Messaging platforms and wallet providers interested in conversational payments can talk to us early.</p>${status("explore", "Exploring")}<a class="text-link" href="mailto:${site.email}?subject=Partnering%20with%20DALI">Talk To Us ${icons.arrow}</a></li>
          <li class="w3-card dds-glass dds-reveal"><span class="w3-ico w3-ico-blue">${icons.radar}</span><h3>Market Intelligence</h3><p>Choose competitor web pages to watch and get a clear report of what changed with ${esc(intel.name)}.</p>${statusChip(intel.status)}<a class="text-link" href="${productUrl(intel)}">Explore ${esc(intel.name)} ${icons.arrow}</a></li>
        </ul>
      </div>
    </section>

    <section class="section w3-build" id="build-with-us" aria-labelledby="bwu-h">
      <div class="wrap">
        <div class="w3-cta dds-glass dds-glass-edge dds-reveal">
          <div class="w3-cta-glow" aria-hidden="true"></div>
          <div>
            <p class="dds-eyebrow">Build With Us</p>
            <h2 id="bwu-h">Come Try What We&rsquo;re Building</h2>
            <p>If you can see DALI PAY working for your customers, your community or your business, we&rsquo;d love to hear from you. We&rsquo;re looking for people who can help us take the next step, whether that&rsquo;s through feedback, a pilot, a partnership or funding. Come see where we&rsquo;re going and tell us what we could build together.</p>
          </div>
          <div class="actions">
            ${button({ label: "Build With Us", href: BUILD_URL }, " dds-btn dds-btn-primary")}
            ${button({ label: DEMO_LABEL, href: DEMO_URL, kind: "secondary" }, " dds-btn dds-btn-glass")}
            <a class="btn btn-ghost" href="mailto:${site.email}?subject=Build%20With%20Us">Email Us</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section" id="get-started" aria-labelledby="start-h">
      <span id="plans" class="anchor" aria-hidden="true"></span>
      <div class="wrap">
        <div class="w3-cta dds-glass dds-glass-edge dds-reveal">
          <div class="w3-cta-glow" aria-hidden="true"></div>
          <div>
            <p class="dds-eyebrow">Get Started</p>
            <h2 id="start-h">Start With DALI PAY Today</h2>
            <p>Try the free demo, create a free DALI PAY account, join ${esc(bp.name)} Early Access or <a href="https://app.dali-ai.co.uk/" rel="noopener">try ${esc(intel.name)}</a>. Questions or partnership ideas? Email <a href="mailto:${site.email}">${site.email}</a>. We use your email address only to reply.</p>
          </div>
          <div class="actions">
            ${button({ label: DEMO_LABEL, href: DEMO_URL }, " dds-btn dds-btn-primary")}
            ${button({ label: APP_LABEL, href: APP_URL, kind: "secondary" }, " dds-btn dds-btn-glass")}
            ${button({ label: "Join Early Access", href: "https://pay.dali-ai.co.uk/register", kind: "ghost" })}
          </div>
        </div>
      </div>
    </section>`;
}
