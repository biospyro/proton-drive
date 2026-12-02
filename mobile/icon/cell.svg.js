// Grocel icon art. fg(): the cell alone, drawn inside the 66/108 adaptive-icon safe zone. bg(): pond water.
const fg=()=>`
<g transform="translate(54 54) rotate(-32)">
  <path d="M-25 2 C-31 -6,-36 10,-42 2 S-50 -6,-54 3" fill="none" stroke="#22343c" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M-25 -3 C-31 -12,-36 4,-42 -4 S-50 -12,-54 -3" fill="none" stroke="#22343c" stroke-width="2.6" stroke-linecap="round"/>
  <rect x="-26" y="-14" width="52" height="28" rx="14" fill="#5dbb63" stroke="#22343c" stroke-width="3"/>
  <rect x="-20" y="-1" width="42" height="11" rx="5.5" fill="#3f9a4e" opacity=".55"/>
  <ellipse cx="-6" cy="-7" rx="13" ry="3.2" fill="#e8ffd9" opacity=".8"/>
  <circle cx="9" cy="3" r="2.4" fill="#ffc23d" stroke="#22343c" stroke-width="1.3"/>
  <circle cx="-3" cy="5" r="1.8" fill="#ffc23d" stroke="#22343c" stroke-width="1.1"/>
  <circle cx="16" cy="-3" r="1.5" fill="#ffc23d" stroke="#22343c" stroke-width="1"/>
</g>`;
const bubbles=`<circle cx="84" cy="24" r="5" fill="#fff" opacity=".45"/><circle cx="74" cy="15" r="2.6" fill="#fff" opacity=".45"/><circle cx="26" cy="86" r="3.4" fill="#fff" opacity=".35"/>`;
const bg=()=>`<defs><radialGradient id="w" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#a6e6e3"/><stop offset="1" stop-color="#4fb8bd"/></radialGradient></defs><rect width="108" height="108" fill="url(#w)"/>${bubbles}`;
module.exports={fg,bg};
