// Grocel icon art, after Alan's 2026-12-14 key art: one bold euglenoid-style hero cell (nucleus, chloroplast,
// mitochondrion, red eyespot, orange flagellum) seen through a microscope lens ring. No small text, so it reads at 48 dp.
// fg(): the lens and cell, kept inside the 66/108 adaptive-icon safe zone (radius 33 around 54,54). bg(): deep pond water.
const INK='#16303a';
const cell=(id='')=>`
<g transform="translate(4 -4) scale(.78) rotate(-38)">
  <path d="M-23 4 C-30 6,-34 16,-30 25 S-20 34,-24 40" fill="none" stroke="${INK}" stroke-width="6.4" stroke-linecap="round"/>
  <path d="M-23 4 C-30 6,-34 16,-30 25 S-20 34,-24 40" fill="none" stroke="#ef7a52" stroke-width="3.6" stroke-linecap="round"/>
  <path d="M-24 0 C-24 -10,-12 -15,2 -14 S26 -9,26 0 S14 14,0 14 S-24 10,-24 0 Z" fill="url(#cg${id})" stroke="${INK}" stroke-width="3"/>
  <path d="M-16 -8 C-8 -12,6 -12,16 -8" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>
  <circle cx="11" cy="-1.5" r="6.4" fill="#ffc83d" stroke="${INK}" stroke-width="1.8"/><circle cx="9" cy="-3.6" r="2" fill="#fff6c8"/>
  <ellipse cx="-3" cy="2" rx="6.8" ry="4.2" fill="#6cc24a" stroke="${INK}" stroke-width="1.6"/>
  <path d="M-7 2 h8 M-5 0 v4 M-1 0 v4" stroke="#3f8f2c" stroke-width="1.1"/>
  <ellipse cx="4" cy="8.4" rx="5.4" ry="2.6" fill="#f08a3c" stroke="${INK}" stroke-width="1.4"/>
  <circle cx="-17" cy="1" r="3" fill="#e8463a" stroke="${INK}" stroke-width="1.3"/>
</g>`;
const defs=(id='')=>`<defs>
  <radialGradient id="cg${id}" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#d6fbf6"/><stop offset=".6" stop-color="#8ce3dc"/><stop offset="1" stop-color="#4fc2c0"/></radialGradient>
  <radialGradient id="lg${id}" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#e9fffb"/><stop offset=".7" stop-color="#9fe6df"/><stop offset="1" stop-color="#5cc4c4"/></radialGradient>
  <radialGradient id="w${id}" cx=".4" cy=".25" r=".95"><stop offset="0" stop-color="#3f9ea6"/><stop offset=".6" stop-color="#1f6b78"/><stop offset="1" stop-color="#123f4c"/></radialGradient>
  <clipPath id="lc${id}"><circle r="27.6"/></clipPath></defs>`;
// The lens with the hero cell, centred at 0,0 with outer radius 32.
const lens=(id='')=>{let ticks='';for(let i=0;i<24;i++){const a=i/24*Math.PI*2,r1=28.8,r2=i%6?30.2:31.2;ticks+=`M${(Math.cos(a)*r1).toFixed(2)} ${(Math.sin(a)*r1).toFixed(2)}L${(Math.cos(a)*r2).toFixed(2)} ${(Math.sin(a)*r2).toFixed(2)}`}
  return `<circle r="32" fill="${INK}"/><circle r="27.6" fill="url(#lg${id})"/>
  <g clip-path="url(#lc${id})"><circle cx="13" cy="-15" r="3" fill="#fff" opacity=".5"/><circle cx="18" cy="-8" r="1.6" fill="#fff" opacity=".5"/><circle cx="-16" cy="16" r="2.2" fill="#fff" opacity=".4"/>${cell(id)}</g>
  <circle r="27.6" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.4"/><path d="${ticks}" stroke="#bfeee8" stroke-width="1.1" stroke-linecap="round"/>
  <path d="M-19 -19 A27 27 0 0 1 8 -26" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>`};
const fg=(id='')=>`${defs(id)}<g transform="translate(54 54)">${lens(id)}</g>`;
const rays=`<g opacity=".16" fill="#d8fff8"><path d="M20 0 L34 0 L52 108 L30 108 Z"/><path d="M58 0 L66 0 L80 108 L68 108 Z"/><path d="M84 0 L96 0 L104 108 L92 108 Z"/></g>`;
const bubbles=`<circle cx="86" cy="22" r="4.6" fill="#fff" opacity=".35"/><circle cx="77" cy="13" r="2.4" fill="#fff" opacity=".35"/><circle cx="22" cy="88" r="3.2" fill="#fff" opacity=".28"/><circle cx="92" cy="84" r="1.8" fill="#ffd95a" opacity=".8"/><circle cx="86" cy="92" r="1.4" fill="#ffd95a" opacity=".8"/>`;
const bg=(id='')=>`${defs(id)}<rect width="108" height="108" fill="url(#w${id})"/>${rays}${bubbles}`;
// GROCEL wordmark: cream letters with an ink outline; the O is the lens. viewBox 0 0 520 130.
const wordmark=(id='wm')=>`${defs(id)}
  <g font-family="Fredoka,'Trebuchet MS',sans-serif" font-weight="700" font-size="112" text-anchor="middle">
    <g transform="translate(0 6)" fill="${INK}" stroke="${INK}" stroke-width="22" stroke-linejoin="round"><text x="70" y="104">G</text><text x="152" y="104">R</text><text x="326" y="104">C</text><text x="406" y="104">E</text><text x="478" y="104">L</text></g>
    <g fill="#fff3d6" stroke="${INK}" stroke-width="12" stroke-linejoin="round" paint-order="stroke"><text x="70" y="104">G</text><text x="152" y="104">R</text><text x="326" y="104">C</text><text x="406" y="104">E</text><text x="478" y="104">L</text></g>
  </g>
  <g transform="translate(239 66) scale(1.6)">${lens(id)}</g>`;
module.exports={fg,bg,lens,defs,wordmark,cell,INK};
