// Original flat-vector art, drawn as inline SVG strings. Every pest, the
// gardeners, the Frost King and each card's picture are shapes composed here
// — no images, no emoji art, no borrowed assets.

const O = 'stroke="#263238" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
const eye = (x, y, r = 6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + 1}" cy="${y + 1}" r="${r * 0.55}" fill="#263238"/>`;
const blush = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="6" fill="#ffab91" opacity=".8"/>`;

export function pestArt(id) {
  switch (id) {
    case 'aphid': return `<svg viewBox="0 0 200 200">
      <path d="M55 150 L35 182 M145 150 L165 182 M48 118 L18 132 M152 118 L182 132" ${O} fill="none"/>
      <ellipse cx="100" cy="112" rx="58" ry="52" fill="#8bc34a" ${O}/>
      <path d="M52 96 Q100 78 148 96 M50 124 Q100 106 150 124" fill="none" stroke="#558b2f" stroke-width="6"/>
      <path d="M62 62 Q100 18 138 62 L128 74 Q100 44 72 74 Z" fill="#cfd8dc" ${O}/>
      <path d="M100 26 L100 8 M84 34 L74 16 M116 34 L126 16" stroke="#e4572e" stroke-width="7" stroke-linecap="round"/>
      ${eye(80, 104)}${eye(120, 104)}${blush(62, 126)}${blush(138, 126)}
      <path d="M88 132 Q100 124 112 132" fill="none" ${O}/>
      <path d="M158 92 L186 58 L190 96 L168 118 Z" fill="#90caf9" ${O}/></svg>`;
    case 'snail': return `<svg viewBox="0 0 200 200">
      <path d="M20 168 Q20 138 62 134 L150 134 Q184 134 184 158 Q184 172 164 172 L34 172 Q20 172 20 168Z" fill="#ffcc80" ${O}/>
      <circle cx="92" cy="96" r="58" fill="#e4572e" ${O}/>
      <circle cx="92" cy="96" r="40" fill="#f4a259" ${O}/>
      <circle cx="92" cy="96" r="23" fill="#ffd166" ${O}/>
      <circle cx="92" cy="96" r="9" fill="#e4572e" ${O}/>
      <path d="M150 134 Q156 92 140 70 M168 134 Q180 96 168 72" fill="none" ${O}/>
      ${eye(138, 64, 8)}${eye(170, 66, 8)}${blush(152, 118)}
      <path d="M146 122 Q156 128 166 122" fill="none" ${O}/></svg>`;
    case 'crow': return `<svg viewBox="0 0 200 200">
      <path d="M78 158 L72 184 M118 158 L124 184 M58 184 L86 184 M110 184 L138 184" ${O} fill="none"/>
      <ellipse cx="100" cy="108" rx="54" ry="58" fill="#37474f" ${O}/>
      <ellipse cx="100" cy="128" rx="34" ry="38" fill="#546e7a"/>
      <path d="M50 84 Q14 108 34 150 Q58 138 62 108Z" fill="#263238" ${O}/>
      <path d="M150 84 Q186 108 166 150 Q142 138 138 108Z" fill="#263238" ${O}/>
      <path d="M84 96 L116 96 L100 122Z" fill="#ffb300" ${O}/>
      ${eye(78, 78, 8)}${eye(122, 78, 8)}
      <path d="M62 58 Q100 34 138 58 L138 46 Q100 24 62 46Z" fill="#c2185b" ${O}/>
      <circle cx="100" cy="36" r="9" fill="#ffd166" ${O}/>
      <path d="M136 140 q18 4 14 20 q-16 6 -24 -6Z" fill="#ffd166" ${O}/></svg>`;
    case 'beetle': return `<svg viewBox="0 0 200 200">
      <path d="M48 148 L24 178 M152 148 L176 178 M40 112 L12 118 M160 112 L188 118" ${O} fill="none"/>
      <ellipse cx="100" cy="112" rx="62" ry="56" fill="#6a1b9a" ${O}/>
      <path d="M100 56 L100 168" stroke="#4a148c" stroke-width="7"/>
      <path d="M44 92 Q100 72 156 92" fill="none" stroke="#ab47bc" stroke-width="8"/>
      <circle cx="70" cy="128" r="9" fill="#ce93d8"/><circle cx="132" cy="140" r="9" fill="#ce93d8"/><circle cx="126" cy="84" r="7" fill="#ce93d8"/>
      <path d="M72 58 Q58 26 36 22 M128 58 Q142 26 164 22" fill="none" ${O}/>
      <circle cx="34" cy="22" r="9" fill="#ffd166" ${O}/><circle cx="166" cy="22" r="9" fill="#ffd166" ${O}/>
      ${eye(80, 104)}${eye(120, 104)}
      <path d="M84 134 L116 134" ${O}/><path d="M92 134 L92 144 M108 134 L108 144" stroke="#fff" stroke-width="6"/></svg>`;
    case 'cater': return `<svg viewBox="0 0 200 200">
      <circle cx="42" cy="146" r="30" fill="#66bb6a" ${O}/><circle cx="84" cy="136" r="34" fill="#81c784" ${O}/>
      <circle cx="128" cy="126" r="38" fill="#66bb6a" ${O}/><circle cx="162" cy="104" r="34" fill="#a5d6a7" ${O}/>
      <path d="M150 74 Q144 48 128 40 M172 76 Q176 50 190 42" fill="none" ${O}/>
      <circle cx="126" cy="38" r="8" fill="#e4572e" ${O}/><circle cx="192" cy="40" r="8" fill="#e4572e" ${O}/>
      ${eye(152, 100)}${eye(176, 100)}${blush(140, 120)}
      <ellipse cx="166" cy="122" rx="9" ry="7" fill="#2e7d32"/>
      <path d="M60 112 q6 -14 20 -12 M104 100 q6 -14 20 -12" fill="none" stroke="#2e7d32" stroke-width="6" stroke-linecap="round"/></svg>`;
    case 'wasp': return `<svg viewBox="0 0 200 200">
      <ellipse cx="62" cy="62" rx="44" ry="20" fill="#b3e5fc" opacity=".85" ${O} transform="rotate(-28 62 62)"/>
      <ellipse cx="142" cy="58" rx="44" ry="20" fill="#b3e5fc" opacity=".85" ${O} transform="rotate(24 142 58)"/>
      <ellipse cx="100" cy="118" rx="46" ry="58" fill="#fdd835" ${O}/>
      <path d="M58 100 Q100 86 142 100 L142 120 Q100 106 58 120Z" fill="#263238"/>
      <path d="M62 142 Q100 128 138 142 L132 160 Q100 148 68 160Z" fill="#263238"/>
      <path d="M100 176 L88 196 L112 196Z" fill="#263238" ${O}/>
      ${eye(82, 80, 8)}${eye(118, 80, 8)}
      <path d="M86 96 Q100 104 114 96" fill="none" ${O}/>
      <path d="M156 110 L188 84 M188 84 L178 108 L164 92Z" fill="#cfd8dc" ${O}/></svg>`;
    case 'mole': return `<svg viewBox="0 0 200 200">
      <ellipse cx="100" cy="178" rx="78" ry="18" fill="#8d6e63" ${O}/>
      <ellipse cx="100" cy="118" rx="58" ry="56" fill="#795548" ${O}/>
      <ellipse cx="100" cy="136" rx="34" ry="34" fill="#a1887f"/>
      <path d="M58 74 Q100 44 142 74 L142 60 Q100 34 58 60Z" fill="#ffb300" ${O}/>
      <rect x="88" y="34" width="24" height="20" rx="6" fill="#fff59d" ${O}/>
      ${eye(78, 104)}${eye(122, 104)}
      <ellipse cx="100" cy="122" rx="13" ry="9" fill="#f48fb1" ${O}/>
      <path d="M88 142 L112 142 L106 156 L94 156Z" fill="#fff" ${O}/>
      <path d="M44 132 q-24 6 -28 26 M156 132 q24 6 28 26" fill="none" ${O}/>
      <path d="M14 158 l-6 14 M26 160 l-2 14 M186 158 l6 14 M174 160 l2 14" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>`;
    case 'slug': return `<svg viewBox="0 0 200 200">
      <path d="M24 170 Q16 120 70 108 Q92 62 132 66 Q172 70 168 122 Q186 138 178 170Z" fill="#ba68c8" ${O}/>
      <path d="M40 170 Q60 140 96 146 Q140 152 162 170Z" fill="#ce93d8"/>
      <path d="M112 68 Q106 40 90 32 M140 68 Q146 40 162 32" fill="none" ${O}/>
      ${eye(88, 30, 8)}${eye(164, 30, 8)}
      ${eye(112, 102)}${eye(146, 102)}${blush(98, 122)}${blush(160, 122)}
      <path d="M118 126 Q129 120 140 126" fill="none" ${O}/>
      <path d="M96 84 L104 62 L118 78 L130 58 L140 80 L154 64 L156 88Z" fill="#ffd166" ${O}/>
      <circle cx="66" cy="126" r="8" fill="#e1bee7"/><circle cx="84" cy="106" r="6" fill="#e1bee7"/></svg>`;
    case 'moth': return `<svg viewBox="0 0 200 200">
      <path d="M92 96 Q30 40 16 84 Q8 128 66 138 Q92 140 96 118Z" fill="#b39ddb" ${O}/>
      <path d="M108 96 Q170 40 184 84 Q192 128 134 138 Q108 140 104 118Z" fill="#b39ddb" ${O}/>
      <circle cx="52" cy="96" r="15" fill="#ffd166" ${O}/><circle cx="148" cy="96" r="15" fill="#ffd166" ${O}/>
      <circle cx="52" cy="96" r="6" fill="#263238"/><circle cx="148" cy="96" r="6" fill="#263238"/>
      <ellipse cx="100" cy="118" rx="30" ry="52" fill="#7e57c2" ${O}/>
      <path d="M86 66 Q70 36 48 30 M114 66 Q130 36 152 30" fill="none" ${O}/>
      <circle cx="46" cy="30" r="8" fill="#ffd166" ${O}/><circle cx="154" cy="30" r="8" fill="#ffd166" ${O}/>
      ${eye(88, 96)}${eye(112, 96)}
      <path d="M92 116 Q100 110 108 116" fill="none" ${O}/>
      <path d="M84 140 q16 10 32 0 M86 156 q14 8 28 0" fill="none" stroke="#d1c4e9" stroke-width="6"/></svg>`;
    case 'frost': return `<svg viewBox="0 0 220 220">
      <path d="M40 196 Q110 168 180 196 L186 214 L34 214Z" fill="#e1f5fe" ${O}/>
      <path d="M58 190 L66 104 Q70 66 110 62 Q150 66 154 104 L162 190Z" fill="#4fc3f7" ${O}/>
      <path d="M66 104 L40 150 L62 158 L76 124Z M154 104 L180 150 L158 158 L144 124Z" fill="#29b6f6" ${O}/>
      <path d="M34 146 l-12 22 M42 154 l-4 24 M186 146 l12 22 M178 154 l4 24" stroke="#b3e5fc" stroke-width="8" stroke-linecap="round"/>
      <path d="M72 66 L80 24 L98 50 L110 14 L122 50 L140 24 L148 66Z" fill="#e1f5fe" ${O}/>
      <circle cx="110" cy="40" r="8" fill="#fff" ${O}/>
      ${eye(90, 96, 7)}${eye(130, 96, 7)}
      <path d="M76 84 L100 90 M144 84 L120 90" stroke="#01579b" stroke-width="7" stroke-linecap="round"/>
      <path d="M88 128 Q110 118 132 128 L124 146 L116 132 L108 148 L100 132 L94 144Z" fill="#e1f5fe" ${O}/>
      <path d="M84 168 l8 18 M110 164 l0 22 M136 168 l-8 18" stroke="#b3e5fc" stroke-width="7" stroke-linecap="round"/>
      <path d="M110 84 l0 0" /><circle cx="110" cy="112" r="5" fill="#01579b"/></svg>`;
    default: return pestArt('aphid');
  }
}

export function gardenerArt(id) {
  const sorrel = id === 'sorrel';
  const hat = sorrel ? '#7b1fa2' : '#e4572e';
  const coat = sorrel ? '#4a148c' : '#2e7d32';
  const skin = sorrel ? '#c68642' : '#f1c27d';
  return `<svg viewBox="0 0 200 220">
    <path d="M74 196 L78 150 M126 196 L122 150" ${O}/>
    <path d="M58 198 L86 198 M114 198 L142 198" stroke="#5d4037" stroke-width="12" stroke-linecap="round"/>
    <path d="M62 152 L70 92 Q100 78 130 92 L138 152 Q100 164 62 152Z" fill="${coat}" ${O}/>
    <path d="M100 88 L100 156" stroke="#1b5e20" stroke-width="5"/>
    <circle cx="100" cy="108" r="5" fill="#ffd166"/><circle cx="100" cy="128" r="5" fill="#ffd166"/>
    <path d="M68 100 Q38 118 34 146 M132 100 Q162 84 168 56" fill="none" ${O}/>
    <circle cx="34" cy="150" r="11" fill="${skin}" ${O}/><circle cx="170" cy="52" r="11" fill="${skin}" ${O}/>
    ${sorrel
      ? `<path d="M170 52 L186 22 M186 22 q14 4 8 18 q-14 2 -16 -10Z" fill="#a5d6a7" ${O}/>`
      : `<path d="M170 52 L192 30 M170 52 L150 28 M192 30 l8 -12 M150 28 l-10 -10" stroke="#90a4ae" stroke-width="7" stroke-linecap="round"/><circle cx="170" cy="54" r="6" fill="#e4572e" ${O}/>`}
    <path d="M34 150 q-16 8 -10 24 q16 8 24 -6Z" fill="#ffb300" ${O}/>
    <circle cx="100" cy="58" r="34" fill="${skin}" ${O}/>
    <path d="M64 52 Q100 14 136 52 L148 44 Q100 -2 52 44Z" fill="${hat}" ${O}/>
    <circle cx="100" cy="18" r="10" fill="#ffd166" ${O}/>
    ${eye(86, 60)}${eye(114, 60)}${blush(72, 76)}${blush(128, 76)}
    <path d="M88 78 Q100 88 112 78" fill="none" ${O}/>
    ${sorrel ? '<path d="M70 40 q-8 34 4 52 M130 40 q8 34 -4 52" fill="none" stroke="#263238" stroke-width="9" stroke-linecap="round"/>' : ''}
  </svg>`;
}

// Card pictures: a bold glyph scene per art key, on a sunny gradient panel.
const GLYPH = {
  shears:'✂', trowel:'⛏', hose:'≋', rake:'Ψ', bomb:'✺', thorn:'✦', sickle:'☾', lance:'☀',
  melon:'◉', bees:'⬢', nettle:'♣', fox:'❀', brew:'⚗', compost:'♻', pot:'⬒', canopy:'☂',
  wall:'▦', mist:'☁', bark:'▥', photo:'☀', sun:'☀', sprout:'♧', pollen:'✿', fert:'⚡',
  rain:'☂', prune:'✂', venus:'❋', flare:'✹', trellis:'⌗', apple:'●',
};
const HUE = { Attack:'#ffe0b2', Skill:'#c8e6c9', Power:'#e1bee7' };
export function cardArt(card) {
  const g = GLYPH[card.def.art] || '✿';
  return `<svg viewBox="0 0 160 96" class="card-art-svg">
    <rect width="160" height="96" fill="${HUE[card.def.type]}"/>
    <circle cx="132" cy="20" r="15" fill="#ffd54f"/><circle cx="132" cy="20" r="22" fill="none" stroke="#ffb300" stroke-width="3" stroke-dasharray="5 6"/>
    <path d="M0 96 Q40 62 80 84 Q120 62 160 88 L160 96Z" fill="#66bb6a"/>
    <path d="M0 96 Q50 74 100 90 Q135 78 160 92 L160 96Z" fill="#2e7d32"/>
    <text x="80" y="66" text-anchor="middle" font-size="52" font-weight="900" fill="#263238">${g}</text>
  </svg>`;
}

export function greenhouseBg() {
  // Glass arches, sun, hanging vines and flower beds behind every screen.
  let arches = '';
  for (let i = 0; i < 5; i++) {
    const x = 120 + i * 340;
    arches += `<path d="M${x} 900 L${x} 340 Q${x} 90 ${x + 170} 60 Q${x + 340} 90 ${x + 340} 340 L${x + 340} 900" fill="none" stroke="#ffffff" stroke-opacity=".55" stroke-width="10"/>`;
  }
  let plants = '';
  const cols = ['#2e7d32', '#43a047', '#66bb6a', '#1b5e20'];
  for (let i = 0; i < 26; i++) {
    const x = 30 + i * 62, h = 70 + ((i * 37) % 90), c = cols[i % 4];
    plants += `<path d="M${x} 900 Q${x - 26} ${900 - h} ${x - 6} ${900 - h - 34} Q${x + 8} ${900 - h + 6} ${x} 900Z" fill="${c}" opacity=".9"/>`;
    if (i % 3 === 0) plants += `<circle cx="${x + 14}" cy="${900 - h - 6}" r="11" fill="${['#ff7043', '#ffd54f', '#f48fb1', '#ba68c8'][i % 4]}"/><circle cx="${x + 14}" cy="${900 - h - 6}" r="4" fill="#fff8e1"/>`;
  }
  return `<svg class="bg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff8e1"/><stop offset=".45" stop-color="#dcedc8"/><stop offset="1" stop-color="#a5d6a7"/>
    </linearGradient></defs>
    <rect width="1600" height="900" fill="url(#sky)"/>
    <circle cx="1390" cy="130" r="86" fill="#ffd54f"/><circle cx="1390" cy="130" r="118" fill="none" stroke="#ffb300" stroke-width="8" stroke-dasharray="16 20" opacity=".7"/>
    <path d="M0 0 L620 900 L880 900 L330 0Z" fill="#fff9c4" opacity=".28"/>
    <path d="M520 0 L1080 900 L1260 900 L760 0Z" fill="#fff9c4" opacity=".2"/>
    ${arches}
    <path d="M0 330 L1600 330 M0 560 L1600 560" stroke="#ffffff" stroke-opacity=".35" stroke-width="6"/>
    ${plants}
  </svg>`;
}
