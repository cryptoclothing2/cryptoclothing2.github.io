// Inline SVG icons (24px grid, stroke based). Decorative: always aria-hidden.
const p = (d) => `<svg class="ico" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${d}</svg>`;
const s = 'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
export const icons = {
  calendar: p(`<rect x="3.5" y="5" width="17" height="15" rx="3" ${s}/><path d="M3.5 10h17M8 3v4M16 3v4" ${s}/><path d="M8.5 14.5l2 2 4-4" ${s}/>`),
  bolt: p(`<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z" ${s}/>`),
  radar: p(`<circle cx="12" cy="12" r="8.5" ${s}/><circle cx="12" cy="12" r="4.5" ${s}/><path d="M12 12l6-6" ${s}/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>`),
  chat: p(`<path d="M4 5.5h16v10H9l-5 4z" ${s}/><path d="M8 9.5h8M8 12.5h5" ${s}/>`),
  invoice: p(`<path d="M6 2.5h9l4 4v15H6z" ${s}/><path d="M15 2.5v4h4M9 11h7M9 14.5h7M9 18h4" ${s}/>`),
  shield: p(`<path d="M12 2.8 4.5 5.8v5.6c0 4.6 3.1 8.3 7.5 9.8 4.4-1.5 7.5-5.2 7.5-9.8V5.8z" ${s}/><path d="M8.5 12l2.4 2.4 4.6-4.8" ${s}/>`),
  lock: p(`<rect x="5" y="10.5" width="14" height="10" rx="2.5" ${s}/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" ${s}/><circle cx="12" cy="15.5" r="1.3" fill="currentColor"/>`),
  coin: p(`<circle cx="12" cy="12" r="8.5" ${s}/><path d="M9.5 8.5h3.8a2 2 0 0 1 0 4H9.5h4.3a2 2 0 0 1 0 4H9.5zM11 7v1.5M11 16.5V18" ${s}/>`),
  building: p(`<path d="M4 21V6.5L12 3v18M12 8.5l8 3V21M2.5 21h19" ${s}/><path d="M7.5 9h1.5M7.5 12.5h1.5M7.5 16h1.5M15.5 14h1.5M15.5 17.5h1.5" ${s}/>`),
  check: p(`<path d="M5 12.5l4.5 4.5L19 7.5" ${s}/>`),
  arrow: p(`<path d="M5 12h13M13 6l6 6-6 6" ${s}/>`),
  external: p(`<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" ${s}/>`),
  phone: p(`<rect x="6.5" y="2.5" width="11" height="19" rx="2.5" ${s}/><path d="M10.5 18.5h3" ${s}/>`),
  laptop: p(`<rect x="4.5" y="5" width="15" height="10" rx="1.5" ${s}/><path d="M2.5 19h19" ${s}/>`),
  code: p(`<path d="M8.5 7.5 4 12l4.5 4.5M15.5 7.5 20 12l-4.5 4.5M13.5 5l-3 14" ${s}/>`),
  mail: p(`<rect x="3" y="5.5" width="18" height="13" rx="2.5" ${s}/><path d="M3.5 7l8.5 6 8.5-6" ${s}/>`),
  spark: p(`<path d="M12 3l1.8 5.7L19.5 10.5l-5.7 1.8L12 18l-1.8-5.7L4.5 10.5l5.7-1.8z" ${s}/>`)
};
export const logo = `<svg class="logo-mark" width="30" height="30" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><defs><linearGradient id="lgm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4ADEA8"/><stop offset=".55" stop-color="#7DACFF"/><stop offset="1" stop-color="#B7A0FF"/></linearGradient></defs><path d="M6 4h9.5C23 4 28 9.2 28 16s-5 12-12.5 12H6z" fill="none" stroke="url(#lgm)" stroke-width="2.4"/><circle cx="16" cy="16" r="3.2" fill="url(#lgm)"/><path d="M6 16h6.8" stroke="url(#lgm)" stroke-width="2.4"/></svg>`;
