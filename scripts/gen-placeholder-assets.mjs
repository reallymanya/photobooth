// Generates 20 SVG stickers (chrome / red / coquette aesthetic)
// + a 1024×1024 grain PNG.
// Run: `node scripts/gen-placeholder-assets.mjs`

import { writeFileSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const PUBLIC = join(__dirname, '..', 'public')
const STICKER_DIR = join(PUBLIC, 'stickers')
mkdirSync(STICKER_DIR, { recursive: true })

// wipe any existing stickers (the previous PNG set)
for (const f of readdirSync(STICKER_DIR)) {
  if (/^sticker-\d+\.(png|svg)$/i.test(f)) unlinkSync(join(STICKER_DIR, f))
}

// =================== STICKERS ===================
// 256x256 viewBox each. Transparent background. Chrome / red / coquette themes.

const stickers = [
  // 01 — Chrome 4-point sparkle
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
    <defs>
      <linearGradient id="chrome1" x1="50%" y1="0%" x2="50%" y2="100%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="35%" stop-color="#dadada"/>
        <stop offset="55%" stop-color="#8c8c8c"/>
        <stop offset="80%" stop-color="#e6e6e6"/>
        <stop offset="100%" stop-color="#6f6f6f"/>
      </linearGradient>
    </defs>
    <path d="M128,16 L142,114 L240,128 L142,142 L128,240 L114,142 L16,128 L114,114 Z" fill="url(#chrome1)" stroke="#525252" stroke-width="2"/>
    <ellipse cx="100" cy="78" rx="22" ry="9" fill="#ffffff" opacity="0.7" transform="rotate(-25 100 78)"/>
  </svg>`,

  // 02 — Chrome 5-point puffy star
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
    <defs>
      <radialGradient id="chrome2" cx="38%" cy="32%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="40%" stop-color="#cfcfcf"/>
        <stop offset="80%" stop-color="#7d7d7d"/>
        <stop offset="100%" stop-color="#444"/>
      </radialGradient>
    </defs>
    <path d="M128,22 C140,22 158,86 178,90 C200,94 232,100 232,110 C232,122 192,150 188,170 C184,196 200,228 188,232 C176,236 144,206 128,206 C112,206 80,236 68,232 C56,228 72,196 68,170 C64,150 24,122 24,110 C24,100 56,94 78,90 C98,86 116,22 128,22 Z" fill="url(#chrome2)" stroke="#3a3a3a" stroke-width="2"/>
    <ellipse cx="100" cy="80" rx="18" ry="8" fill="#ffffff" opacity="0.7" transform="rotate(-20 100 80)"/>
  </svg>`,

  // 03 — Disco ball
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
    <defs>
      <radialGradient id="disco" cx="36%" cy="30%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="40%" stop-color="#cfcfcf"/>
        <stop offset="100%" stop-color="#525252"/>
      </radialGradient>
      <pattern id="tiles" x="0" y="0" width="18" height="18" patternUnits="userSpaceOnUse">
        <rect width="18" height="18" fill="#9e9e9e"/>
        <rect x="1" y="1" width="16" height="16" fill="#d0d0d0"/>
        <rect x="1" y="1" width="8" height="8" fill="#e8e8e8"/>
      </pattern>
    </defs>
    <circle cx="128" cy="128" r="106" fill="url(#disco)"/>
    <circle cx="128" cy="128" r="106" fill="url(#tiles)" opacity="0.55"/>
    <ellipse cx="98" cy="92" rx="28" ry="13" fill="#ffffff" opacity="0.55" transform="rotate(-30 98 92)"/>
    <circle cx="128" cy="128" r="106" fill="none" stroke="#404040" stroke-width="2"/>
    <line x1="128" y1="22" x2="128" y2="6" stroke="#3a2418" stroke-width="3"/>
    <circle cx="128" cy="6" r="4" fill="#8B6F5C"/>
  </svg>`,

  // 04 — Glossy red heart
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
    <defs>
      <radialGradient id="rh" cx="35%" cy="28%">
        <stop offset="0%" stop-color="#ff7b8a"/>
        <stop offset="50%" stop-color="#c92e5c"/>
        <stop offset="100%" stop-color="#5e0a16"/>
      </radialGradient>
    </defs>
    <path d="M128,224 C100,184 28,144 28,90 C28,55 60,38 86,55 C102,65 117,82 128,102 C139,82 154,65 170,55 C196,38 228,55 228,90 C228,144 156,184 128,224 Z" fill="url(#rh)" stroke="#3a060e" stroke-width="2.5"/>
    <ellipse cx="92" cy="82" rx="18" ry="10" fill="#ffffff" opacity="0.55" transform="rotate(-25 92 82)"/>
    <ellipse cx="76" cy="100" rx="6" ry="3" fill="#ffffff" opacity="0.4" transform="rotate(-25 76 100)"/>
  </svg>`,

  // 05 — Glossy black heart
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
    <defs>
      <radialGradient id="bh" cx="35%" cy="28%">
        <stop offset="0%" stop-color="#5a5258"/>
        <stop offset="55%" stop-color="#1a1014"/>
        <stop offset="100%" stop-color="#000"/>
      </radialGradient>
    </defs>
    <path d="M128,224 C100,184 28,144 28,90 C28,55 60,38 86,55 C102,65 117,82 128,102 C139,82 154,65 170,55 C196,38 228,55 228,90 C228,144 156,184 128,224 Z" fill="url(#bh)" stroke="#000" stroke-width="2.5"/>
    <ellipse cx="92" cy="82" rx="20" ry="11" fill="#ffffff" opacity="0.4" transform="rotate(-25 92 82)"/>
  </svg>`,

  // 06 — Glossy pink heart
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
    <defs>
      <radialGradient id="ph" cx="35%" cy="28%">
        <stop offset="0%" stop-color="#ffd2dc"/>
        <stop offset="50%" stop-color="#ff8eb1"/>
        <stop offset="100%" stop-color="#c44569"/>
      </radialGradient>
    </defs>
    <path d="M128,224 C100,184 28,144 28,90 C28,55 60,38 86,55 C102,65 117,82 128,102 C139,82 154,65 170,55 C196,38 228,55 228,90 C228,144 156,184 128,224 Z" fill="url(#ph)" stroke="#7a2a3a" stroke-width="2.5"/>
    <ellipse cx="92" cy="82" rx="20" ry="11" fill="#ffffff" opacity="0.7" transform="rotate(-25 92 82)"/>
  </svg>`,

  // 07 — Red bow
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
    <defs>
      <linearGradient id="rb" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#e63946"/>
        <stop offset="100%" stop-color="#8a0e22"/>
      </linearGradient>
    </defs>
    <g>
      <!-- left loop -->
      <path d="M128,128 C90,80 30,84 38,128 C30,172 90,176 128,128 Z" fill="url(#rb)" stroke="#3a060e" stroke-width="2"/>
      <!-- right loop -->
      <path d="M128,128 C166,80 226,84 218,128 C226,172 166,176 128,128 Z" fill="url(#rb)" stroke="#3a060e" stroke-width="2"/>
      <!-- center knot -->
      <ellipse cx="128" cy="128" rx="22" ry="26" fill="url(#rb)" stroke="#3a060e" stroke-width="2"/>
      <!-- ribbon tails -->
      <path d="M118,148 L98,212 L122,206 L128,160 Z" fill="url(#rb)" stroke="#3a060e" stroke-width="2"/>
      <path d="M138,148 L158,212 L134,206 L128,160 Z" fill="url(#rb)" stroke="#3a060e" stroke-width="2"/>
      <!-- highlights -->
      <ellipse cx="78" cy="110" rx="14" ry="6" fill="#fff" opacity="0.4"/>
      <ellipse cx="178" cy="110" rx="14" ry="6" fill="#fff" opacity="0.4"/>
    </g>
  </svg>`,

  // 08 — Pink bow
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
    <defs>
      <linearGradient id="pb" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#ffc0cf"/>
        <stop offset="100%" stop-color="#e57291"/>
      </linearGradient>
    </defs>
    <g>
      <path d="M128,128 C90,80 30,84 38,128 C30,172 90,176 128,128 Z" fill="url(#pb)" stroke="#a8395a" stroke-width="2"/>
      <path d="M128,128 C166,80 226,84 218,128 C226,172 166,176 128,128 Z" fill="url(#pb)" stroke="#a8395a" stroke-width="2"/>
      <ellipse cx="128" cy="128" rx="22" ry="26" fill="url(#pb)" stroke="#a8395a" stroke-width="2"/>
      <path d="M118,148 L98,212 L122,206 L128,160 Z" fill="url(#pb)" stroke="#a8395a" stroke-width="2"/>
      <path d="M138,148 L158,212 L134,206 L128,160 Z" fill="url(#pb)" stroke="#a8395a" stroke-width="2"/>
      <ellipse cx="78" cy="110" rx="14" ry="6" fill="#fff" opacity="0.6"/>
      <ellipse cx="178" cy="110" rx="14" ry="6" fill="#fff" opacity="0.6"/>
    </g>
  </svg>`,

  // 09 — Red lipstick kiss imprint
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
    <g fill="#a01428">
      <!-- cupid's bow top lip -->
      <path d="M36,124 Q56,96 88,108 Q104,76 128,98 Q152,76 168,108 Q200,96 220,124 Q204,134 162,128 Q146,138 128,134 Q110,138 94,128 Q52,134 36,124 Z"/>
      <!-- bottom lip -->
      <path d="M40,134 Q70,150 100,162 Q128,176 156,162 Q186,150 216,134 Q210,164 180,188 Q150,212 128,212 Q106,212 76,188 Q46,164 40,134 Z"/>
    </g>
    <!-- lipstick texture lines (highlights) -->
    <g stroke="#fff" stroke-width="1" opacity="0.55" fill="none" stroke-linecap="round">
      <path d="M62,118 L74,114"/>
      <path d="M86,108 L94,108"/>
      <path d="M108,100 L116,104"/>
      <path d="M138,104 L146,100"/>
      <path d="M158,108 L166,108"/>
      <path d="M180,114 L194,118"/>
      <path d="M70,150 L84,156"/>
      <path d="M100,162 L114,168"/>
      <path d="M140,168 L156,162"/>
      <path d="M170,156 L186,150"/>
    </g>
    <!-- subtle smudge edges -->
    <path d="M30,128 Q34,140 42,138" fill="#a01428" opacity="0.5"/>
    <path d="M226,128 Q220,140 212,138" fill="#a01428" opacity="0.5"/>
  </svg>`,

  // 10 — Pink lipstick kiss imprint
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
    <g fill="#e57291">
      <path d="M36,124 Q56,96 88,108 Q104,76 128,98 Q152,76 168,108 Q200,96 220,124 Q204,134 162,128 Q146,138 128,134 Q110,138 94,128 Q52,134 36,124 Z"/>
      <path d="M40,134 Q70,150 100,162 Q128,176 156,162 Q186,150 216,134 Q210,164 180,188 Q150,212 128,212 Q106,212 76,188 Q46,164 40,134 Z"/>
    </g>
    <g stroke="#fff" stroke-width="1" opacity="0.7" fill="none" stroke-linecap="round">
      <path d="M62,118 L74,114"/>
      <path d="M86,108 L94,108"/>
      <path d="M108,100 L116,104"/>
      <path d="M138,104 L146,100"/>
      <path d="M158,108 L166,108"/>
      <path d="M180,114 L194,118"/>
      <path d="M70,150 L84,156"/>
      <path d="M100,162 L114,168"/>
      <path d="M140,168 L156,162"/>
      <path d="M170,156 L186,150"/>
    </g>
  </svg>`,

  // 11 — Red wax seal with heart
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
    <defs>
      <radialGradient id="wax" cx="35%" cy="30%">
        <stop offset="0%" stop-color="#e63946"/>
        <stop offset="60%" stop-color="#a01428"/>
        <stop offset="100%" stop-color="#5e0a16"/>
      </radialGradient>
    </defs>
    <!-- irregular wax blob -->
    <path d="M128,28 C160,30 198,38 212,72 C232,112 220,150 198,180 C184,206 154,222 128,224 C100,222 72,206 60,182 C36,150 22,112 44,72 C58,40 96,30 128,28 Z" fill="url(#wax)" stroke="#3a060e" stroke-width="2"/>
    <!-- embossed heart -->
    <path d="M128,178 C112,158 78,140 78,114 C78,98 92,90 106,98 C114,102 121,110 128,120 C135,110 142,102 150,98 C164,90 178,98 178,114 C178,140 144,158 128,178 Z" fill="#7a0c1a" stroke="#3a060e" stroke-width="1.2"/>
    <ellipse cx="100" cy="106" rx="6" ry="3" fill="#ff8090" opacity="0.5"/>
    <!-- shine on wax -->
    <ellipse cx="92" cy="78" rx="22" ry="8" fill="#fff" opacity="0.35" transform="rotate(-30 92 78)"/>
  </svg>`,

  // 12 — Cherry pair
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
    <defs>
      <radialGradient id="cherry" cx="32%" cy="30%">
        <stop offset="0%" stop-color="#ff5566"/>
        <stop offset="55%" stop-color="#c2222e"/>
        <stop offset="100%" stop-color="#5e0a12"/>
      </radialGradient>
    </defs>
    <!-- stems -->
    <path d="M88,180 C84,140 110,90 130,54" fill="none" stroke="#5b3a18" stroke-width="4" stroke-linecap="round"/>
    <path d="M168,180 C172,140 150,100 130,54" fill="none" stroke="#5b3a18" stroke-width="4" stroke-linecap="round"/>
    <!-- leaf -->
    <path d="M130,54 C150,42 178,52 188,76 C172,76 152,72 130,54 Z" fill="#5e8c4a" stroke="#2e4a26" stroke-width="1.5"/>
    <line x1="148" y1="62" x2="180" y2="74" stroke="#2e4a26" stroke-width="1"/>
    <!-- left cherry -->
    <circle cx="88" cy="200" r="38" fill="url(#cherry)" stroke="#3a060e" stroke-width="2"/>
    <ellipse cx="74" cy="184" rx="12" ry="6" fill="#fff" opacity="0.55" transform="rotate(-25 74 184)"/>
    <!-- right cherry -->
    <circle cx="168" cy="200" r="38" fill="url(#cherry)" stroke="#3a060e" stroke-width="2"/>
    <ellipse cx="154" cy="184" rx="12" ry="6" fill="#fff" opacity="0.55" transform="rotate(-25 154 184)"/>
  </svg>`,

  // 13 — Pink butterfly
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
    <defs>
      <linearGradient id="bw1" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ffd6e0"/>
        <stop offset="100%" stop-color="#e57291"/>
      </linearGradient>
    </defs>
    <!-- left wings -->
    <path d="M128,128 C90,70 36,76 28,118 C32,148 70,156 128,128 Z" fill="url(#bw1)" stroke="#a8395a" stroke-width="1.5"/>
    <path d="M128,128 C90,178 40,200 30,166 C36,142 80,140 128,128 Z" fill="url(#bw1)" stroke="#a8395a" stroke-width="1.5"/>
    <!-- right wings -->
    <path d="M128,128 C166,70 220,76 228,118 C224,148 186,156 128,128 Z" fill="url(#bw1)" stroke="#a8395a" stroke-width="1.5"/>
    <path d="M128,128 C166,178 216,200 226,166 C220,142 176,140 128,128 Z" fill="url(#bw1)" stroke="#a8395a" stroke-width="1.5"/>
    <!-- wing dots -->
    <g fill="#a8395a" opacity="0.5">
      <circle cx="68" cy="106" r="4"/>
      <circle cx="58" cy="160" r="3"/>
      <circle cx="188" cy="106" r="4"/>
      <circle cx="198" cy="160" r="3"/>
    </g>
    <!-- body -->
    <ellipse cx="128" cy="128" rx="6" ry="38" fill="#5b1a2a"/>
    <!-- antennae -->
    <path d="M128,90 C124,76 116,70 108,72" fill="none" stroke="#5b1a2a" stroke-width="1.5"/>
    <path d="M128,90 C132,76 140,70 148,72" fill="none" stroke="#5b1a2a" stroke-width="1.5"/>
    <circle cx="108" cy="72" r="2" fill="#5b1a2a"/>
    <circle cx="148" cy="72" r="2" fill="#5b1a2a"/>
  </svg>`,

  // 14 — Red butterfly
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
    <defs>
      <linearGradient id="bw2" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ff6b81"/>
        <stop offset="100%" stop-color="#a01428"/>
      </linearGradient>
    </defs>
    <path d="M128,128 C90,70 36,76 28,118 C32,148 70,156 128,128 Z" fill="url(#bw2)" stroke="#3a060e" stroke-width="1.5"/>
    <path d="M128,128 C90,178 40,200 30,166 C36,142 80,140 128,128 Z" fill="url(#bw2)" stroke="#3a060e" stroke-width="1.5"/>
    <path d="M128,128 C166,70 220,76 228,118 C224,148 186,156 128,128 Z" fill="url(#bw2)" stroke="#3a060e" stroke-width="1.5"/>
    <path d="M128,128 C166,178 216,200 226,166 C220,142 176,140 128,128 Z" fill="url(#bw2)" stroke="#3a060e" stroke-width="1.5"/>
    <g fill="#fff" opacity="0.7">
      <circle cx="68" cy="106" r="4"/>
      <circle cx="58" cy="160" r="3"/>
      <circle cx="188" cy="106" r="4"/>
      <circle cx="198" cy="160" r="3"/>
    </g>
    <ellipse cx="128" cy="128" rx="6" ry="38" fill="#1a0508"/>
    <path d="M128,90 C124,76 116,70 108,72" fill="none" stroke="#1a0508" stroke-width="1.5"/>
    <path d="M128,90 C132,76 140,70 148,72" fill="none" stroke="#1a0508" stroke-width="1.5"/>
    <circle cx="108" cy="72" r="2" fill="#1a0508"/>
    <circle cx="148" cy="72" r="2" fill="#1a0508"/>
  </svg>`,

  // 15 — "AMORE" red text card
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
    <defs>
      <linearGradient id="amorebg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#fde6c8"/>
        <stop offset="100%" stop-color="#f4cda0"/>
      </linearGradient>
    </defs>
    <rect x="40" y="44" width="176" height="168" rx="6" fill="url(#amorebg)" stroke="#8B6F5C" stroke-width="2"/>
    <text x="128" y="120" text-anchor="middle" font-family="Playfair Display, serif" font-weight="700" font-size="56" fill="#c92e5c" letter-spacing="2">AMORE</text>
    <text x="128" y="172" text-anchor="middle" font-family="Playfair Display, serif" font-style="italic" font-weight="500" font-size="38" fill="#a01428">mio</text>
    <!-- small heart decoration -->
    <path d="M128,200 C124,194 114,190 114,184 C114,180 118,178 122,180 C124,182 126,184 128,188 C130,184 132,182 134,180 C138,178 142,180 142,184 C142,190 132,194 128,200 Z" fill="#c92e5c"/>
  </svg>`,

  // 16 — Sparkle cluster (chrome)
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
    <defs>
      <linearGradient id="ch3" x1="50%" y1="0%" x2="50%" y2="100%">
        <stop offset="0%" stop-color="#fff"/>
        <stop offset="50%" stop-color="#bdbdbd"/>
        <stop offset="100%" stop-color="#5a5a5a"/>
      </linearGradient>
    </defs>
    <!-- big sparkle -->
    <path d="M128,38 L138,118 L218,128 L138,138 L128,218 L118,138 L38,128 L118,118 Z" fill="url(#ch3)" stroke="#525252" stroke-width="1.5"/>
    <!-- small sparkle top-right -->
    <path d="M210,40 L214,68 L242,72 L214,76 L210,104 L206,76 L178,72 L206,68 Z" fill="url(#ch3)" stroke="#525252" stroke-width="1"/>
    <!-- small sparkle bottom-left -->
    <path d="M50,180 L54,204 L78,208 L54,212 L50,236 L46,212 L22,208 L46,204 Z" fill="url(#ch3)" stroke="#525252" stroke-width="1"/>
  </svg>`,

  // 17 — Mini polaroid frame
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
    <rect x="44" y="40" width="168" height="200" rx="3" fill="#fff" stroke="#c5b9a8" stroke-width="2"/>
    <rect x="60" y="56" width="136" height="136" fill="#1a1410"/>
    <!-- film noise inside -->
    <g fill="#3a2e26" opacity="0.5">
      <circle cx="100" cy="100" r="20"/>
      <ellipse cx="128" cy="160" rx="50" ry="14"/>
    </g>
    <text x="128" y="222" text-anchor="middle" font-family="Caveat, cursive" font-weight="700" font-size="22" fill="#8B6F5C">us, today</text>
    <!-- subtle tape corner -->
    <rect x="32" y="32" width="44" height="14" fill="#fef3e2" opacity="0.85" stroke="#c5b9a8" stroke-width="0.5" transform="rotate(-15 54 39)"/>
  </svg>`,

  // 18 — Filmstrip
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
    <rect x="64" y="20" width="128" height="216" rx="3" fill="#1a1410"/>
    ${Array.from({ length: 12 }, (_, i) => `<rect x="72" y="${28 + i * 17}" width="10" height="9" rx="2" fill="#FEF3E2"/><rect x="174" y="${28 + i * 17}" width="10" height="9" rx="2" fill="#FEF3E2"/>`).join('')}
    ${[40, 90, 140, 190].map((y) => `<rect x="92" y="${y}" width="72" height="40" rx="1" fill="#fef3e2" opacity="0.85"/><circle cx="128" cy="${y + 14}" r="6" fill="#8B6F5C" opacity="0.4"/><ellipse cx="128" cy="${y + 30}" rx="14" ry="5" fill="#8B6F5C" opacity="0.4"/>`).join('')}
    <text x="128" y="14" text-anchor="middle" font-family="Inter, sans-serif" font-size="7" fill="#c92e5c">12A</text>
  </svg>`,

  // 19 — Heart postage stamp
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
    <defs>
      <pattern id="perf" x="0" y="0" width="14" height="14" patternUnits="userSpaceOnUse">
        <circle cx="7" cy="7" r="4" fill="#fef3e2"/>
      </pattern>
    </defs>
    <!-- stamp body -->
    <rect x="36" y="36" width="184" height="184" rx="2" fill="#f8d7d8"/>
    <!-- perforated border (mask circles around the edges) -->
    <g fill="#fef3e2">
      ${Array.from({ length: 14 }, (_, i) => `<circle cx="${36 + i * 13}" cy="36" r="6"/>`).join('')}
      ${Array.from({ length: 14 }, (_, i) => `<circle cx="${36 + i * 13}" cy="220" r="6"/>`).join('')}
      ${Array.from({ length: 14 }, (_, i) => `<circle cx="36" cy="${36 + i * 13}" r="6"/>`).join('')}
      ${Array.from({ length: 14 }, (_, i) => `<circle cx="220" cy="${36 + i * 13}" r="6"/>`).join('')}
    </g>
    <!-- inner border -->
    <rect x="56" y="56" width="144" height="144" fill="none" stroke="#a8395a" stroke-width="1.5" stroke-dasharray="2 3"/>
    <!-- heart -->
    <path d="M128,178 C108,156 68,134 68,102 C68,86 84,76 100,86 C112,92 122,104 128,114 C134,104 144,92 156,86 C172,76 188,86 188,102 C188,134 148,156 128,178 Z" fill="#c92e5c" stroke="#7a0c20" stroke-width="2"/>
    <!-- price -->
    <text x="60" y="206" font-family="Inter, sans-serif" font-weight="700" font-size="14" fill="#a8395a">5¢</text>
    <!-- postmark stamp lines -->
    <g stroke="#5b1a2a" stroke-width="1" opacity="0.4">
      <line x1="44" y1="60" x2="76" y2="48"/>
      <line x1="46" y1="68" x2="78" y2="56"/>
    </g>
  </svg>`,

  // 20 — Ribbon banner "love"
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
    <defs>
      <linearGradient id="rib" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#e63946"/>
        <stop offset="100%" stop-color="#8a0e22"/>
      </linearGradient>
    </defs>
    <!-- ribbon body -->
    <path d="M28,108 L228,108 L218,128 L228,148 L28,148 L38,128 Z" fill="url(#rib)" stroke="#3a060e" stroke-width="2"/>
    <!-- left swallowtail -->
    <path d="M28,98 L8,108 L20,128 L8,148 L28,158 L38,148 L28,128 L38,108 Z" fill="#7a0c20" stroke="#3a060e" stroke-width="2"/>
    <!-- right swallowtail -->
    <path d="M228,98 L248,108 L236,128 L248,148 L228,158 L218,148 L228,128 L218,108 Z" fill="#7a0c20" stroke="#3a060e" stroke-width="2"/>
    <!-- text -->
    <text x="128" y="138" text-anchor="middle" font-family="Playfair Display, serif" font-style="italic" font-weight="700" font-size="32" fill="#fef3e2" letter-spacing="2">love</text>
    <!-- highlight -->
    <rect x="40" y="113" width="180" height="3" fill="#fff" opacity="0.4"/>
  </svg>`,
]

stickers.forEach((svg, i) => {
  const idx = String(i + 1).padStart(2, '0')
  // konva via <img> needs explicit pixel dimensions; inject them
  const fixed = svg.replace(
    'viewBox="0 0 256 256"',
    'width="256" height="256" viewBox="0 0 256 256"',
  )
  writeFileSync(join(STICKER_DIR, `sticker-${idx}.svg`), fixed.trim())
})
console.log(`Wrote ${stickers.length} SVG stickers to ${STICKER_DIR}`)

// =================== GRAIN PNG ===================
function crc32(buf) {
  let c
  const table = []
  for (let n = 0; n < 256; n++) {
    c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    table[n] = c >>> 0
  }
  let crc = 0xffffffff
  for (let i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}
function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length, 0)
  const typeBuf = Buffer.from(type, 'ascii')
  const crcBuf = Buffer.alloc(4)
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0)
  return Buffer.concat([len, typeBuf, data, crcBuf])
}
function encodePNG(width, height, rgba) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr.writeUInt8(8, 8)
  ihdr.writeUInt8(6, 9)
  const stride = width * 4
  const raw = Buffer.alloc((stride + 1) * height)
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, y * stride + stride)
  }
  const idat = deflateSync(raw)
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))])
}

const G = 1024
const grain = Buffer.alloc(G * G * 4)
for (let y = 0; y < G; y++) {
  for (let x = 0; x < G; x++) {
    const v = Math.floor(Math.random() * 256)
    const i = (y * G + x) * 4
    grain[i] = v
    grain[i + 1] = v
    grain[i + 2] = v
    grain[i + 3] = 255
  }
}
writeFileSync(join(PUBLIC, 'grain.png'), encodePNG(G, G, grain))
console.log(`Wrote grain.png (${G}x${G}) to ${PUBLIC}`)
