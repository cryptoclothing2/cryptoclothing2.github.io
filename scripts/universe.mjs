/** Static HTML for the DALI financial universe (3D D + six self-levelling coins). */

const FACE = {
  BTC: { a: "#ffe27a", b: "#c27a00", rim: "#8a5200", glow: "rgba(255,176,32,.55)", ink: "#fff6d8" },
  ETH: { a: "#eef1ff", b: "#6f78c9", rim: "#3d3f9e", glow: "rgba(122,108,255,.55)", ink: "#ffffff" },
  SOL: { a: "#2a1b5c", b: "#0b0a22", rim: "#7c3dff", glow: "rgba(47,243,255,.5)", ink: "#ffffff" },
  GBP: { a: "#f4f7ff", b: "#8d9bc4", rim: "#2f6bff", glow: "rgba(63,107,255,.55)", ink: "#0b1a52" },
  EUR: { a: "#e9eefc", b: "#3557c9", rim: "#d6a93a", glow: "rgba(90,130,255,.5)", ink: "#fff5d6" },
  USD: { a: "#b9f3d6", b: "#0f7a4d", rim: "#c9b45a", glow: "rgba(16,201,143,.5)", ink: "#f2fff8" },
};

const ORBITS = [
  { code: "GBP", radius: 0.30, seconds: 26, phase: 0, size: 64 },
  { code: "BTC", radius: 0.30, seconds: 26, phase: 120, size: 70 },
  { code: "ETH", radius: 0.30, seconds: 26, phase: 240, size: 64 },
  { code: "SOL", radius: 0.41, seconds: 38, phase: 60, size: 70 },
  { code: "EUR", radius: 0.41, seconds: 38, phase: 180, size: 60 },
  { code: "USD", radius: 0.41, seconds: 38, phase: 300, size: 60 },
];

/** Names only: no prices, no invitation to pay with crypto. */
export const COIN_INFO = {
  BTC: { name: "Bitcoin", status: "An illustrative symbol. Crypto payments are not available yet." },
  ETH: { name: "Ethereum", status: "An illustrative symbol. Crypto payments are not available yet." },
  SOL: { name: "Solana", status: "An illustrative symbol. Crypto payments are not available yet." },
  GBP: { name: "British Pound", status: "An illustrative symbol. No prices or rates are shown." },
  EUR: { name: "Euro", status: "An illustrative symbol. No prices or rates are shown." },
  USD: { name: "US Dollar", status: "An illustrative symbol. No prices or rates are shown." },
};

function mark(code, ink) {
  if (code === "ETH") {
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,14 28,52 50,63 72,52" fill="#5d63c9"/><polygon points="50,14 50,63 72,52" fill="#8f7bff"/><polygon points="50,68 28,56 50,88 72,56" fill="#4a4fb0"/><polygon points="50,68 50,88 72,56" fill="#a48bff"/></svg>`;
  }
  if (code === "SOL") {
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="solg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#9945ff"/><stop offset=".5" stop-color="#5a8bff"/><stop offset="1" stop-color="#14f1a5"/></linearGradient></defs><polygon points="32,28 80,28 68,40 20,40" fill="url(#solg)"/><polygon points="20,44 68,44 80,56 32,56" fill="url(#solg)"/><polygon points="32,60 80,60 68,72 20,72" fill="url(#solg)"/></svg>`;
  }
  if (code === "BTC") {
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="${ink}" stroke="#9a5a00" stroke-width="1.5"><rect x="40" y="16" width="6" height="12" rx="2"/><rect x="52" y="16" width="6" height="12" rx="2"/><rect x="40" y="72" width="6" height="12" rx="2"/><rect x="52" y="72" width="6" height="12" rx="2"/></g><text x="50" y="72" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="900" font-size="58" fill="${ink}" stroke="#9a5a00" stroke-width="1.5">B</text></svg>`;
  }
  const glyph = code === "GBP" ? "£" : code === "EUR" ? "€" : "$";
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><text x="50" y="70" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="800" font-size="58" fill="${ink}" stroke="rgba(0,0,0,.25)" stroke-width="1">${glyph}</text></svg>`;
}

function coin(code, size) {
  const f = FACE[code];
  const kind = code.toLowerCase();
  const rim = Math.max(3, Math.round(size / 14));
  return `<span class="dali-coin dds-coin dds-coin-${kind}" style="width:${size}px;height:${size}px;--glow:${f.glow}" data-coin="${kind}">
      <span class="dali-coin-shadow"></span>
      <span class="dali-coin-body" style="background:radial-gradient(circle at 32% 28%, ${f.a}, ${f.b} 70%);box-shadow:inset 0 0 0 ${rim}px ${f.rim}, inset 0 -6px 12px rgba(0,0,0,.35)"><span class="dali-coin-edge"></span></span>
      <span class="dali-coin-symbol" data-testid="coin-symbol-${code}">${mark(code, f.ink)}
        <i data-mark="top" class="dali-mark" style="left:50%;top:8%"></i>
        <i data-mark="bottom" class="dali-mark" style="left:50%;top:92%"></i>
        <i data-mark="left" class="dali-mark" style="left:8%;top:50%"></i>
        <i data-mark="right" class="dali-mark" style="left:92%;top:50%"></i>
      </span>
      <span class="dali-coin-light"></span>
    </span>`;
}

const DEFAULT_INFO = "Coin symbols are original DALI illustrations. No prices or rates are shown. Crypto payments are not available yet.";

export function universeHtml({ height = 460 } = {}) {
  const orbits = ORBITS.map((orbit) => {
    const info = COIN_INFO[orbit.code];
    const delay = -((orbit.phase / 360) * orbit.seconds);
    const style = `--r:${orbit.radius};--dur:${orbit.seconds}s;--phase:${orbit.phase}deg;--delay:${delay}s`;
    return `<div class="dali-orbit" style="${style}" data-coin-orbit="${orbit.code.toLowerCase()}">
        <div class="dali-arm"><div class="dali-level">
          <button type="button" class="dali-coin-button" data-coin-code="${orbit.code}" aria-label="${info.name}: ${info.status}">
            ${coin(orbit.code, orbit.size)}
          </button>
        </div></div>
      </div>`;
  }).join("");
  return `<div class="dali-universe-wrap" data-testid="dali-universe">
      <div class="dali-universe" style="height:${height}px;--u:900px" data-universe-stage>
        <div class="dali-universe-glow" aria-hidden="true"></div>
        <div class="dali-stage">
          <div class="dali-plane" aria-hidden="true">
            <span class="dali-trail" style="--r:0.30"></span>
            <span class="dali-trail is-outer" style="--r:0.41"></span>
          </div>
          <div class="dali-centre"><img src="/assets/dali-symbol.svg?v=2026-12-06" width="180" height="120" alt="" aria-hidden="true"></div>
          <div class="dali-plane">${orbits}</div>
        </div>
      </div>
      <div class="dali-coin-info" aria-live="polite" data-testid="coin-info">${DEFAULT_INFO}</div>
    </div>`;
}

export { DEFAULT_INFO };
