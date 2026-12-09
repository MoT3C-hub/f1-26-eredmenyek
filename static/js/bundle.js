// --- js/format.js ---
// Formázók, színek, gumi jelvények – közös segédfüggvények
const TEAM_COLORS = {
  'Mercedes': '#27F4D2',
  'Ferrari': '#E8002D',
  'Red Bull Racing': '#3671C6',
  'Williams': '#64C4FF',
  'Aston Martin': '#229971',
  'Alpine': '#FF87BC',
  'Racing Bulls': '#6692FF',
  'RB': '#6692FF',
  'Haas': '#B6BABD',
  'McLaren': '#FF8000',
  'Audi': '#C1272D',
  'Sauber': '#52E252',
  'Cadillac': '#D4AF37',
};
function teamColor(name) {
  if (TEAM_COLORS[name]) return TEAM_COLORS[name];
  let h = 0;
  for (const ch of String(name)) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return `hsl(${h} 70% 60%)`;
}

// Vizuális gumikeverék ID → megjelenés
const TYRES = {
  16: { short: 'S', name: 'Lágy', color: '#ef4444', text: '#fff' },
  17: { short: 'M', name: 'Közepes', color: '#facc15', text: '#111' },
  18: { short: 'H', name: 'Kemény', color: '#f1f5f9', text: '#111' },
  7:  { short: 'I', name: 'Intermedier', color: '#22c55e', text: '#04140a' },
  8:  { short: 'W', name: 'Esős', color: '#3b82f6', text: '#fff' },
  15: { short: 'W', name: 'Esős', color: '#3b82f6', text: '#fff' },
  19: { short: 'SS', name: 'Szuperlágy', color: '#c026d3', text: '#fff' },
  20: { short: 'S', name: 'Lágy', color: '#ef4444', text: '#fff' },
  21: { short: 'M', name: 'Közepes', color: '#facc15', text: '#111' },
  22: { short: 'H', name: 'Kemény', color: '#f1f5f9', text: '#111' },
};
function tyreInfo(visual) {
  return TYRES[visual] || { short: '?', name: `Ismeretlen (${visual})`, color: '#64748b', text: '#fff' };
}
function tyreBadge(stint, size = 'sm') {
  const t = tyreInfo(stint.compound_visual);
  const actual = stint.compound_actual_name ? ` (${stint.compound_actual_name})` : '';
  const laps = stint.start_lap ? ` · ${stint.start_lap}–${stint.end_lap}. kör` : '';
  return `<span class="tyre tyre-${size}" style="color:${t.color}" title="${esc(t.name + actual + laps)}">${t.short}</span>`;
}
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/** ms → "1:23.456" */
function fmtLap(ms) {
  if (!ms || ms <= 0) return '—';
  const m = Math.floor(ms / 60000);
  const s = (ms % 60000) / 1000;
  return `${m}:${s.toFixed(3).padStart(6, '0')}`;
}

/** szektoridő ms → "28.123" (perc felett "1:02.345") */
function fmtSector(ms) {
  if (!ms || ms <= 0) return '—';
  return ms < 60000 ? (ms / 1000).toFixed(3) : fmtLap(ms);
}

/** másodperc → "1:23:45.678" */
function fmtRaceTime(sec) {
  if (!sec || sec <= 0) return '—';
  const totalMs = Math.round(sec * 1000);
  const h = Math.floor(totalMs / 3600000);
  const m = Math.floor((totalMs % 3600000) / 60000);
  const s = ((totalMs % 60000) / 1000).toFixed(3).padStart(6, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

/** hátrány másodpercben → "+12.345" / "+1:02.345" */
function fmtGap(sec) {
  if (sec == null || !isFinite(sec)) return '—';
  const ms = Math.round(sec * 1000);
  return '+' + (ms < 60000 ? (ms / 1000).toFixed(3) : fmtLap(ms));
}

const dateFmt = new Intl.DateTimeFormat('hu-HU', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
function fmtDate(iso) {
  const d = new Date(iso);
  return isNaN(d) ? '—' : dateFmt.format(d);
}
const WEATHER_ICONS = { 0: '☀️', 1: '🌤️', 2: '☁️', 3: '🌦️', 4: '🌧️', 5: '⛈️' };
const STATUS_FINISHED = 3;
const RACE_SESSION_TYPES = new Set([15, 16, 17]);
const QUALI_SESSION_TYPES = new Set([5, 6, 7, 8, 9, 10, 11, 12, 13, 14]);
function isRaceSession(sessionType) {
  return RACE_SESSION_TYPES.has(Number(sessionType));
}
function isQualiSession(sessionType) {
  return QUALI_SESSION_TYPES.has(Number(sessionType));
}
const DEFAULT_LEAGUE_GROUPS = ['Elit', 'Akadémia', 'SportFröcs', 'Veterán'];

const GROUP_PALETTE = [
  { bg: 'bg-amber-500/15', text: 'text-amber-300', border: 'border-amber-400/30', hex: '#f59e0b' },
  { bg: 'bg-sky-500/15', text: 'text-sky-300', border: 'border-sky-400/30', hex: '#38bdf8' },
  { bg: 'bg-emerald-500/15', text: 'text-emerald-300', border: 'border-emerald-400/30', hex: '#34d399' },
  { bg: 'bg-violet-500/15', text: 'text-violet-300', border: 'border-violet-400/30', hex: '#a78bfa' },
  { bg: 'bg-rose-500/15', text: 'text-rose-300', border: 'border-rose-400/30', hex: '#fb7185' },
  { bg: 'bg-cyan-500/15', text: 'text-cyan-300', border: 'border-cyan-400/30', hex: '#22d3ee' },
];
function getLeagueGroups() {
  return Array.isArray(window.__LEAGUE_GROUPS__) && window.__LEAGUE_GROUPS__.length
    ? window.__LEAGUE_GROUPS__
    : DEFAULT_LEAGUE_GROUPS;
}
function groupColor(group) {
  const idx = getLeagueGroups().indexOf(group);
  if (idx >= 0) return GROUP_PALETTE[idx % GROUP_PALETTE.length];
  return { bg: 'bg-slate-700/60', text: 'text-slate-200', border: 'border-white/10', hex: '#94a3b8' };
}
function groupSlug(group) {
  const idx = getLeagueGroups().indexOf(group);
  return idx >= 0 ? String(idx + 1) : '';
}
function groupFromSlug(slug) {
  const idx = Number(slug) - 1;
  const groups = getLeagueGroups();
  return Number.isInteger(idx) && idx >= 0 && idx < groups.length ? groups[idx] : '';
}
function groupBadge(group) {
  if (!group) return '';
  const st = groupColor(group);
  return `<span class="px-1.5 py-0.5 rounded border font-bold uppercase tracking-wider text-[10px] ${st.bg} ${st.text} ${st.border}">${esc(group)}</span>`;
}
function statusLabel(d) {
  switch (d.result_status) {
    case 3: return 'Célba ért';
    case 4: return 'Kiesett';
    case 5: return 'Kizárva';
    case 6: return 'Nem klasszifikált';
    case 7: return 'Kiesett';
    default: return d.result_status_name || '—';
  }
}
function stopwatchIcon(cls = 'w-4 h-4') {
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="14" r="8"/><path d="M12 10v4l2.5 2"/><path d="M9 2h6"/><path d="M12 2v4"/></svg>`;
}
function emptyState(title, text) {
  return `<div class="panel p-10 text-center"><div class="text-4xl mb-3">🏁</div>
    <div class="text-lg font-bold text-white">${esc(title)}</div>
    <div class="text-slate-400 mt-1">${text}</div></div>`;
}
const COUNTRY_FLAGS = {
  AU: `<svg class="__CLS__ rounded-[2px] shrink-0 border border-white/15" viewBox="0 0 20 14"><rect width="20" height="14" fill="#012169"/><path d="M0 0h10v7H0z" fill="#012169"/><path d="M0 0l10 7M10 0L0 7" stroke="#fff" stroke-width="1.2"/><path d="M5 0v7M0 3.5h10" stroke="#fff" stroke-width="2"/><path d="M5 0v7M0 3.5h10" stroke="#C8102E" stroke-width="1.1"/><circle cx="15" cy="4" r="1" fill="#fff"/><circle cx="16.5" cy="8.5" r="0.9" fill="#fff"/><circle cx="13.5" cy="10" r="0.9" fill="#fff"/><circle cx="5" cy="10.5" r="1.3" fill="#fff"/></svg>`,
  CN: `<svg class="__CLS__ rounded-[2px] shrink-0 border border-white/15" viewBox="0 0 20 14"><rect width="20" height="14" fill="#DE2910"/><circle cx="4.5" cy="4.2" r="1.8" fill="#FFDE00"/><circle cx="8.2" cy="2.2" r="0.6" fill="#FFDE00"/><circle cx="9.2" cy="3.8" r="0.6" fill="#FFDE00"/><circle cx="8.8" cy="5.7" r="0.6" fill="#FFDE00"/><circle cx="7.4" cy="6.8" r="0.6" fill="#FFDE00"/></svg>`,
  JP: `<svg class="__CLS__ rounded-[2px] shrink-0 border border-white/15" viewBox="0 0 20 14"><rect width="20" height="14" fill="#fff"/><circle cx="10" cy="7" r="3.6" fill="#BC002D"/></svg>`,
  BH: `<svg class="__CLS__ rounded-[2px] shrink-0 border border-white/15" viewBox="0 0 20 14"><rect width="20" height="14" fill="#CE1126"/><path d="M0 0h5.5l2 1.75-2 1.75 2 1.75-2 1.75 2 1.75-2 1.75 2 1.75L5.5 14H0z" fill="#fff"/></svg>`,
  SA: `<svg class="__CLS__ rounded-[2px] shrink-0 border border-white/15" viewBox="0 0 20 14"><rect width="20" height="14" fill="#006C35"/><rect x="4" y="4.2" width="12" height="2" rx="1" fill="#fff"/><rect x="5" y="8.8" width="10" height="1.2" rx="0.6" fill="#fff"/></svg>`,
  US: `<svg class="__CLS__ rounded-[2px] shrink-0 border border-white/15" viewBox="0 0 20 14"><rect width="20" height="14" fill="#B22234"/><path d="M0 3h20M0 6h20M0 9h20M0 12h20" stroke="#fff" stroke-width="1.2"/><rect width="9" height="7.5" fill="#3C3B6E"/><circle cx="2.5" cy="2.2" r="0.6" fill="#fff"/><circle cx="5" cy="2.2" r="0.6" fill="#fff"/><circle cx="7" cy="2.2" r="0.6" fill="#fff"/><circle cx="3.7" cy="4.2" r="0.6" fill="#fff"/><circle cx="6.2" cy="4.2" r="0.6" fill="#fff"/><circle cx="2.5" cy="5.8" r="0.6" fill="#fff"/><circle cx="5" cy="5.8" r="0.6" fill="#fff"/><circle cx="7" cy="5.8" r="0.6" fill="#fff"/></svg>`,
  IT: `<svg class="__CLS__ rounded-[2px] shrink-0 border border-white/15" viewBox="0 0 20 14"><rect width="6.7" height="14" fill="#009246"/><rect x="6.7" width="6.6" height="14" fill="#fff"/><rect x="13.3" width="6.7" height="14" fill="#CE2B37"/></svg>`,
  MC: `<svg class="__CLS__ rounded-[2px] shrink-0 border border-white/15" viewBox="0 0 20 14"><rect width="20" height="7" fill="#CE1126"/><rect y="7" width="20" height="7" fill="#fff"/></svg>`,
  ES: `<svg class="__CLS__ rounded-[2px] shrink-0 border border-white/15" viewBox="0 0 20 14"><rect width="20" height="14" fill="#AA151B"/><rect y="3.5" width="20" height="7" fill="#F1BF00"/><circle cx="6" cy="7" r="1.4" fill="#AA151B"/></svg>`,
  CA: `<svg class="__CLS__ rounded-[2px] shrink-0 border border-white/15" viewBox="0 0 20 14"><rect width="5" height="14" fill="#D80621"/><rect x="5" width="10" height="14" fill="#fff"/><rect x="15" width="5" height="14" fill="#D80621"/><path d="M10 3.2l1.1 2.2 1.9-.4-.7 1.8 1.3.9-2.2.8.2 1.8-1.6-.6-1.6.6.2-1.8-2.2-.8 1.3-.9-.7-1.8 1.9.4z" fill="#D80621"/></svg>`,
  AT: `<svg class="__CLS__ rounded-[2px] shrink-0 border border-white/15" viewBox="0 0 20 14"><rect width="20" height="14" fill="#ED2939"/><rect y="4.7" width="20" height="4.6" fill="#fff"/></svg>`,
  GB: `<svg class="__CLS__ rounded-[2px] shrink-0 border border-white/15" viewBox="0 0 20 14"><rect width="20" height="14" fill="#012169"/><path d="M0 0l20 14M20 0L0 14" stroke="#fff" stroke-width="2.4"/><path d="M0 0l20 14M20 0L0 14" stroke="#C8102E" stroke-width="1.2"/><path d="M10 0v14M0 7h20" stroke="#fff" stroke-width="4"/><path d="M10 0v14M0 7h20" stroke="#C8102E" stroke-width="2.2"/></svg>`,
  BE: `<svg class="__CLS__ rounded-[2px] shrink-0 border border-white/15" viewBox="0 0 20 14"><rect width="6.7" height="14" fill="#111"/><rect x="6.7" width="6.6" height="14" fill="#FAE042"/><rect x="13.3" width="6.7" height="14" fill="#ED2939"/></svg>`,
  HU: `<svg class="__CLS__ rounded-[2px] shrink-0 border border-white/15" viewBox="0 0 20 14"><rect width="20" height="4.7" fill="#CE2939"/><rect y="4.7" width="20" height="4.6" fill="#fff"/><rect y="9.3" width="20" height="4.7" fill="#477050"/></svg>`,
  NL: `<svg class="__CLS__ rounded-[2px] shrink-0 border border-white/15" viewBox="0 0 20 14"><rect width="20" height="4.7" fill="#AE1C28"/><rect y="4.7" width="20" height="4.6" fill="#fff"/><rect y="9.3" width="20" height="4.7" fill="#21468B"/></svg>`,
  AZ: `<svg class="__CLS__ rounded-[2px] shrink-0 border border-white/15" viewBox="0 0 20 14"><rect width="20" height="4.7" fill="#00B5E2"/><rect y="4.7" width="20" height="4.6" fill="#EF3340"/><rect y="9.3" width="20" height="4.7" fill="#509E2F"/><circle cx="9.6" cy="7" r="1.4" fill="#fff"/><circle cx="10.2" cy="7" r="1.1" fill="#EF3340"/></svg>`,
  SG: `<svg class="__CLS__ rounded-[2px] shrink-0 border border-white/15" viewBox="0 0 20 14"><rect width="20" height="7" fill="#EF3340"/><rect y="7" width="20" height="7" fill="#fff"/><circle cx="4.5" cy="3.5" r="1.8" fill="#fff"/><circle cx="5.3" cy="3.5" r="1.5" fill="#EF3340"/><circle cx="7" cy="2.6" r="0.5" fill="#fff"/><circle cx="7.6" cy="4.2" r="0.5" fill="#fff"/><circle cx="6.2" cy="4.8" r="0.5" fill="#fff"/></svg>`,
  MX: `<svg class="__CLS__ rounded-[2px] shrink-0 border border-white/15" viewBox="0 0 20 14"><rect width="6.7" height="14" fill="#006847"/><rect x="6.7" width="6.6" height="14" fill="#fff"/><rect x="13.3" width="6.7" height="14" fill="#CE1126"/><circle cx="10" cy="7" r="1.4" fill="#8B5A2B"/></svg>`,
  BR: `<svg class="__CLS__ rounded-[2px] shrink-0 border border-white/15" viewBox="0 0 20 14"><rect width="20" height="14" fill="#009C3B"/><polygon points="10,2 17.5,7 10,12 2.5,7" fill="#FFDF00"/><circle cx="10" cy="7" r="2.6" fill="#002776"/></svg>`,
  QA: `<svg class="__CLS__ rounded-[2px] shrink-0 border border-white/15" viewBox="0 0 20 14"><rect width="20" height="14" fill="#8D1B3D"/><path d="M0 0h5.5l1.8 1.75-1.8 1.75 1.8 1.75-1.8 1.75 1.8 1.75-1.8 1.75 1.8 1.75L5.5 14H0z" fill="#fff"/></svg>`,
  AE: `<svg class="__CLS__ rounded-[2px] shrink-0 border border-white/15" viewBox="0 0 20 14"><rect width="5" height="14" fill="#FF0000"/><rect x="5" width="15" height="4.7" fill="#00732F"/><rect x="5" y="4.7" width="15" height="4.6" fill="#fff"/><rect x="5" y="9.3" width="15" height="4.7" fill="#111"/></svg>`,
};
function flagSvg(code, cls = 'w-5 h-3.5') {
  const key = String(code || '').trim().toUpperCase();
  const tpl = COUNTRY_FLAGS[key];
  return tpl ? tpl.replace('__CLS__', cls) : '';
}
const SEASON_TITLE = '21. szezon 2026';
const DEFAULT_CALENDAR = [
  { slug: 'melbourne',   round: 1,  date: '2026-07-29', country: 'Ausztrália',     circuit: 'Melbourne',         label: 'Ausztrália — Melbourne',           track_id: 0,  flag: 'AU' },
  { slug: 'shanghai',    round: 2,  date: '2026-08-05', country: 'Kína',           circuit: 'Sanghaj',           label: 'Kína — Sanghaj',                   track_id: 2,  flag: 'CN' },
  { slug: 'suzuka',      round: 3,  date: '2026-08-12', country: 'Japán',          circuit: 'Suzuka',            label: 'Japán — Suzuka',                   track_id: 13, flag: 'JP' },
  { slug: 'bahrain',     round: 4,  date: '2026-08-26', country: 'Bahrein',        circuit: 'Szahír',            label: 'Bahrein — Szahír',                 track_id: 3,  flag: 'BH' },
  { slug: 'jeddah',      round: 5,  date: '2026-09-02', country: 'Szaúd-Arábia',   circuit: 'Dzsidda',           label: 'Szaúd-Arábia — Dzsidda',           track_id: 29, flag: 'SA' },
  { slug: 'miami',       round: 6,  date: '2026-09-09', country: 'USA',            circuit: 'Miami',             label: 'Miami — Miami',                    track_id: 30, flag: 'US' },
  { slug: 'imola',       round: 7,  date: '2026-09-16', country: 'Olaszország',    circuit: 'Imola',             label: 'Emilia-Romagna — Imola',           track_id: 27, flag: 'IT' },
  { slug: 'monaco',      round: 8,  date: '2026-09-23', country: 'Monaco',         circuit: 'Monaco',            label: 'Monaco — Monaco',                  track_id: 5,  flag: 'MC' },
  { slug: 'barcelona',   round: 9,  date: '2026-09-30', country: 'Spanyolország',  circuit: 'Barcelona',         label: 'Spanyolország — Barcelona',        track_id: 4,  flag: 'ES' },
  { slug: 'montreal',    round: 10, date: '2026-10-07', country: 'Kanada',         circuit: 'Montréal',          label: 'Kanada — Montréal',                track_id: 6,  flag: 'CA' },
  { slug: 'austria',     round: 11, date: '2026-10-14', country: 'Ausztria',       circuit: 'Red Bull Ring',     label: 'Ausztria — Red Bull Ring',         track_id: 17, flag: 'AT' },
  { slug: 'silverstone', round: 12, date: '2026-11-04', country: 'Nagy-Britannia', circuit: 'Silverstone',       label: 'Nagy-Britannia — Silverstone',     track_id: 7,  flag: 'GB' },
  { slug: 'spa',         round: 13, date: '2026-11-11', country: 'Belgium',        circuit: 'Spa-Francorchamps', label: 'Belgium — Spa-Francorchamps',      track_id: 10, flag: 'BE' },
  { slug: 'hungaroring', round: 14, date: '2026-11-18', country: 'Magyarország',   circuit: 'Hungaroring',       label: 'Magyarország — Hungaroring',       track_id: 9,  flag: 'HU' },
  { slug: 'zandvoort',   round: 15, date: '2026-11-25', country: 'Hollandia',      circuit: 'Zandvoort',         label: 'Hollandia — Zandvoort',            track_id: 26, flag: 'NL' },
  { slug: 'monza',       round: 16, date: '2026-12-02', country: 'Olaszország',    circuit: 'Monza',             label: 'Olaszország — Monza',              track_id: 11, flag: 'IT' },
  { slug: 'baku',        round: 17, date: '2026-12-09', country: 'Azerbajdzsán',   circuit: 'Baku',              label: 'Azerbajdzsán — Baku',              track_id: 20, flag: 'AZ' },
  { slug: 'singapore',   round: 18, date: '2026-12-16', country: 'Szingapúr',      circuit: 'Marina Bay',        label: 'Szingapúr — Marina Bay',           track_id: 12, flag: 'SG' },
  { slug: 'madrid',      round: 19, date: '2027-01-06', country: 'Madrid',         circuit: 'Madrid',            label: 'Madrid — Madrid',                  track_id: 42, flag: 'ES' },
  { slug: 'austin',      round: 20, date: '2027-01-13', country: 'USA',            circuit: 'Austin',            label: 'USA — Austin',                     track_id: 15, flag: 'US' },
  { slug: 'mexico',      round: 21, date: '2027-01-20', country: 'Mexikó',         circuit: 'Mexikóváros',       label: 'Mexikó — Mexikóváros',             track_id: 19, flag: 'MX' },
  { slug: 'interlagos',  round: 22, date: '2027-01-27', country: 'Brazília',       circuit: 'Interlagos',        label: 'Brazília — Interlagos',            track_id: 16, flag: 'BR' },
  { slug: 'las-vegas',   round: 23, date: '2027-02-03', country: 'Las Vegas',      circuit: 'Las Vegas',         label: 'Las Vegas — Las Vegas',            track_id: 31, flag: 'US' },
  { slug: 'qatar',       round: 24, date: '2027-02-10', country: 'Katar',          circuit: 'Lusail',            label: 'Katar — Lusail',                   track_id: 32, flag: 'QA' },
  { slug: 'abu-dhabi',   round: 25, date: '2027-02-17', country: 'Abu-Dzabi',      circuit: 'Yas Marina',        label: 'Abu-Dzabi — Yas Marina',           track_id: 14, flag: 'AE' },
];
function getCalendar() {
  return Array.isArray(window.__CALENDAR__) && window.__CALENDAR__.length
    ? window.__CALENDAR__
    : DEFAULT_CALENDAR;
}
function calendarBySlug(slug) {
  return getCalendar().find((c) => c.slug === slug) || null;
}
function calendarForTrackId(trackId) {
  const tid = Number(trackId);
  return getCalendar().find((c) => Number(c.track_id) === tid) || null;
}
function fmtLocalDateIso(dt = new Date()) {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
function calendarRoundWeekRange(isoDate) {
  const parts = String(isoDate || '').split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return null;
  const [y, m, d] = parts;
  const dt = new Date(y, m - 1, d);
  if (isNaN(dt.getTime())) return null;
  const dowMon0 = (dt.getDay() + 6) % 7; // 0 = hétfő .. 6 = vasárnap
  const monday = new Date(y, m - 1, d - dowMon0);
  const sunday = new Date(y, m - 1, d - dowMon0 + 6);
  return {
    mondayIso: fmtLocalDateIso(monday),
    sundayIso: fmtLocalDateIso(sunday),
  };
}
function getCurrentCalendarRound(calendar = getCalendar(), now = new Date()) {
  const list = Array.isArray(calendar) ? calendar : [];
  if (!list.length) return null;
  const todayIso = typeof now === 'string' ? now.slice(0, 10) : fmtLocalDateIso(now);
  for (const c of list) {
    const range = calendarRoundWeekRange(c.date);
    if (range && todayIso <= range.sundayIso) {
      return c;
    }
  }
  return list[list.length - 1];
}
function fmtCalendarDate(isoDate) {
  const parts = String(isoDate || '').split('-');
  return parts.length === 3 ? `${parts[1]}.${parts[2]}.` : String(isoDate || '');
}
function fmtCalendarDateFull(isoDate) {
  const parts = String(isoDate || '').split('-');
  return parts.length === 3 ? `${parts[0]}.${parts[1]}.${parts[2]}.` : String(isoDate || '');
}
function raceDisplayTitle(r) {
  const custom = (r?.custom_title || '').trim();
  if (custom) return custom;
  return r?.track_name || r?.session?.track_name || 'Ismeretlen futam';
}
function hasRedundantTrackSubtitle(customTitle, trackName, roundObj) {
  const ct = (customTitle || '').trim().toLowerCase();
  if (!ct) return true;
  const circuit = (roundObj?.circuit || '').trim().toLowerCase();
  if (circuit && ct.includes(circuit)) return true;
  const shortTrack = String(trackName || '').split('(')[0].trim().toLowerCase();
  return Boolean(shortTrack && ct.includes(shortTrack));
}
function isPracticeWeekend(entry) {
  const r = entry?.primary || entry;
  if (!r) return false;
  if (r.is_simulated) return true;
  const t = Number(r.session_type || 0);
  if (t >= 1 && t <= 4) return true;
  const text = `${r.custom_title || ''} ${r.session_type_name || ''}`;
  return /gyakorl|teszt|edz[eé]s|practice|test/i.test(text);
}

function fmtNormWeekendTitle(title) {
  return String(title || '')
    .trim()
    .toLowerCase()
    .replace(/\s*[–—-]\s*(?:[eé]les\s+futam|futam|sprint(?:\s*\(futam\s*2\))?|r[oö]vid\s+id[oő]m[eé]r[oő]|id[oő]m[eé]r[oő]|short\s+qualifying|qualifying|race)\s*$/i, '')
    .trim();
}
function groupRaceWeekends(races) {
  const raceEntries = [];
  const qualis = [];
  const others = [];

  for (const r of races || []) {
    if (isRaceSession(r.session_type)) {
      raceEntries.push({ primary: r, attachedQualis: [], sortTime: r.recorded_at || '' });
    } else if (isQualiSession(r.session_type)) {
      qualis.push(r);
    } else {
      others.push(r);
    }
  }

  const standalone = [];
  for (const q of qualis) {
    const qt = Date.parse(q.recorded_at || '');
    const qGroup = (q.league_group || '').trim();
    const qSim = Boolean(q.is_simulated);
    const qTitle = fmtNormWeekendTitle(q.custom_title);

    let bestEntry = null;
    let bestScore = null;
    for (const entry of raceEntries) {
      const rr = entry.primary;
      if (Number(rr.track_id) !== Number(q.track_id)) continue;
      if ((rr.league_group || '').trim() !== qGroup) continue;
      if (Boolean(rr.is_simulated) !== qSim) continue;
      const rTitle = fmtNormWeekendTitle(rr.custom_title);
      if (qTitle && rTitle && qTitle !== rTitle) continue;
      const rt = Date.parse(rr.recorded_at || '');
      if (!isFinite(qt) || !isFinite(rt)) continue;
      const deltaMs = rt - qt;
      if (deltaMs < -2 * 3600 * 1000 || deltaMs > 12 * 3600 * 1000) continue;

      const score = [rr.laps_completed || 0, -Math.abs(deltaMs)];
      if (
        !bestScore
        || score[0] > bestScore[0]
        || (score[0] === bestScore[0] && score[1] > bestScore[1])
      ) {
        bestScore = score;
        bestEntry = entry;
      }
    }

    if (bestEntry) {
      bestEntry.attachedQualis.push(q);
    } else {
      standalone.push({ primary: q, sessions: [q], sortTime: q.recorded_at || '' });
    }
  }

  const out = raceEntries.map((entry) => {
    const qualisChrono = [...entry.attachedQualis].sort(
      (a, b) => Date.parse(a.recorded_at || '') - Date.parse(b.recorded_at || ''),
    );
    return {
      primary: entry.primary,
      sessions: [...qualisChrono, entry.primary],
      sortTime: entry.sortTime,
    };
  });

  for (const s of others) {
    standalone.push({ primary: s, sessions: [s], sortTime: s.recorded_at || '' });
  }

  return [...out, ...standalone].sort((a, b) => (b.sortTime || '').localeCompare(a.sortTime || ''));
}
function sessionTypeLabel(sessionType, sessionTypeName) {
  const raw = String(sessionTypeName || '').trim();
  if (Number(sessionType) === 8 || raw.toLowerCase() === 'rövid időmérő') {
    return 'Időmérő';
  }
  return raw || 'Szakasz';
}

/** Ezredmásodperc → "2.418 mp" (kerékcsere és bokszutca idő) */
function fmtPitStopMs(ms) {
  if (!ms || ms <= 0 || !isFinite(ms)) return '—';
  return `${(ms / 1000).toFixed(3)} mp`;
}
const DEFAULT_CHAMPIONSHIP = {
  version: 1,
  points_race: [34, 31, 29, 27, 25, 23, 21, 19, 17, 15, 13, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
  points_quali: [5, 4, 3, 2, 1],
  points_sprint: [8, 7, 6, 5, 4, 3, 2, 1],
  ballast_base_kg: 10,
  ballast_max_kg: 110,
  ballast_race: [18, 15, 13, 11, 9, 7, 5, 4, 3, 2],
  ballast_deduction_kg: 0,
  fastest_lap_point: 0,
  fastest_lap_top_n: 10,
  pole_point: 0,
  points_mode: 'configured',
  penalty_point_limit: 12,
  status_note: '',
  baseline_through_round: {},
  baseline_drivers: {},
  baseline_teams: {},
};
function getChampionshipConfig(override = null) {
  const raw = override || window.__CHAMPIONSHIP__ || {};
  return {
    ...DEFAULT_CHAMPIONSHIP,
    ...(raw && typeof raw === 'object' ? raw : {}),
    points_race: Array.isArray(raw?.points_race) && raw.points_race.length
      ? raw.points_race.map((n) => Number(n) || 0)
      : [...DEFAULT_CHAMPIONSHIP.points_race],
    points_quali: Array.isArray(raw?.points_quali)
      ? raw.points_quali.map((n) => Number(n) || 0)
      : [...DEFAULT_CHAMPIONSHIP.points_quali],
    points_sprint: Array.isArray(raw?.points_sprint) && raw.points_sprint.length
      ? raw.points_sprint.map((n) => Number(n) || 0)
      : [...DEFAULT_CHAMPIONSHIP.points_sprint],
    ballast_race: Array.isArray(raw?.ballast_race)
      ? raw.ballast_race.map((n) => Number(n) || 0)
      : [...DEFAULT_CHAMPIONSHIP.ballast_race],
    ballast_base_kg: raw?.ballast_base_kg != null
      ? Math.max(0, Number(raw.ballast_base_kg) || 0)
      : DEFAULT_CHAMPIONSHIP.ballast_base_kg,
    ballast_max_kg: raw?.ballast_max_kg != null
      ? Math.max(0, Number(raw.ballast_max_kg) || 0)
      : DEFAULT_CHAMPIONSHIP.ballast_max_kg,
    ballast_deduction_kg: raw?.ballast_deduction_kg != null
      ? Math.max(0, Number(raw.ballast_deduction_kg) || 0)
      : DEFAULT_CHAMPIONSHIP.ballast_deduction_kg,
    baseline_through_round: raw?.baseline_through_round && typeof raw.baseline_through_round === 'object'
      ? raw.baseline_through_round
      : {},
    baseline_drivers: raw?.baseline_drivers && typeof raw.baseline_drivers === 'object' ? raw.baseline_drivers : {},
    baseline_teams: raw?.baseline_teams && typeof raw.baseline_teams === 'object' ? raw.baseline_teams : {},
  };
}

// --- js/api.js ---
// REST API + statikus / beágyazott adat kliens

async function getJSON(url) {
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) {
    let detail = '';
    try { detail = (await res.json()).detail; } catch { /* nem JSON */ }
    throw new Error(typeof detail === 'string' && detail ? detail : `HTTP ${res.status}`);
  }
  return res.json();
}
const api = {
  listRaces: () => {
    if (window.__EMBEDDED_RACES__) {
      return Promise.resolve(window.__EMBEDDED_RACES__.list || []);
    }
    if (window.__STATIC_MODE__) {
      return getJSON(`./data/races.json?t=${Date.now()}`);
    }
    return getJSON('/api/v1/races');
  },
  getRace: (uid) => {
    const key = String(uid);
    if (window.__EMBEDDED_RACES__) {
      const detail = window.__EMBEDDED_RACES__.details?.[key];
      if (!detail) return Promise.reject(new Error('A futam nem található a beágyazott fájlban.'));
      return Promise.resolve(detail);
    }
    if (window.__STATIC_MODE__) {
      return getJSON(`./data/races/${encodeURIComponent(key)}.json?t=${Date.now()}`);
    }
    return getJSON(`/api/v1/races/${encodeURIComponent(key)}`);
  },
  getChampionship: async () => {
    if (window.__EMBEDDED_RACES__) {
      return window.__CHAMPIONSHIP__ || null;
    }
    if (window.__STATIC_MODE__) {
      try {
        const cfg = await getJSON(`./data/championship.json?t=${Date.now()}`);
        window.__CHAMPIONSHIP__ = cfg;
        return cfg;
      } catch {
        return window.__CHAMPIONSHIP__ || null;
      }
    }
    try {
      const meta = await getJSON('/api/v1/meta');
      if (meta?.league_groups) window.__LEAGUE_GROUPS__ = meta.league_groups;
      if (meta?.calendar) window.__CALENDAR__ = meta.calendar;
      if (meta?.championship) {
        window.__CHAMPIONSHIP__ = meta.championship;
        return meta.championship;
      }
    } catch { /* fallback */ }
    return window.__CHAMPIONSHIP__ || null;
  },
};

// --- js/analysis.js ---
// Származtatott adatok egy futamhoz: legjobb körök, szektorok, kiállások, szórás

const byPosition = (a, b) => (a.position || 999) - (b.position || 999) || a.car_index - b.car_index;
function stdev(values) {
  if (values.length < 2) return NaN;
  const mean = values.reduce((s, v) => s + v, 0) / values.length;
  return Math.sqrt(values.reduce((s, v) => s + (v - mean) ** 2, 0) / (values.length - 1));
}
function median(values) {
  if (!values.length) return NaN;
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
function stintForLap(driver, lap) {
  return driver.tyre_stints.find((s) => lap >= s.start_lap && lap <= s.end_lap) || null;
}

/** Kiugró kör: rajtkör, boksz be/ki kör vagy érvénytelen kör (időmérőn csak az érvénytelen kör) */
function isOutlierLap(driver, lap) {
  if (driver._isRace === false) return !lap.valid;
  return lap.lap === 1 || !lap.valid || driver._inLaps.has(lap.lap) || driver._outLaps.has(lap.lap);
}

/** Safety Car / VSC háttérsávok rajzolása Chart.js vonaldiagramokra. */
function createSafetyCarPlugin(periods = [], lapIndexOffset = -1) {
  const valid = (periods || []).filter((p) => p && p.start_lap >= 1);
  return {
    id: 'safetyCarBands',
    beforeDatasetsDraw(chart) {
      if (!valid.length) return;
      const { ctx, chartArea, scales } = chart;
      const xScale = scales?.x;
      if (!xScale || !chartArea) return;
      ctx.save();
      ctx.beginPath();
      ctx.rect(chartArea.left, chartArea.top, chartArea.right - chartArea.left, chartArea.bottom - chartArea.top);
      ctx.clip();

      for (const p of valid) {
        const startIdx = p.start_lap + lapIndexOffset;
        const endIdx = Math.max(startIdx, (p.end_lap || p.start_lap) + lapIndexOffset);
        const x1 = xScale.getPixelForValue(startIdx - 0.35);
        const x2 = xScale.getPixelForValue(endIdx + 0.35);
        const left = Math.max(chartArea.left, Math.min(x1, x2));
        const width = Math.max(4, Math.min(chartArea.right, Math.max(x1, x2)) - left);
        const isVsc = p.type === 'VSC';
        ctx.fillStyle = isVsc ? 'rgba(245, 158, 11, 0.11)' : 'rgba(250, 204, 21, 0.14)';
        ctx.fillRect(left, chartArea.top, width, chartArea.bottom - chartArea.top);
        ctx.fillStyle = isVsc ? 'rgba(251, 191, 36, 0.9)' : 'rgba(250, 204, 21, 0.95)';
        ctx.fillRect(left, chartArea.top, width, 3);
        ctx.font = '700 10px "Titillium Web", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(p.type || 'SC', left + width / 2, chartArea.top + 14);
      }
      ctx.restore();
    },
  };
}

function estimateLapPositions(drivers, maxLaps) {
  const cumByCar = new Map();
  for (const d of drivers) {
    let acc = 0;
    const m = new Map();
    for (const l of d.laps) {
      if (l.lap_time_ms > 0) {
        acc += l.lap_time_ms;
        m.set(l.lap, acc);
      }
    }
    cumByCar.set(d.car_index, m);
  }
  const out = [];
  for (let lap = 1; lap <= maxLaps; lap++) {
    const active = drivers
      .filter((d) => cumByCar.get(d.car_index)?.has(lap))
      .map((d) => ({ car_index: d.car_index, cum: cumByCar.get(d.car_index).get(lap), finalPos: d.position || 999 }))
      .sort((a, b) => a.cum - b.cum || a.finalPos - b.finalPos);
    if (active.length) {
      const positions = {};
      active.forEach((item, idx) => { positions[String(item.car_index)] = idx + 1; });
      out.push({ lap, positions });
    }
  }
  return out;
}
function buildContext(race) {
  const isRace = isRaceSession(race.session.session_type);
  const isQuali = isQualiSession(race.session.session_type);
  const drivers = [...race.drivers].sort(byPosition);
  const teamSeen = {};
  const best = { lap: null, sectors: [null, null, null] };

  for (const d of drivers) {
    d._isRace = isRace;
    d._color = teamColor(d.team_name);
    teamSeen[d.team_name] = (teamSeen[d.team_name] || 0) + 1;
    d._dash = teamSeen[d.team_name] > 1; // a csapattárs szaggatott vonallal
    d._lapMap = new Map(d.laps.map((l) => [l.lap, l]));
    const stops = d.tyre_stints.slice(0, -1).map((s) => s.end_lap);
    d._inLaps = new Set(stops);
    d._outLaps = new Set(stops.map((l) => l + 1));
    d._finished = d.result_status === STATUS_FINISHED;

    // Egyéni legjobbak (csak érvényes körök / szektorok)
    d._pbLap = null;
    d._pbSectors = [null, null, null];
    for (const l of d.laps) {
      if (l.valid && l.lap_time_ms > 0 && (!d._pbLap || l.lap_time_ms < d._pbLap.lap_time_ms)) d._pbLap = l;
      [1, 2, 3].forEach((n, i) => {
        const ms = l[`sector${n}_ms`];
        if (ms > 0 && l[`sector${n}_valid`] && (!d._pbSectors[i] || ms < d._pbSectors[i].ms)) d._pbSectors[i] = { ms, lap: l.lap };
      });
    }
    if (d._pbLap && (!best.lap || d._pbLap.lap_time_ms < best.lap.ms)) best.lap = { ms: d._pbLap.lap_time_ms, lap: d._pbLap.lap, driver: d };
    d._pbSectors.forEach((s, i) => {
      if (s && (!best.sectors[i] || s.ms < best.sectors[i].ms)) best.sectors[i] = { ...s, driver: d };
    });
  }

  // A végeredmény szerinti leggyorsabb kör (a játék adata) – a lila kiemeléshez
  const classBest = Math.min(...drivers.map((d) => d.best_lap_time_ms || Infinity));
  const fastestMs = isFinite(classBest) ? classBest : best.lap?.ms ?? null;
  const fastestDriver = drivers.find((d) => d.best_lap_time_ms === fastestMs) || best.lap?.driver || null;
  const fastestLapNo = fastestDriver?.laps.find((l) => l.lap_time_ms === fastestMs)?.lap ?? null;

  const maxLaps = Math.max(race.session.total_laps || 0, ...drivers.map((d) => d.num_laps || 0), ...drivers.map((d) => d.laps.length));
  const leader = drivers.find((d) => d.position === 1) || drivers[0];
  const hasRawLapPositions = Array.isArray(race.lap_positions) && race.lap_positions.length > 0;
  const lapPositions = hasRawLapPositions ? race.lap_positions : estimateLapPositions(drivers, maxLaps);
  const speedTrap = drivers
    .filter((d) => d.speed_trap_kmh && d.speed_trap_kmh > 0)
    .sort((a, b) => b.speed_trap_kmh - a.speed_trap_kmh || (a.position || 999) - (b.position || 999));

  return {
    race, drivers, leader, maxLaps,
    isRace, isQuali,
    bestLap: best.lap,
    bestSectors: best.sectors,
    fastest: fastestMs ? { ms: fastestMs, driver: fastestDriver, lap: fastestLapNo } : null,
    lapPositions,
    lapPositionsEstimated: !hasRawLapPositions && lapPositions.length > 0,
    speedTrap,
    events: Array.isArray(race.events) ? race.events : [],
    safetyCarPeriods: Array.isArray(race.safety_car_periods) ? race.safety_car_periods : [],
  };
}

// --- js/views/tabs/classification.js ---
// 1. fül: Végeredmény táblázat + Bírói (Steward) döntések

function gridDelta(d) {
  if (!d.grid_position || !d.position) return '<span class="text-slate-600">–</span>';
  const delta = d.grid_position - d.position;
  if (delta > 0) return `<span class="text-emerald-400 font-bold" title="${delta} helyet nyert">▲${delta}</span>`;
  if (delta < 0) return `<span class="text-red-400 font-bold" title="${-delta} helyet vesztett">▼${-delta}</span>`;
  return '<span class="text-slate-500">–</span>';
}

function clsIsGapBasedManual(leader, drivers) {
  if (!leader) return false;
  const lt = (leader.total_race_time_s || 0);
  return lt < 120 && (leader.num_laps || 0) > 1 && drivers.some((d) => d !== leader && d._finished);
}

function timeCell(d, leader, gapBased) {
  if (!d._finished) {
    const reason = d.result_reason_name && d.result_reason_name !== 'Érvénytelen' ? ` · ${d.result_reason_name}` : '';
    return `<span class="px-1.5 py-0.5 rounded bg-red-500/15 text-red-300 text-xs font-bold uppercase" title="${esc(d.result_status_name + reason)}">${esc(statusLabel(d))}</span>
            <span class="text-xs text-slate-500 ml-1">${esc(d.result_reason_name && d.result_reason_name !== 'Érvénytelen' ? d.result_reason_name : '')}</span>`;
  }
  const total = (d.total_race_time_s || 0) + (d.penalties_time_s || 0);
  if (d === leader) {
    if (gapBased || total <= 0) {
      return '<span class="text-white font-bold">Győztes</span>';
    }
    return `<span class="num text-white font-bold">${fmtRaceTime(total)}</span>`;
  }
  const lapsDown = (leader?.num_laps || 0) - d.num_laps;
  if (lapsDown > 0) return `<span class="num text-slate-300">+${lapsDown} kör</span>`;
  if (!gapBased && !(d.total_race_time_s > 0)) return '<span class="text-slate-500">—</span>';
  const leaderTotal = (leader.total_race_time_s || 0) + (leader.penalties_time_s || 0);
  return `<span class="num text-slate-200">${fmtGap(Math.max(0, total - leaderTotal))}</span>`;
}

function clsSafeVideoUrl(raw) {
  const s = String(raw || '').trim();
  return /^https?:\/\/\S+$/i.test(s) ? s : '';
}

function clsRenderStewardPanel(decisions, driversByCar) {
  if (!Array.isArray(decisions) || !decisions.length) return '';
  const rows = decisions.map((dec) => {
    const drv = driversByCar.get(Number(dec.car_index));
    const chips = [];
    const tp = Number(dec.time_penalty_s || 0);
    if (tp > 0) chips.push(`<span class="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-400/25 text-xs font-bold num">+${tp} mp</span>`);
    else if (tp < 0) chips.push(`<span class="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-400/25 text-xs font-bold num">${tp} mp jóváírás</span>`);
    const drop = Number(dec.pos_drop || 0);
    if (drop > 0) chips.push(`<span class="px-2 py-0.5 rounded bg-orange-500/15 text-orange-300 border border-orange-400/25 text-xs font-bold num">+${drop} poz. hátra</span>`);
    if (dec.dsq) chips.push('<span class="px-2 py-0.5 rounded bg-red-500/20 text-red-300 border border-red-400/30 text-xs font-bold">DSQ · Kizárva</span>');
    const pp = Number(dec.penalty_points || 0);
    if (pp > 0) chips.push(`<span class="px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-400/25 text-xs font-bold num">+${pp} büntetőpont</span>`);
    const vUrl = clsSafeVideoUrl(dec.video_url);
    return `
      <div class="px-4 py-3 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.05] last:border-0">
        <div class="flex items-start gap-2.5 min-w-0">
          <span class="team-bar mt-0.5 shrink-0" style="background:${drv?._color || '#64748b'}"></span>
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-bold text-white">${esc(drv?.name || dec.driver_name)}</span>
              <span class="text-xs text-slate-400">${esc(drv?.team_name || dec.team_name || '')}</span>
              ${dec.incident_lap ? `<span class="text-[11px] px-1.5 py-0.5 rounded bg-white/5 text-slate-300 num">${dec.incident_lap}. kör</span>` : ''}
            </div>
            <div class="text-xs text-slate-300 mt-1">${esc(dec.reason || 'Utólagos bírói határozat')}</div>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2 shrink-0">
          ${chips.join('')}
          ${vUrl ? `<a href="${esc(vUrl)}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1 rounded-md bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/30 text-sky-300 text-xs font-semibold transition">🎥 Videó ↗</a>` : ''}
        </div>
      </div>`;
  }).join('');

  return `
    <div class="panel mt-5 overflow-hidden border border-amber-500/25">
      <div class="px-4 py-3 border-b border-white/10 bg-amber-500/[0.06] flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="text-base">⚖️</span>
          <div>
            <div class="kicker !text-amber-300/80">Utólagos felülvizsgálat</div>
            <h3 class="text-base font-bold text-white">Bírói (Steward) döntések (${decisions.length})</h3>
          </div>
        </div>
        <span class="text-xs text-slate-400">A fenti végeredmény és a bajnoki pontok automatikusan újraszámolva.</span>
      </div>
      <div>${rows}</div>
    </div>`;
}
function renderClassification(el, ctx) {
  const { race, drivers, leader, fastest, isRace, isQuali } = ctx;
  const hasSpeedTrap = drivers.some((d) => d.speed_trap_kmh && d.speed_trap_kmh > 0);
  const maxSpeedTrap = hasSpeedTrap ? Math.max(...drivers.map((d) => d.speed_trap_kmh || 0)) : 0;
  const eligibleFastest = fastest && drivers.find((d) => d.result_status !== 5 && d.best_lap_time_ms === fastest.ms)
    ? fastest
    : null;
  const leaderBestMs = eligibleFastest?.ms || leader?.best_lap_time_ms || 0;
  const gapBased = isRace && clsIsGapBasedManual(leader, drivers);
  const showPoints = isRace || (isQuali && drivers.some((d) => Number(d.points || 0) > 0));
  const driversByCar = new Map(drivers.map((d) => [Number(d.car_index), d]));
  const decisions = Array.isArray(race.steward_decisions) ? race.steward_decisions : [];

  const rows = drivers.map((d) => {
    const isFastest = eligibleFastest && d.result_status !== 5 && d.best_lap_time_ms === eligibleFastest.ms;
    const isTopSpeed = hasSpeedTrap && d.speed_trap_kmh === maxSpeedTrap;
    const warnBadge = d.corner_cutting_warnings > 0
      ? ` <span class="text-[11px] text-amber-400/90 num" title="${d.corner_cutting_warnings} pályaelhagyási figyelmeztetés">⚠${d.corner_cutting_warnings}</span>`
      : '';
    const stwTime = Number(d.steward_time_penalty_s || 0);
    const stwDrop = Number(d.steward_grid_or_pos_drop || 0);
    const stwPts = Number(d.steward_penalty_points || 0);
    const hasSteward = stwTime !== 0 || stwDrop > 0 || stwPts > 0 || d.steward_dsq;

    const penParts = [];
    if (d.penalties_time_s) {
      penParts.push(`<span class="text-amber-300 font-semibold num">+${d.penalties_time_s} mp</span>${d.num_penalties > 1 ? ` <span class="text-xs text-slate-500">(${d.num_penalties}×)</span>` : ''}`);
    } else if (stwTime < 0) {
      penParts.push(`<span class="text-emerald-300 font-semibold num">${stwTime} mp</span>`);
    }
    if (hasSteward) {
      penParts.push(`<span class="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-200 text-[10px] font-bold" title="Bírói döntés alkalmazva">⚖️${stwDrop > 0 ? ` +${stwDrop}h` : ''}${stwPts > 0 ? ` · ${stwPts}bp` : ''}</span>`);
    }
    const pen = (penParts.join(' ') + warnBadge).trim() || '<span class="text-slate-600">—</span>';
    const stintsHtml = d.tyre_stints.filter((s) => s.compound_visual > 0).map((s) => tyreBadge(s)).join('<span class="text-slate-600 text-xs">›</span>');

    let nonRaceGapCell = '';
    if (!isRace) {
      if (!d.best_lap_time_ms) {
        nonRaceGapCell = '<span class="text-slate-500 text-xs">Idő nélkül</span>';
      } else if (d === leader || (d.best_lap_time_ms === leaderBestMs && d.position === 1)) {
        nonRaceGapCell = `<span class="text-purple-300 font-bold text-xs uppercase">${isQuali ? 'POLE' : '—'}</span>`;
      } else {
        nonRaceGapCell = `<span class="num text-slate-200">${fmtGap((d.best_lap_time_ms - leaderBestMs) / 1000)}</span>`;
      }
    }

    const rawDeltaNote = d.raw_position && d.raw_position !== d.position
      ? `<span class="text-[10px] text-amber-300/80 num" title="Pályán elért helyezés bírói döntés előtt">(P${d.raw_position})</span>`
      : '';
    const rowMuted = isRace ? !d._finished : !d.best_lap_time_ms;
    return `
    <tr class="${rowMuted ? 'opacity-70' : ''}">
      <td class="num font-bold text-white text-center">${d.position || '—'} ${rawDeltaNote}</td>
      <td>
        <div class="flex items-center gap-2.5">
          <span class="team-bar" style="background:${d._color}"></span>
          <span class="num text-xs text-slate-500 w-6 text-right">${d.race_number || ''}</span>
          <span class="font-bold text-white whitespace-nowrap">${esc(d.name)}</span>
        </div>
      </td>
      <td class="whitespace-nowrap"><span class="inline-block w-2 h-2 rounded-full mr-2" style="background:${d._color}"></span><span class="text-slate-300">${esc(d.team_name)}</span></td>
      ${isRace ? `<td class="whitespace-nowrap"><span class="num text-slate-400 w-6 inline-block text-right mr-2">${d.grid_position || '—'}</span>${gridDelta(d)}</td>` : ''}
      <td class="num text-center">${d.num_laps}</td>
      ${isRace ? `<td class="whitespace-nowrap">${timeCell(d, leader, gapBased)}</td>` : ''}
      <td class="num whitespace-nowrap ${isFastest ? 'cell-purple rounded' : 'text-slate-300'}">
        ${isFastest ? `<span class="inline-flex items-center gap-1">${stopwatchIcon('w-3.5 h-3.5')}${fmtLap(d.best_lap_time_ms)}</span>` : fmtLap(d.best_lap_time_ms)}
      </td>
      ${!isRace ? `<td class="whitespace-nowrap">${nonRaceGapCell}</td>` : ''}
      ${hasSpeedTrap ? `<td class="num whitespace-nowrap ${isTopSpeed ? 'text-cyan-300 font-bold' : 'text-slate-300'}">${d.speed_trap_kmh ? `${d.speed_trap_kmh.toFixed(1)}` : '—'}</td>` : ''}
      ${isRace ? `<td class="num text-center">${d.num_pit_stops}</td>` : ''}
      <td><div class="flex items-center gap-1">${stintsHtml || '<span class="text-slate-600">—</span>'}</div></td>
      <td class="whitespace-nowrap">${pen}</td>
      ${showPoints ? `<td class="num text-center font-bold ${d.points ? 'text-white' : 'text-slate-600'}">${d.points || 0}</td>` : ''}
    </tr>`;
  }).join('');

  el.innerHTML = `
    <div class="panel overflow-hidden">
      <div class="overflow-x-auto">
        <table class="data-table text-sm">
          <thead><tr>
            <th class="text-center">Poz.</th><th>Pilóta</th><th>Csapat</th>${isRace ? '<th>Rajthely</th>' : ''}<th class="text-center">Körök</th>
            ${isRace ? '<th>Idő / Hátrány</th><th>Legjobb kör</th>' : '<th>Legjobb kör</th><th>Hátrány</th>'}${hasSpeedTrap ? '<th>Végseb. (km/h)</th>' : ''}${isRace ? '<th class="text-center">Kiállás</th>' : ''}<th>Gumik</th><th>Büntetés</th>${showPoints ? '<th class="text-center">Pont</th>' : ''}
          </tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </div>
    <div class="flex flex-wrap gap-x-5 gap-y-2 mt-3 text-xs text-slate-400">
      ${isRace ? '<span><span class="text-emerald-400 font-bold">▲</span> nyert pozíció</span><span><span class="text-red-400 font-bold">▼</span> vesztett pozíció</span>' : ''}
      <span><span class="inline-block w-3 h-3 rounded-sm bg-purple-500/40 align-middle mr-1"></span>abszolút leggyorsabb kör</span>
      ${isRace ? '<span>Az összidő a büntetéseket is tartalmazza.</span>' : ''}
    </div>
    ${clsRenderStewardPanel(decisions, driversByCar)}`;
}

// --- js/views/tabs/laps.js ---
// 2. fül: Köridő-elemző (interaktív Chart.js vonaldiagram + szűrhető, lenyitható szektortáblázat)
function renderLapAnalysis(el, ctx) {
  const { drivers, maxLaps, bestLap, bestSectors, fastest, safetyCarPeriods, isRace } = ctx;
  const selected = new Set(drivers.slice(0, 4).map((d) => d.car_index));
  let hideOutliers = true;
  let driverFilter = 'all';
  let onlyInvalid = false;
  let chart = null;

  el.innerHTML = `
    <div class="panel p-4 md:p-5 mb-5">
      <div class="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div>
          <div class="kicker">Körönkénti tempó</div>
          <h2 class="text-lg font-bold text-white flex flex-wrap items-center gap-2">
            <span>Köridő-összehasonlító grafikon</span>
            ${safetyCarPeriods.length ? '<span class="px-2 py-0.5 rounded bg-amber-400/15 text-amber-300 text-[11px] font-semibold">SC / VSC jelölve</span>' : ''}
          </h2>
        </div>
        <div class="flex flex-wrap items-center gap-2 text-xs">
          <label class="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 cursor-pointer select-none">
            <input id="chk-outliers" type="checkbox" checked class="accent-red-600">
            <span>${isRace ? 'Kiugró körök elrejtése (rajt, boksz, érvénytelen)' : 'Lassú / érvénytelen körök elrejtése'}</span>
          </label>
          <button id="btn-top5" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 font-semibold">Top 5</button>
          <button id="btn-podium" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 font-semibold">Dobogó</button>
          <button id="btn-clear" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400">Törlés</button>
        </div>
      </div>

      <div id="driver-chips" class="flex flex-wrap gap-1.5 mb-4">
        ${drivers.map((d) => `
          <button type="button" data-car="${d.car_index}" class="chip ${selected.has(d.car_index) ? 'on' : ''}" style="--c:${d._color}">
            <span class="dot"></span>
            <span class="num text-[11px] opacity-70">P${d.position || '?'}</span>
            <span class="font-semibold">${esc(d.name)}</span>
          </button>`).join('')}
      </div>

      <div class="relative h-[340px] md:h-[400px]">
        <canvas id="lap-chart"></canvas>
      </div>
    </div>

    <div class="panel p-4 md:p-5">
      <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <div class="kicker">Részletes telemetria</div>
          <h2 class="text-lg font-bold text-white">Kör- és szektoridők (S1 · S2 · S3)</h2>
        </div>
        <div class="flex flex-wrap items-center gap-2 text-sm">
          <select id="sel-driver" class="bg-ink-900 border border-white/10 rounded-lg px-3 py-1.5 text-slate-200">
            <option value="all">Összes pilóta (${drivers.length})</option>
            ${drivers.map((d) => `<option value="${d.car_index}">P${d.position || '?'} · ${esc(d.name)} (${esc(d.team_name)})</option>`).join('')}
          </select>
          <label class="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 cursor-pointer text-xs select-none">
            <input id="chk-invalid" type="checkbox" class="accent-red-600">
            <span>Csak érvénytelen körök</span>
          </label>
          <button id="btn-expand" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-300">Mind kinyit</button>
          <button id="btn-collapse" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-300">Mind becsuk</button>
        </div>
      </div>

      <div class="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-400 mb-3">
        <span><span class="inline-block w-2.5 h-2.5 rounded-sm bg-purple-500/40 mr-1 align-middle"></span>Abszolút legjobb</span>
        <span><span class="text-emerald-300 font-semibold mr-1">■</span>Egyéni legjobb</span>
        <span><span class="text-red-400 font-semibold mr-1">■</span>Érvénytelen kör / szektor</span>
      </div>

      <div id="lap-accordions" class="flex flex-col gap-2"></div>
    </div>
  `;

  const canvas = el.querySelector('#lap-chart');
  const labels = Array.from({ length: maxLaps }, (_, i) => `${i + 1}. kör`);
  const scPlugin = createSafetyCarPlugin(safetyCarPeriods, -1);

  function updateChart() {
    const active = drivers.filter((d) => selected.has(d.car_index));
    const datasets = active.map((d) => {
      const validClean = d.laps.filter((l) => !isOutlierLap(d, l) && l.lap_time_ms > 0).map((l) => l.lap_time_ms);
      const med = median(validClean);
      const pbRef = d._pbLap?.lap_time_ms || d.best_lap_time_ms || med;
      const data = labels.map((_, idx) => {
        const lap = d._lapMap.get(idx + 1);
        if (!lap || lap.lap_time_ms <= 0) return null;
        if (hideOutliers) {
          if (isOutlierLap(d, lap)) return null;
          if (isRace && isFinite(med) && lap.lap_time_ms > med * 1.15) return null;
          if (!isRace && isFinite(pbRef) && pbRef > 0 && lap.lap_time_ms > pbRef * 1.07) return null;
        }
        return +(lap.lap_time_ms / 1000).toFixed(3);
      });
      return {
        label: `${d.position ? `P${d.position} ` : ''}${d.name}`,
        data,
        borderColor: d._color,
        backgroundColor: d._color,
        borderWidth: 2,
        borderDash: d._dash ? [6, 4] : [],
        pointRadius: 2.5,
        pointHoverRadius: 5,
        tension: 0.18,
        spanGaps: false,
      };
    });

    if (chart) chart.destroy();
    if (!window.Chart) return;
    chart = new Chart(canvas, {
      type: 'line',
      data: { labels, datasets },
      plugins: [scPlugin],
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'bottom', labels: { boxWidth: 14, padding: 14, usePointStyle: true } },
          tooltip: {
            backgroundColor: 'rgba(10,12,18,0.95)',
            borderColor: 'rgba(255,255,255,0.1)',
            borderWidth: 1,
            callbacks: {
              label: (item) => item.parsed.y == null ? null : `${item.dataset.label}: ${fmtLap(Math.round(item.parsed.y * 1000))}`,
            },
          },
        },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { maxTicksLimit: 15 } },
          y: {
            grid: { color: 'rgba(255,255,255,0.05)' },
            ticks: { callback: (v) => fmtLap(Math.round(v * 1000)) },
          },
        },
      },
    });
  }

  function cellClass(ms, isValid, pbMs, absMs) {
    if (!ms || ms <= 0) return 'text-slate-600';
    if (!isValid) return 'cell-invalid';
    if (absMs && ms === absMs) return 'cell-purple rounded';
    if (pbMs && ms === pbMs) return 'cell-green';
    return 'text-slate-300';
  }

  function renderAccordions(forceOpen = null) {
    const container = el.querySelector('#lap-accordions');
    const list = driverFilter === 'all' ? drivers : drivers.filter((d) => String(d.car_index) === driverFilter);
    const openByDefault = forceOpen ?? (list.length === 1);

    container.innerHTML = list.map((d, idx) => {
      const laps = onlyInvalid ? d.laps.filter((l) => !l.valid) : d.laps;
      const isOpen = forceOpen !== null ? forceOpen : (openByDefault || idx === 0 && driverFilter !== 'all');
      const pbMs = d._pbLap?.lap_time_ms;
      const absBestLapMs = fastest?.ms || bestLap?.ms;

      const rows = laps.map((l) => {
        const stint = stintForLap(d, l.lap);
        const notes = [];
        if (isRace && d._inLaps.has(l.lap)) notes.push('<span class="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px] font-bold">BOKSZ BE</span>');
        if (isRace && d._outLaps.has(l.lap)) notes.push('<span class="px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300 text-[10px] font-bold">BOKSZ KI</span>');
        if (!l.valid) notes.push('<span class="px-1.5 py-0.5 rounded bg-red-500/15 text-red-300 text-[10px] font-bold">ÉRVÉNYTELEN</span>');

        return `
        <tr class="${l.valid ? '' : 'row-invalid bg-red-500/[0.04]'}">
          <td class="num text-center text-slate-400">${l.lap}</td>
          <td>${stint ? tyreBadge(stint) : '<span class="text-slate-600">—</span>'}</td>
          <td class="num lap-time ${cellClass(l.lap_time_ms, l.valid, pbMs, absBestLapMs)}">${fmtLap(l.lap_time_ms)}</td>
          <td class="num ${cellClass(l.sector1_ms, l.sector1_valid, d._pbSectors[0]?.ms, bestSectors[0]?.ms)}">${fmtSector(l.sector1_ms)}</td>
          <td class="num ${cellClass(l.sector2_ms, l.sector2_valid, d._pbSectors[1]?.ms, bestSectors[1]?.ms)}">${fmtSector(l.sector2_ms)}</td>
          <td class="num ${cellClass(l.sector3_ms, l.sector3_valid, d._pbSectors[2]?.ms, bestSectors[2]?.ms)}">${fmtSector(l.sector3_ms)}</td>
          <td class="space-x-1">${notes.join('') || '<span class="text-slate-600 text-xs">Érvényes</span>'}</td>
        </tr>`;
      }).join('');

      return `
      <details class="rounded-lg border border-white/10 bg-ink-900/60 overflow-hidden" ${isOpen ? 'open' : ''}>
        <summary class="px-4 py-3 flex flex-wrap items-center justify-between gap-3 hover:bg-white/[0.03]">
          <div class="flex items-center gap-3 min-w-0">
            <svg class="chev w-4 h-4 text-slate-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M9 6l6 6-6 6"/></svg>
            <span class="num font-bold text-slate-400 w-7">P${d.position || '—'}</span>
            <span class="team-bar !h-5" style="background:${d._color}"></span>
            <span class="font-bold text-white truncate">${esc(d.name)}</span>
            <span class="text-xs text-slate-400 hidden sm:inline">${esc(d.team_name)}</span>
          </div>
          <div class="flex items-center gap-4 text-xs">
            <span class="text-slate-400">${laps.length} kör</span>
            <span class="num ${pbMs && pbMs === absBestLapMs ? 'text-purple-300 font-bold' : 'text-slate-200'}">Legjobb: ${fmtLap(pbMs || d.best_lap_time_ms)}</span>
          </div>
        </summary>
        <div class="border-t border-white/5 overflow-x-auto max-h-[420px]">
          ${laps.length ? `
          <table class="data-table text-xs md:text-sm">
            <thead><tr><th class="text-center w-14">Kör</th><th class="w-12">Gumi</th><th>Köridő</th><th>S1</th><th>S2</th><th>S3</th><th>Megjegyzés</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>` : `<div class="p-4 text-center text-xs text-slate-500">Nincs a szűrésnek megfelelő kör.</div>`}
        </div>
      </details>`;
    }).join('');
  }

  function syncChips() {
    el.querySelectorAll('#driver-chips [data-car]').forEach((btn) => {
      btn.classList.toggle('on', selected.has(Number(btn.dataset.car)));
    });
  }

  el.querySelector('#driver-chips').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-car]');
    if (!btn) return;
    const id = Number(btn.dataset.car);
    if (selected.has(id)) selected.delete(id);
    else selected.add(id);
    syncChips();
    updateChart();
  });

  el.querySelector('#chk-outliers').addEventListener('change', (e) => {
    hideOutliers = e.target.checked;
    updateChart();
  });
  el.querySelector('#btn-top5').addEventListener('click', () => {
    selected.clear();
    drivers.slice(0, 5).forEach((d) => selected.add(d.car_index));
    syncChips(); updateChart();
  });
  el.querySelector('#btn-podium').addEventListener('click', () => {
    selected.clear();
    drivers.slice(0, 3).forEach((d) => selected.add(d.car_index));
    syncChips(); updateChart();
  });
  el.querySelector('#btn-clear').addEventListener('click', () => {
    selected.clear(); syncChips(); updateChart();
  });

  el.querySelector('#sel-driver').addEventListener('change', (e) => {
    driverFilter = e.target.value;
    renderAccordions(driverFilter === 'all' ? null : true);
  });
  el.querySelector('#chk-invalid').addEventListener('change', (e) => {
    onlyInvalid = e.target.checked;
    renderAccordions();
  });
  el.querySelector('#btn-expand').addEventListener('click', () => renderAccordions(true));
  el.querySelector('#btn-collapse').addEventListener('click', () => renderAccordions(false));

  updateChart();
  renderAccordions(false);

  return () => {
    if (chart) {
      chart.destroy();
      chart = null;
    }
  };
}

// --- js/views/tabs/raceTrace.js ---
// F1 TV / Mérnöki "Race Trace" (Különbség az átlagtempóhoz / Éllovashoz / Csata-mód)


function rtBuildCumulativeMap(drivers) {
  const cumByCar = new Map();
  let maxRecordedLap = 0;
  for (const d of drivers) {
    const m = new Map();
    let acc = 0;
    const sortedLaps = [...(d.laps || [])].sort((a, b) => a.lap - b.lap);
    for (const l of sortedLaps) {
      if (l.lap > 0 && l.lap_time_ms > 0) {
        acc += l.lap_time_ms;
        m.set(l.lap, acc);
        if (l.lap > maxRecordedLap) maxRecordedLap = l.lap;
      }
    }
    cumByCar.set(d.car_index, m);
  }
  return { cumByCar, maxRecordedLap };
}

function rtWinnerAvgLapMs(drivers, cumByCar) {
  const candidates = drivers.filter((d) => (cumByCar.get(d.car_index)?.size || 0) >= 2);
  if (!candidates.length) return 90000;
  const winner = candidates[0];
  const wm = cumByCar.get(winner.car_index);
  const maxLap = Math.max(...wm.keys());
  return wm.get(maxLap) / Math.max(1, maxLap);
}

function rtLeaderCumByLap(drivers, cumByCar, totalLaps) {
  const leaderCum = new Map();
  for (let lap = 1; lap <= totalLaps; lap++) {
    let best = Infinity;
    for (const d of drivers) {
      const val = cumByCar.get(d.car_index)?.get(lap);
      if (val != null && val < best) best = val;
    }
    if (isFinite(best)) leaderCum.set(lap, best);
  }
  return leaderCum;
}

function rtFmtSignedSec(sec) {
  if (sec == null || !isFinite(sec)) return '—';
  const sign = sec > 0.0005 ? '+' : (sec < -0.0005 ? '−' : '');
  const abs = Math.abs(sec);
  return `${sign}${abs.toFixed(3)} mp`;
}
function renderRaceTrace(el, ctx) {
  const { drivers, maxLaps, safetyCarPeriods } = ctx;
  const { cumByCar, maxRecordedLap } = rtBuildCumulativeMap(drivers);
  const driversWithLaps = drivers.filter((d) => (cumByCar.get(d.car_index)?.size || 0) >= 2);

  if (driversWithLaps.length < 2 || maxRecordedLap < 2) {
    el.innerHTML = `<div class="panel p-10 text-center">
      <div class="text-3xl mb-2">📉</div>
      <div class="text-lg font-bold text-white">Race Trace nem elérhető</div>
      <div class="text-sm text-slate-400 mt-1">Ehhez a futamhoz nem áll rendelkezésre elegendő körönkénti telemetria-adat (utólag kézzel rögzített eredmény).</div>
    </div>`;
    return () => {};
  }

  const totalLaps = Math.max(maxRecordedLap, maxLaps || 0);
  const labels = Array.from({ length: totalLaps }, (_, i) => `${i + 1}. kör`);
  const refAvgMs = rtWinnerAvgLapMs(drivers, cumByCar);
  const leaderCum = rtLeaderCumByLap(drivers, cumByCar, totalLaps);
  const scPlugin = createSafetyCarPlugin(safetyCarPeriods, -1);

  const selected = new Set(driversWithLaps.slice(0, Math.min(8, driversWithLaps.length)).map((d) => d.car_index));
  let mode = 'avg'; // 'avg' | 'leader' | 'battle'
  let rivalCar = driversWithLaps[0].car_index;
  let focusClamp = true;
  let chart = null;

  el.innerHTML = `
    <div class="panel p-4 md:p-5">
      <div class="flex flex-wrap items-start justify-between gap-4 mb-4">
        <div>
          <div class="kicker">Mérnöki futamelemző</div>
          <h2 class="text-lg md:text-xl font-bold text-white flex flex-wrap items-center gap-2">
            <span>Race Trace · Időkülönbség-görbék</span>
            ${safetyCarPeriods.length ? '<span class="px-2 py-0.5 rounded bg-amber-400/15 text-amber-300 text-[11px] font-semibold">SC / VSC jelölve</span>' : ''}
          </h2>
          <p id="rt-desc" class="text-xs text-slate-400 mt-1"></p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <div class="group-seg" id="rt-mode-seg">
            <button type="button" data-rt-mode="avg" class="group-seg-btn active">Race Trace (Átlaghoz)</button>
            <button type="button" data-rt-mode="leader" class="group-seg-btn">Éllovashoz</button>
            <button type="button" data-rt-mode="battle" class="group-seg-btn">Csata-mód</button>
          </div>
          <div id="rt-rival-wrap" class="hidden flex items-center gap-1.5">
            <span class="text-xs text-slate-400">Rivális:</span>
            <select id="rt-rival" class="bg-ink-900 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white font-semibold">
              ${driversWithLaps.map((d) => `<option value="${d.car_index}">P${d.position || '?'} · ${esc(d.name)}</option>`).join('')}
            </select>
          </div>
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs">
        <div id="rt-chips" class="flex flex-wrap gap-1.5">
          ${driversWithLaps.map((d) => `
            <button type="button" data-car="${d.car_index}" class="chip ${selected.has(d.car_index) ? 'on' : ''}" style="--c:${d._color}">
              <span class="dot"></span>
              <span class="num text-[11px] opacity-70">P${d.position || '?'}</span>
              <span class="font-semibold">${esc(d.name)}</span>
            </button>`).join('')}
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 mb-4 text-xs border-y border-white/5 py-2.5">
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" id="rt-top5" class="px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-slate-200 font-semibold">Top 5</button>
          <button type="button" id="rt-top8" class="px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-slate-200 font-semibold">Top 8</button>
          <button type="button" id="rt-podium" class="px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-slate-200 font-semibold">Dobogó</button>
          <button type="button" id="rt-all" class="px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-slate-200 font-semibold">Mind</button>
          <button type="button" id="rt-clear" class="px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-slate-400">Törlés</button>
        </div>
        <div class="flex flex-wrap items-center gap-4">
          <span class="text-slate-400 inline-flex items-center gap-1.5">
            <span class="w-2.5 h-2.5 rounded-full border-2 border-white inline-block"></span>Bokszkiállás (In-lap)
          </span>
          <label class="inline-flex items-center gap-2 cursor-pointer select-none text-slate-300">
            <input id="rt-clamp" type="checkbox" checked class="accent-red-600">
            <span>Fókusz Y-tengely (szélső leszakadók levágása)</span>
          </label>
        </div>
      </div>

      <div class="relative h-[400px] md:h-[500px]">
        <canvas id="rt-canvas"></canvas>
      </div>
    </div>
  `;

  const descEl = el.querySelector('#rt-desc');
  const rivalWrap = el.querySelector('#rt-rival-wrap');
  const rivalSel = el.querySelector('#rt-rival');
  const canvas = el.querySelector('#rt-canvas');

  const rtRefLinePlugin = {
    id: 'rtZeroRefLine',
    afterDatasetsDraw(c) {
      if (mode === 'leader') return;
      const yScale = c.scales?.y;
      if (!yScale || !c.chartArea) return;
      const yPx = yScale.getPixelForValue(0);
      if (yPx < c.chartArea.top || yPx > c.chartArea.bottom) return;
      const g = c.ctx;
      g.save();
      g.strokeStyle = 'rgba(255,255,255,0.22)';
      g.lineWidth = 1.25;
      g.setLineDash([6, 4]);
      g.beginPath();
      g.moveTo(c.chartArea.left, yPx);
      g.lineTo(c.chartArea.right, yPx);
      g.stroke();
      g.restore();
    },
  };

  function updateDesc() {
    if (mode === 'avg') {
      descEl.textContent = `A 0.000 mp a győztes átlagtempója (${fmtLap(Math.round(refAvgMs))}/kör). Felfelé tartó görbe = gyorsabb az átlagnál; két görbe távolsága = pontos pályán mért időkülönbség.`;
    } else if (mode === 'leader') {
      descEl.textContent = 'Minden kör végén az adott kör éllovasához mért hátrány másodpercben (felül: 0.000 mp = éllovas).';
    } else {
      const rv = driversWithLaps.find((d) => Number(d.car_index) === Number(rivalCar));
      descEl.textContent = `Csata-mód (${rv ? rv.name : 'rivális'} a 0.000 mp-es vízszintes vonal). Pozitív = rivális előtt, negatív = mögötte.`;
    }
  }

  function updateChart() {
    updateDesc();
    rivalWrap.classList.toggle('hidden', mode !== 'battle');
    const active = driversWithLaps.filter((d) => selected.has(d.car_index));
    const rivalMap = cumByCar.get(Number(rivalCar));
    let minY = Infinity;
    let maxY = -Infinity;
    const perDriverMins = [];

    const datasets = active.map((d) => {
      const dMap = cumByCar.get(d.car_index);
      const isRival = mode === 'battle' && Number(d.car_index) === Number(rivalCar);
      const pointRadii = [];
      const pointBorderWidths = [];
      let drvMin = Infinity;

      const data = labels.map((_, idx) => {
        const lap = idx + 1;
        const val = dMap?.get(lap);
        if (val == null) {
          pointRadii.push(0);
          pointBorderWidths.push(0);
          return null;
        }
        let sec = null;
        if (mode === 'avg') {
          sec = (lap * refAvgMs - val) / 1000;
        } else if (mode === 'leader') {
          const lead = leaderCum.get(lap);
          if (lead == null) {
            pointRadii.push(0);
            pointBorderWidths.push(0);
            return null;
          }
          sec = (val - lead) / 1000;
        } else {
          const rv = rivalMap?.get(lap);
          if (rv == null) {
            pointRadii.push(0);
            pointBorderWidths.push(0);
            return null;
          }
          sec = (rv - val) / 1000;
        }
        const rounded = +sec.toFixed(3);
        if (rounded < minY) minY = rounded;
        if (rounded > maxY) maxY = rounded;
        if (rounded < drvMin) drvMin = rounded;
        const isInLap = d._inLaps?.has(lap);
        pointRadii.push(isInLap ? 5.2 : 2.0);
        pointBorderWidths.push(isInLap ? 2 : 0);
        return rounded;
      });
      if (isFinite(drvMin)) perDriverMins.push(drvMin);

      return {
        label: `${d.position ? `P${d.position} ` : ''}${d.name}`,
        data,
        _driver: d,
        borderColor: d._color,
        backgroundColor: d._color,
        pointBackgroundColor: d._color,
        pointBorderColor: '#ffffff',
        pointBorderWidth: pointBorderWidths,
        pointRadius: pointRadii,
        pointHoverRadius: 6,
        borderWidth: isRival ? 3 : 2.2,
        borderDash: d._dash && !isRival ? [6, 4] : [],
        tension: 0.14,
        spanGaps: false,
      };
    });

    const yScaleOpts = {
      reverse: mode === 'leader',
      grid: { color: 'rgba(255,255,255,0.05)' },
      ticks: {
        callback: (v) => (mode === 'leader' ? `+${Number(v).toFixed(1)}s` : `${v > 0 ? '+' : ''}${Number(v).toFixed(1)}s`),
      },
    };
    if (isFinite(minY) && isFinite(maxY)) {
      if (mode === 'avg') {
        let effectiveMinY = minY;
        if (focusClamp && perDriverMins.length >= 5) {
          const sortedMins = [...perDriverMins].sort((a, b) => a - b);
          const coreFloor = sortedMins[Math.max(1, Math.floor((sortedMins.length - 1) * 0.2))];
          if (minY < coreFloor - 90) {
            effectiveMinY = coreFloor - 25;
          }
        }
        const span = Math.max(10, maxY - effectiveMinY);
        const pad = Math.max(3.5, span * 0.05);
        yScaleOpts.min = Math.min(0, Math.floor((effectiveMinY - pad) / 5) * 5);
        yScaleOpts.max = Math.max(5, Math.ceil((maxY + pad) / 5) * 5);
      } else if (focusClamp) {
        if (mode === 'leader') {
          if (maxY > 75) { yScaleOpts.min = 0; yScaleOpts.max = 75; }
        } else if (maxY - minY > 95) {
          yScaleOpts.min = Math.max(-55, Math.floor(minY / 5) * 5);
          yScaleOpts.max = Math.min(45, Math.ceil(maxY / 5) * 5);
          if (yScaleOpts.min >= yScaleOpts.max) {
            yScaleOpts.min = -45;
            yScaleOpts.max = 45;
          }
        }
      }
    }

    if (chart) chart.destroy();
    if (!window.Chart) return;
    chart = new Chart(canvas, {
      type: 'line',
      data: { labels, datasets },
      plugins: [scPlugin, rtRefLinePlugin],
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'bottom', labels: { boxWidth: 14, padding: 14, usePointStyle: true } },
          tooltip: {
            backgroundColor: 'rgba(10,12,18,0.95)',
            borderColor: 'rgba(255,255,255,0.1)',
            borderWidth: 1,
            callbacks: {
              label: (item) => {
                if (item.parsed.y == null) return null;
                const d = item.dataset._driver;
                const lap = item.dataIndex + 1;
                const lObj = d?._lapMap?.get(lap);
                const st = d ? stintForLap(d, lap) : null;
                const valTxt = mode === 'leader' ? `+${Number(item.parsed.y).toFixed(3)} mp` : rtFmtSignedSec(item.parsed.y);
                const extras = [];
                if (lObj?.lap_time_ms) extras.push(fmtLap(lObj.lap_time_ms));
                if (st) extras.push(tyreInfo(st.compound_visual).short);
                if (d?._inLaps?.has(lap)) extras.push('BOX');
                return `${item.dataset.label}: ${valTxt}${extras.length ? ` (${extras.join(' · ')})` : ''}`;
              },
            },
          },
        },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { maxTicksLimit: 16 } },
          y: yScaleOpts,
        },
      },
    });
  }

  function syncChips() {
    el.querySelectorAll('#rt-chips [data-car]').forEach((btn) => {
      btn.classList.toggle('on', selected.has(Number(btn.dataset.car)));
    });
  }

  el.querySelector('#rt-mode-seg').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-rt-mode]');
    if (!btn) return;
    mode = btn.dataset.rtMode;
    el.querySelectorAll('#rt-mode-seg [data-rt-mode]').forEach((b) => {
      b.classList.toggle('active', b.dataset.rtMode === mode);
    });
    updateChart();
  });

  rivalSel.addEventListener('change', (e) => {
    rivalCar = Number(e.target.value);
    updateChart();
  });

  el.querySelector('#rt-clamp').addEventListener('change', (e) => {
    focusClamp = e.target.checked;
    updateChart();
  });

  el.querySelector('#rt-chips').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-car]');
    if (!btn) return;
    const id = Number(btn.dataset.car);
    if (selected.has(id)) selected.delete(id);
    else selected.add(id);
    syncChips();
    updateChart();
  });

  const setTop = (n) => {
    selected.clear();
    driversWithLaps.slice(0, n).forEach((d) => selected.add(d.car_index));
    syncChips();
    updateChart();
  };
  el.querySelector('#rt-top5').addEventListener('click', () => setTop(5));
  el.querySelector('#rt-top8').addEventListener('click', () => setTop(8));
  el.querySelector('#rt-podium').addEventListener('click', () => setTop(3));
  el.querySelector('#rt-all').addEventListener('click', () => setTop(driversWithLaps.length));
  el.querySelector('#rt-clear').addEventListener('click', () => setTop(0));

  updateChart();

  return () => {
    if (chart) {
      chart.destroy();
      chart = null;
    }
  };
}

// --- js/views/tabs/positions.js ---
// 3. fül: F1 TV stílusú Pozíciógrafikon (Packet 15 – LapPositions)
function renderPositions(el, ctx) {
  const { drivers, maxLaps, lapPositions, lapPositionsEstimated, events, safetyCarPeriods } = ctx;

  if (!lapPositions.length) {
    el.innerHTML = `<div class="panel p-10 text-center text-slate-400">
      Ehhez a futamhoz nem áll rendelkezésre körönkénti pozícióadat.</div>`;
    return () => {};
  }

  const defaultCount = Math.min(10, drivers.length);
  const selected = new Set(drivers.slice(0, defaultCount).map((d) => d.car_index));
  const posByLap = new Map(lapPositions.map((row) => [Number(row.lap), row.positions || {}]));
  const totalLaps = Math.max(maxLaps, ...lapPositions.map((r) => Number(r.lap) || 0));
  let chart = null;

  const overtakes = events.filter((e) => e.code === 'OVTK');
  const overtakeCounts = new Map();
  for (const ov of overtakes) {
    if (ov.driver_name) {
      const prev = overtakeCounts.get(ov.driver_name) || { name: ov.driver_name, team: ov.team_name, count: 0 };
      prev.count += 1;
      overtakeCounts.set(ov.driver_name, prev);
    }
  }
  const topOvertakers = [...overtakeCounts.values()].sort((a, b) => b.count - a.count);

  el.innerHTML = `
    <div class="panel p-4 md:p-5 mb-5">
      <div class="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div>
          <div class="kicker">Verseny lefolyása</div>
          <h2 class="text-lg font-bold text-white flex flex-wrap items-center gap-2">
            <span>Pozíciógrafikon (Lap Chart)</span>
            ${lapPositionsEstimated ? '<span class="px-2 py-0.5 rounded bg-slate-700/70 text-slate-300 text-[11px] font-semibold">Becsült (köridők alapján)</span>' : ''}
            ${safetyCarPeriods.length ? '<span class="px-2 py-0.5 rounded bg-amber-400/15 text-amber-300 text-[11px] font-semibold">SC / VSC jelölve</span>' : ''}
          </h2>
        </div>
        <div class="flex flex-wrap items-center gap-2 text-xs">
          <button id="pos-all" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 font-semibold">Összes</button>
          <button id="pos-top10" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 font-semibold">Top 10</button>
          <button id="pos-top5" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 font-semibold">Top 5</button>
          <button id="pos-clear" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400">Törlés</button>
        </div>
      </div>

      <div id="pos-chips" class="flex flex-wrap gap-1.5 mb-4">
        ${drivers.map((d) => `
          <button type="button" data-car="${d.car_index}" class="chip ${selected.has(d.car_index) ? 'on' : ''}" style="--c:${d._color}">
            <span class="dot"></span>
            <span class="num text-[11px] opacity-70">P${d.position || '?'}</span>
            <span class="font-semibold">${esc(d.name)}</span>
          </button>`).join('')}
      </div>

      <div class="relative h-[400px] md:h-[480px]">
        <canvas id="pos-chart"></canvas>
      </div>
    </div>

    ${overtakes.length ? `
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div class="panel overflow-hidden">
        <div class="px-4 py-3 border-b border-white/5">
          <div class="kicker">Aktivitás</div>
          <h3 class="font-bold text-white">Legtöbb előzés (${overtakes.length} rögzítve)</h3>
        </div>
        <div class="overflow-x-auto max-h-[300px]">
          <table class="data-table text-xs md:text-sm">
            <thead><tr><th class="text-center w-10">#</th><th>Pilóta</th><th>Csapat</th><th class="text-right">Előzések</th></tr></thead>
            <tbody>
              ${topOvertakers.map((o, i) => `
              <tr>
                <td class="num text-center text-slate-500">${i + 1}</td>
                <td class="font-semibold text-white">${esc(o.name)}</td>
                <td class="text-slate-400">${esc(o.team || '')}</td>
                <td class="num text-right font-bold text-emerald-400">${o.count}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="panel overflow-hidden">
        <div class="px-4 py-3 border-b border-white/5">
          <div class="kicker">Pályán történt helycserék</div>
          <h3 class="font-bold text-white">Előzések listája</h3>
        </div>
        <div class="overflow-x-auto max-h-[300px]">
          <table class="data-table text-xs md:text-sm">
            <thead><tr><th class="text-center w-14">Kör</th><th>Előző</th><th>Megelőzött</th></tr></thead>
            <tbody>
              ${overtakes.map((o) => `
              <tr>
                <td class="num text-center text-slate-400">${o.lap}.</td>
                <td class="font-semibold text-emerald-300">${esc(o.driver_name)}</td>
                <td class="text-slate-300">${esc(o.other_driver_name)}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>` : ''}
  `;

  const canvas = el.querySelector('#pos-chart');
  const labels = ['Rajt', ...Array.from({ length: totalLaps }, (_, i) => `${i + 1}. kör`)];
  const scPlugin = createSafetyCarPlugin(safetyCarPeriods, 0);

  function updateChart() {
    const active = drivers.filter((d) => selected.has(d.car_index));
    const datasets = active.map((d) => {
      const carKey = String(d.car_index);
      const data = [d.grid_position > 0 ? d.grid_position : null];
      for (let lap = 1; lap <= totalLaps; lap++) {
        const map = posByLap.get(lap);
        let p = map ? map[carKey] ?? null : null;
        if (p == null && lap === totalLaps && d.position > 0 && d.num_laps >= totalLaps) {
          p = d.position;
        }
        data.push(p);
      }
      return {
        label: `${d.position ? `P${d.position} ` : ''}${d.name}`,
        data,
        borderColor: d._color,
        backgroundColor: d._color,
        borderWidth: 2.2,
        borderDash: d._dash ? [6, 4] : [],
        pointRadius: 2,
        pointHoverRadius: 5,
        tension: 0.12,
        spanGaps: false,
      };
    });

    if (chart) chart.destroy();
    if (!window.Chart) return;
    chart = new Chart(canvas, {
      type: 'line',
      data: { labels, datasets },
      plugins: [scPlugin],
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'bottom', labels: { boxWidth: 14, padding: 12, usePointStyle: true } },
          tooltip: {
            backgroundColor: 'rgba(10,12,18,0.95)',
            borderColor: 'rgba(255,255,255,0.1)',
            borderWidth: 1,
            itemSort: (a, b) => (a.parsed.y ?? 999) - (b.parsed.y ?? 999),
            callbacks: {
              label: (item) => (item.parsed.y == null ? null : `P${item.parsed.y} · ${item.dataset.label.replace(/^P\d+\s+/, '')}`),
            },
          },
        },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { maxTicksLimit: 18 } },
          y: {
            reverse: true,
            min: 1,
            max: Math.max(drivers.length, 2),
            grid: { color: 'rgba(255,255,255,0.05)' },
            ticks: {
              stepSize: 1,
              callback: (v) => (Number.isInteger(v) ? `P${v}` : ''),
            },
          },
        },
      },
    });
  }

  function syncPosChips() {
    el.querySelectorAll('#pos-chips [data-car]').forEach((btn) => {
      btn.classList.toggle('on', selected.has(Number(btn.dataset.car)));
    });
  }

  el.querySelector('#pos-chips').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-car]');
    if (!btn) return;
    const id = Number(btn.dataset.car);
    if (selected.has(id)) selected.delete(id);
    else selected.add(id);
    syncPosChips();
    updateChart();
  });

  el.querySelector('#pos-all').addEventListener('click', () => {
    drivers.forEach((d) => selected.add(d.car_index));
    syncPosChips(); updateChart();
  });
  el.querySelector('#pos-top10').addEventListener('click', () => {
    selected.clear();
    drivers.slice(0, 10).forEach((d) => selected.add(d.car_index));
    syncPosChips(); updateChart();
  });
  el.querySelector('#pos-top5').addEventListener('click', () => {
    selected.clear();
    drivers.slice(0, 5).forEach((d) => selected.add(d.car_index));
    syncPosChips(); updateChart();
  });
  el.querySelector('#pos-clear').addEventListener('click', () => {
    selected.clear(); syncPosChips(); updateChart();
  });

  updateChart();

  return () => {
    if (chart) {
      chart.destroy();
      chart = null;
    }
  };
}

// --- js/views/tabs/replay.js ---
// Interaktív, F1 közvetítés stílusú körönkénti verseny-animáció (16:9 widescreen online lejátszó)

const REPLAY_TEAM_LIVERIES = {
  'Ferrari':         { body: '#DC0000', accent: '#FFFFFF', wing: '#111827', trail: '#E8002D', halo: '#DC0000' },
  'Red Bull Racing': { body: '#131E3A', accent: '#FACC15', wing: '#DC2626', trail: '#3671C6', halo: '#131E3A' },
  'Mercedes':        { body: '#0F141C', accent: '#00D2BE', wing: '#1E293B', trail: '#27F4D2', halo: '#0F141C' },
  'McLaren':         { body: '#FF8000', accent: '#14161B', wing: '#18181B', trail: '#FF8000', halo: '#14161B' },
  'Aston Martin':    { body: '#00594F', accent: '#CEDC00', wing: '#064E3B', trail: '#229971', halo: '#00594F' },
  'Alpine':          { body: '#00509E', accent: '#FF66B2', wing: '#11151C', trail: '#FF87BC', halo: '#11151C' },
  'Williams':        { body: '#0038A8', accent: '#38BDF8', wing: '#0F172A', trail: '#64C4FF', halo: '#0038A8' },
  'Racing Bulls':    { body: '#F8FAFC', accent: '#1D4ED8', wing: '#1E293B', trail: '#6692FF', halo: '#F8FAFC' },
  'RB':              { body: '#F8FAFC', accent: '#1D4ED8', wing: '#1E293B', trail: '#6692FF', halo: '#F8FAFC' },
  'Haas':            { body: '#14171D', accent: '#F3F4F6', wing: '#E10600', trail: '#D1D5DB', halo: '#14171D' },
  'Audi':            { body: '#A1A1AA', accent: '#DC0018', wing: '#111318', trail: '#EF4444', halo: '#111318' },
  'Sauber':          { body: '#16A34A', accent: '#111827', wing: '#111827', trail: '#52E252', halo: '#111827' },
  'Cadillac':        { body: '#181C24', accent: '#D4AF37', wing: '#0F172A', trail: '#D4AF37', halo: '#181C24' },
};

// Normalizált [x, y] (0..1) pálya-sziluettek háttérvízjelhez
const REPLAY_CIRCUITS = {
  0:  [[.18,.78],[.48,.76],[.78,.72],[.86,.56],[.74,.44],[.82,.26],[.64,.20],[.46,.32],[.26,.22],[.12,.36],[.22,.56]],
  2:  [[.15,.68],[.42,.82],[.78,.80],[.88,.54],[.68,.38],[.82,.20],[.54,.15],[.30,.36],[.18,.24],[.10,.46]],
  3:  [[.22,.82],[.76,.80],[.86,.52],[.64,.48],[.72,.24],[.42,.18],[.28,.40],[.14,.32],[.14,.62]],
  4:  [[.16,.76],[.78,.78],[.88,.48],[.66,.32],[.58,.18],[.30,.20],[.18,.42],[.26,.58]],
  5:  [[.15,.70],[.34,.82],[.66,.78],[.88,.56],[.80,.30],[.56,.22],[.44,.38],[.24,.26],[.12,.48]],
  6:  [[.14,.70],[.76,.74],[.88,.56],[.70,.42],[.46,.40],[.24,.24],[.12,.46]],
  7:  [[.24,.82],[.72,.80],[.86,.56],[.76,.22],[.48,.16],[.36,.36],[.14,.28],[.16,.58]],
  9:  [[.20,.82],[.76,.78],[.88,.48],[.74,.20],[.52,.22],[.44,.44],[.22,.28],[.12,.54]],
  10: [[.16,.78],[.34,.86],[.78,.72],[.88,.42],[.66,.16],[.46,.28],[.28,.18],[.14,.44],[.24,.62]],
  11: [[.16,.78],[.82,.78],[.88,.58],[.66,.34],[.34,.20],[.16,.24],[.20,.52]],
  12: [[.14,.68],[.44,.82],[.78,.74],[.88,.46],[.72,.22],[.52,.20],[.46,.38],[.24,.24],[.12,.46]],
  13: [[.12,.68],[.42,.80],[.62,.54],[.86,.58],[.82,.26],[.54,.20],[.34,.42],[.18,.30]],
  14: [[.16,.74],[.74,.78],[.88,.52],[.70,.22],[.42,.20],[.28,.40],[.14,.32]],
  15: [[.18,.80],[.78,.72],[.88,.46],[.66,.22],[.42,.20],[.36,.44],[.16,.36],[.22,.60]],
  16: [[.18,.76],[.76,.78],[.86,.48],[.62,.26],[.38,.20],[.20,.38],[.32,.56]],
  17: [[.18,.78],[.78,.72],[.86,.38],[.60,.18],[.34,.32],[.16,.52]],
  19: [[.16,.76],[.80,.76],[.86,.46],[.66,.22],[.38,.26],[.22,.46],[.28,.62]],
  20: [[.14,.74],[.82,.74],[.86,.42],[.64,.22],[.44,.32],[.22,.20],[.12,.50]],
  26: [[.16,.76],[.76,.80],[.88,.56],[.72,.30],[.58,.16],[.34,.24],[.24,.46],[.12,.40],[.14,.62]],
  27: [[.14,.74],[.54,.80],[.86,.62],[.76,.24],[.44,.18],[.22,.34],[.14,.56]],
  29: [[.16,.84],[.42,.82],[.72,.52],[.86,.20],[.66,.16],[.36,.44],[.14,.66]],
  30: [[.14,.70],[.78,.76],[.88,.46],[.66,.22],[.36,.24],[.16,.44]],
  31: [[.14,.72],[.82,.76],[.88,.42],[.64,.20],[.36,.28],[.18,.22],[.12,.50]],
  32: [[.18,.78],[.76,.76],[.88,.44],[.68,.18],[.40,.24],[.22,.42],[.14,.60]],
  42: [[.16,.76],[.74,.80],[.88,.50],[.70,.22],[.42,.20],[.20,.38],[.14,.60]],
};

const REPLAY_DEFAULT_CIRCUIT = [[.16,.74],[.76,.78],[.88,.48],[.68,.20],[.38,.24],[.16,.46]];
let REPLAY_CAR_SPRITE_CACHE = null;

function replaySmoothstep(x) {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}

function replayHexToRgb(hex) {
  const m = String(hex || '').trim().match(/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i);
  if (m) return `${parseInt(m[1], 16)},${parseInt(m[2], 16)},${parseInt(m[3], 16)}`;
  return '225,6,0';
}

function replayGetLivery(teamName) {
  if (REPLAY_TEAM_LIVERIES[teamName]) return REPLAY_TEAM_LIVERIES[teamName];
  const base = teamColor(teamName || 'Team');
  return { body: base, accent: '#e2e8f0', wing: '#0f172a', trail: base, halo: '#1e293b' };
}

function replayInitials(name, raceNum) {
  if (raceNum && Number(raceNum) > 0) return String(raceNum);
  const clean = String(name || '').replace(/^F1HL[_-]?/i, '').trim();
  const letters = clean.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase();
  return letters || 'F1';
}

function replayRoundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function replayFormatGapText(gapSec, lapsDown, state, isLeader) {
  if (state === 'DNF' || state === 'DSQ') return state;
  if (lapsDown > 0) return `+${lapsDown} KÖR`;
  if (isLeader) return 'ÉLLOVAS';
  if (!isFinite(gapSec) || gapSec <= 0.05) return '0.0s';
  if (gapSec < 60) return `+${gapSec.toFixed(1)}s`;
  const mins = Math.floor(gapSec / 60);
  const secs = (gapSec % 60).toFixed(1).padStart(4, '0');
  return `+${mins}:${secs}`;
}
function replayGapOffsetPx(gapSec, lapsDown, isOut, refFullGapSec, usableSpan) {
  if (isOut) return usableSpan * 0.96;
  if (lapsDown > 0) return usableSpan * (0.80 + Math.min(1, (lapsDown - 1) / 2) * 0.11);
  const scaleSec = Math.max(10, refFullGapSec || 75);
  const g = Math.max(0, gapSec || 0);
  if (g <= scaleSec) {
    return usableSpan * 0.66 * Math.pow(g / scaleSec, 0.92);
  }
  return usableSpan * (0.66 + 0.10 * (1 - Math.exp(-(g - scaleSec) / 60)));
}
function buildReplayTimeline(ctx) {
  const race = ctx?.race || {};
  const session = race.session || {};
  const drivers = [...(ctx?.drivers || [])].sort(
    (a, b) => (a.position || 999) - (b.position || 999) || a.car_index - b.car_index,
  );
  const totalLaps = Math.max(1, Number(ctx?.maxLaps || session.total_laps || 1));

  // Valódi, első körökből is származó körönkénti adatok ellenőrzése
  const recordedLaps = new Set();
  for (const row of race.lap_positions || []) {
    const lapNo = Number(row?.lap);
    if (!lapNo || lapNo < 1 || lapNo > totalLaps) continue;
    const posObj = row.positions || {};
    if (Object.values(posObj).some((v) => Number(v) > 0)) {
      recordedLaps.add(lapNo);
    }
  }
  for (const d of drivers) {
    for (const l of d.laps || []) {
      const lapNo = Number(l?.lap);
      if (lapNo >= 1 && lapNo <= totalLaps && Number(l?.lap_time_ms) > 0) {
        recordedLaps.add(lapNo);
      }
    }
  }
  const canReplay = recordedLaps.size >= 2 && (recordedLaps.has(1) || recordedLaps.has(2) || recordedLaps.has(3));
  if (!canReplay) {
    return {
      canReplay: false,
      hasRealLapData: false,
      drivers: [],
      totalLaps,
      frames: [],
      scByLap: [],
      avgLapSec: 80,
      refFullGapSec: 75,
      fastest: null,
      trackId: Number(session.track_id),
      title: raceDisplayTitle({ ...race, track_name: session.track_name }),
      subtitle: '',
      groupName: (race.league_group || '').trim(),
    };
  }

  const maxRecordedLap = Math.max(...recordedLaps);
  const hasRealLapData = true;
  const leader = drivers[0] || null;
  const leaderFinalSec = leader ? (leader.total_race_time_s || 0) + (leader.penalties_time_s || 0) : 0;
  const leaderNumLaps = leader?.num_laps || totalLaps;

  const validLapSamples = drivers.flatMap((d) => (d.laps || []).filter((l) => l.valid && l.lap_time_ms > 0).map((l) => l.lap_time_ms));
  const fallbackBestSamples = drivers.map((d) => d.best_lap_time_ms).filter((ms) => ms > 0);
  const allSamples = validLapSamples.length ? validLapSamples : fallbackBestSamples;
  const avgLapMs = allSamples.length
    ? allSamples.reduce((s, v) => s + v, 0) / allSamples.length
    : 82_000;
  const avgLapSec = Math.max(25, avgLapMs / 1000);

  const scByLap = new Array(totalLaps + 1).fill('');
  for (const sc of ctx?.safetyCarPeriods || []) {
    if (!sc || !sc.start_lap) continue;
    const label = sc.type === 'VSC' ? 'VSC' : 'SC';
    const sLap = Math.max(1, Math.min(totalLaps, Number(sc.start_lap)));
    const eLap = Math.max(sLap, Math.min(totalLaps, Number(sc.end_lap || sLap)));
    for (let l = sLap; l <= eLap; l++) {
      if (scByLap[l] !== 'SC') scByLap[l] = label;
    }
  }

  const validCarSet = new Set(drivers.map((d) => String(d.car_index)));
  const posRowByLap = new Map();
  for (const row of ctx?.lapPositions || []) {
    const lapNo = Number(row.lap);
    if (!lapNo || lapNo < 1 || lapNo > totalLaps) continue;
    const filtered = {};
    for (const [k, v] of Object.entries(row.positions || {})) {
      if (validCarSet.has(k) && Number(v) > 0) filtered[k] = Number(v);
    }
    posRowByLap.set(lapNo, filtered);
  }

  const meta = drivers.map((d, idx) => {
    const finalPos = idx + 1;
    const finished = d.result_status === STATUS_FINISHED;
    const statusTag = finished ? 'RUN' : (d.result_status === 5 ? 'DSQ' : 'DNF');
    const finalLapsDown = finished ? Math.max(0, leaderNumLaps - (d.num_laps || leaderNumLaps)) : 0;
    const rawFinalTotal = (d.total_race_time_s || 0) + (d.penalties_time_s || 0);
    const finalGapSec = (finished && finalLapsDown === 0)
      ? Math.max(0, rawFinalTotal - leaderFinalSec)
      : 0;
    const retireLap = finished
      ? Infinity
      : Math.max(0, Math.min(totalLaps - 1, Number(d.num_laps || d.laps?.length || 0)));

    const lapMap = new Map((d.laps || []).map((l) => [Number(l.lap), l]));
    const ownValidTimes = (d.laps || []).filter((l) => l.valid && l.lap_time_ms > 0).map((l) => l.lap_time_ms);
    const ownMeanMs = ownValidTimes.length
      ? ownValidTimes.reduce((s, v) => s + v, 0) / ownValidTimes.length
      : (d.best_lap_time_ms > 0 ? d.best_lap_time_ms * 1.03 : avgLapMs);
    const completedTotal = Math.max(Number(d.num_laps || 0), (d.laps || []).length);

    const cumMs = new Array(totalLaps + 1).fill(null);
    let accMs = 0;
    for (let l = 1; l <= totalLaps; l++) {
      const rec = lapMap.get(l);
      if (rec && rec.lap_time_ms > 0) {
        accMs += rec.lap_time_ms;
        cumMs[l] = accMs;
      } else if (l <= completedTotal) {
        accMs += ownMeanMs;
        cumMs[l] = accMs;
      }
    }

    const stints = (d.tyre_stints || []).filter((s) => s.compound_visual > 0);
    const tyreByLap = new Array(totalLaps + 1).fill(null);
    for (const st of stints) {
      const info = tyreInfo(st.compound_visual);
      const sLap = Math.max(1, Math.min(totalLaps, Number(st.start_lap || 1)));
      const eLap = Math.max(sLap, Math.min(totalLaps, Number(st.end_lap || sLap)));
      for (let l = sLap; l <= eLap; l++) tyreByLap[l] = info;
    }
    tyreByLap[0] = stints.length ? tyreInfo(stints[0].compound_visual) : null;
    for (let l = 1; l <= totalLaps; l++) {
      if (!tyreByLap[l]) tyreByLap[l] = tyreByLap[l - 1];
    }

    const pitLaps = new Set(stints.slice(0, -1).map((s) => Number(s.end_lap)));

    return {
      driver: d,
      key: String(d.car_index),
      finalPos,
      gridPosRaw: d.grid_position > 0 ? Number(d.grid_position) : (999 + finalPos),
      finished,
      statusTag,
      finalLapsDown,
      finalGapSec,
      retireLap,
      completedTotal,
      cumMs,
      tyreByLap,
      pitLaps,
      livery: replayGetLivery(d.team_name),
      initials: replayInitials(d.name, d.race_number),
      gridPos: finalPos,
    };
  });

  const gridSorted = [...meta].sort((a, b) => a.gridPosRaw - b.gridPosRaw || a.finalPos - b.finalPos);
  gridSorted.forEach((m, idx) => { m.gridPos = idx + 1; });

  const frames = new Array(totalLaps + 1);

  for (let k = 0; k <= totalLaps; k++) {
    const stepMap = {};

    if (k === 0) {
      gridSorted.forEach((m, idx) => {
        const pos = idx + 1;
        stepMap[m.key] = {
          pos,
          gapSec: (pos - 1) * 0.18,
          lapsDown: 0,
          state: 'RUN',
          tyre: m.tyreByLap[0],
          pitting: false,
        };
      });
      frames[0] = stepMap;
      continue;
    }

    if (k === totalLaps) {
      meta.forEach((m) => {
        stepMap[m.key] = {
          pos: m.finalPos,
          gapSec: m.finalGapSec,
          lapsDown: m.finalLapsDown,
          state: m.finished ? 'RUN' : m.statusTag,
          tyre: m.tyreByLap[totalLaps],
          pitting: false,
        };
      });
      frames[totalLaps] = stepMap;
      continue;
    }

    const running = meta.filter((m) => m.finished || k <= m.retireLap);
    const out = meta.filter((m) => !m.finished && k > m.retireLap);
    const hasPartialGap = k > maxRecordedLap;
    const anchorFrame = hasPartialGap ? (frames[maxRecordedLap] || frames[0]) : null;
    const partialFrac = hasPartialGap ? (k - maxRecordedLap) / Math.max(1, totalLaps - maxRecordedLap) : 0;

    if (!hasPartialGap) {
      const rawRow = posRowByLap.get(k) || {};
      running.sort((a, b) => {
        const pa = rawRow[a.key] > 0 ? rawRow[a.key] : 999;
        const pb = rawRow[b.key] > 0 ? rawRow[b.key] : 999;
        if (pa !== pb) return pa - pb;
        const ca = Math.min(k, a.completedTotal);
        const cb = Math.min(k, b.completedTotal);
        if (ca !== cb) return cb - ca;
        const ta = a.cumMs[k] ?? Infinity;
        const tb = b.cumMs[k] ?? Infinity;
        if (ta !== tb) return ta - tb;
        return a.finalPos - b.finalPos;
      });
    } else {
      const scores = new Map();
      for (const m of running) {
        const aPos = anchorFrame[m.key]?.pos ?? m.gridPos;
        scores.set(m.key, aPos + (m.finalPos - aPos) * Math.pow(partialFrac, 0.9));
      }
      running.sort((a, b) => scores.get(a.key) - scores.get(b.key) || a.finalPos - b.finalPos);
    }

    out.sort((a, b) => b.retireLap - a.retireLap || a.finalPos - b.finalPos);
    const ordered = [...running, ...out];
    const p1 = running[0] || null;
    const p1Cum = (!hasPartialGap && p1) ? p1.cumMs[k] : null;

    ordered.forEach((m, idx) => {
      const pos = idx + 1;
      const isOut = !m.finished && k > m.retireLap;
      if (isOut) {
        stepMap[m.key] = {
          pos,
          gapSec: 0,
          lapsDown: 0,
          state: m.statusTag,
          tyre: m.tyreByLap[k],
          pitting: false,
        };
        return;
      }

      let rawGapSec = 0;
      const usedRealGap = Boolean(!hasPartialGap && pos > 1 && p1Cum != null && m.cumMs[k] != null);
      if (usedRealGap) {
        rawGapSec = Math.max(0, (m.cumMs[k] - p1Cum) / 1000);
      } else if (pos > 1) {
        const anchorGap = anchorFrame ? (anchorFrame[m.key]?.gapSec ?? (m.gridPos - 1) * 0.18) : (m.gridPos - 1) * 0.18;
        const targetGap = m.finalLapsDown > 0 ? avgLapSec * m.finalLapsDown : m.finalGapSec;
        const interp = hasPartialGap ? Math.pow(partialFrac, 0.9) : k / totalLaps;
        rawGapSec = Math.max(0, anchorGap + (targetGap - anchorGap) * interp);
      }

      let lapsDown = 0;
      if (usedRealGap && rawGapSec >= avgLapSec * 1.02) {
        lapsDown = Math.max(1, Math.floor(rawGapSec / avgLapSec));
      } else if (m.finalLapsDown > 0) {
        const windowStart = Math.max(1, totalLaps - m.finalLapsDown * 6);
        if (k > windowStart) {
          lapsDown = Math.min(m.finalLapsDown, Math.ceil((k - windowStart) / 6));
        }
      }

      stepMap[m.key] = {
        pos,
        gapSec: rawGapSec,
        lapsDown,
        state: 'RUN',
        tyre: m.tyreByLap[k],
        pitting: m.pitLaps.has(k),
      };
    });

    frames[k] = stepMap;
  }

  // Arányos vízszintes skálázási referencia (90. percentilis, hogy 1 extrém +154 mp-es lemaradó ne nyomja össze a mezőnyt)
  const finishGaps = Object.values(frames[totalLaps] || {})
    .filter((f) => f.state === 'RUN' && f.lapsDown === 0 && f.gapSec > 0)
    .map((f) => f.gapSec)
    .sort((a, b) => a - b);
  let gapSample = finishGaps;
  if (gapSample.length < 2) {
    gapSample = frames
      .flatMap((fr) => Object.values(fr))
      .filter((f) => f.state === 'RUN' && f.lapsDown === 0 && f.gapSec > 0)
      .map((f) => f.gapSec)
      .sort((a, b) => a - b);
  }
  const p90Idx = gapSample.length ? Math.min(gapSample.length - 1, Math.floor((gapSample.length - 1) * 0.9)) : -1;
  const p90Gap = p90Idx >= 0 ? gapSample[p90Idx] : avgLapSec * 0.75;
  const refFullGapSec = Math.max(30, Math.min(avgLapSec * 1.15, Math.max(p90Gap, avgLapSec * 0.65)));

  const flDrv = ctx?.fastest?.driver || null;
  const fastest = (flDrv && ctx?.fastest?.ms > 0)
    ? {
        key: String(flDrv.car_index),
        driverName: flDrv.name,
        ms: Number(ctx.fastest.ms),
        timeStr: fmtLap(ctx.fastest.ms),
        lap: ctx.fastest.lap ? Number(ctx.fastest.lap) : null,
      }
    : null;

  const roundObj = calendarForTrackId(session.track_id);
  const title = raceDisplayTitle({ ...race, track_name: session.track_name });
  const lenKm = session.track_length_m ? `${(session.track_length_m / 1000).toFixed(3)} km` : '';
  const subParts = [roundObj?.circuit || session.track_name, `${totalLaps} kör`, lenKm].filter(Boolean);

  return {
    canReplay: true,
    maxRecordedLap,
    drivers: meta,
    totalLaps,
    hasRealLapData,
    frames,
    scByLap,
    avgLapSec,
    refFullGapSec,
    fastest,
    trackId: Number(session.track_id),
    title,
    subtitle: subParts.join('  |  '),
    groupName: (race.league_group || '').trim(),
  };
}

function replayDrawCircuitWatermark(ctx, cx, cy, boxW, boxH, trackId, sc) {
  const pts = REPLAY_CIRCUITS[trackId] || REPLAY_DEFAULT_CIRCUIT;
  if (!pts.length) return;
  ctx.save();
  ctx.translate(cx - boxW / 2, cy - boxH / 2);
  ctx.beginPath();
  pts.forEach(([nx, ny], idx) => {
    const px = nx * boxW;
    const py = ny * boxH;
    if (idx === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
  ctx.lineWidth = Math.max(8, 16 * sc);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(225, 6, 0, 0.05)';
  ctx.lineWidth = Math.max(2, 4 * sc);
  ctx.stroke();
  ctx.restore();
}

function replayTraceF1Body(c) {
  c.beginPath();
  c.moveTo(38, 60);
  c.lineTo(54, 42);
  c.lineTo(68, 28);
  c.lineTo(142, 20);
  c.lineTo(148, 15);
  c.lineTo(168, 15);
  c.lineTo(172, 29);
  c.lineTo(205, 36);
  c.bezierCurveTo(238, 41, 278, 52, 308, 64);
  c.lineTo(306, 68);
  c.lineTo(265, 68);
  c.bezierCurveTo(234, 67, 218, 70, 202, 72);
  c.lineTo(92, 72);
  c.bezierCurveTo(64, 71, 48, 66, 38, 66);
  c.closePath();
}

function replayPaintTeamLivery(c, teamName, livery) {
  c.fillStyle = livery.body;
  c.fillRect(36, 12, 276, 64);

  switch (teamName) {
    case 'Ferrari': {
      const belly = c.createLinearGradient(0, 48, 0, 72);
      belly.addColorStop(0, 'rgba(0,0,0,0)');
      belly.addColorStop(1, 'rgba(60,0,0,0.65)');
      c.fillStyle = belly;
      c.fillRect(36, 48, 276, 26);
      c.fillStyle = '#FFFFFF';
      c.beginPath();
      c.moveTo(92, 26); c.lineTo(126, 22); c.lineTo(146, 56); c.lineTo(116, 62); c.closePath();
      c.fill();
      c.fillStyle = '#FACC15';
      c.beginPath();
      c.arc(194, 43, 3.2, 0, Math.PI * 2);
      c.fill();
      break;
    }
    case 'Red Bull Racing': {
      c.fillStyle = '#FACC15';
      c.fillRect(142, 13, 30, 19);
      c.fillRect(288, 56, 24, 14);
      c.fillStyle = '#E10600';
      c.beginPath();
      c.moveTo(132, 20); c.lineTo(160, 20); c.lineTo(134, 64); c.lineTo(98, 66); c.closePath();
      c.fill();
      c.fillStyle = '#FACC15';
      c.beginPath();
      c.arc(130, 40, 5.5, 0, Math.PI * 2);
      c.fill();
      break;
    }
    case 'Mercedes': {
      const merc = c.createLinearGradient(165, 0, 295, 0);
      merc.addColorStop(0, '#0F141C');
      merc.addColorStop(0.45, '#94A3B8');
      merc.addColorStop(1, '#E2E8F0');
      c.fillStyle = merc;
      c.fillRect(165, 14, 148, 58);
      c.fillStyle = '#00D2BE';
      c.beginPath();
      c.moveTo(74, 52); c.lineTo(232, 48); c.lineTo(240, 55); c.lineTo(74, 60); c.closePath();
      c.fill();
      break;
    }
    case 'McLaren': {
      c.fillStyle = '#14161B';
      c.beginPath();
      c.moveTo(38, 30); c.lineTo(124, 22); c.lineTo(96, 68); c.lineTo(38, 68); c.closePath();
      c.fill();
      c.fillRect(92, 60, 128, 14);
      c.fillStyle = '#FF8000';
      c.beginPath();
      c.moveTo(124, 44); c.lineTo(208, 42); c.lineTo(192, 58); c.lineTo(116, 60); c.closePath();
      c.fill();
      break;
    }
    case 'Aston Martin': {
      c.fillStyle = '#008878';
      c.fillRect(72, 20, 198, 22);
      c.fillStyle = '#CEDC00';
      c.beginPath();
      c.moveTo(78, 61); c.lineTo(212, 57); c.lineTo(214, 62); c.lineTo(78, 66); c.closePath();
      c.fill();
      break;
    }
    case 'Alpine': {
      c.fillStyle = '#11151C';
      c.beginPath();
      c.moveTo(38, 26); c.lineTo(126, 20); c.lineTo(92, 68); c.lineTo(38, 68); c.closePath();
      c.fill();
      c.fillStyle = '#FF66B2';
      c.fillRect(256, 48, 56, 22);
      c.beginPath();
      c.moveTo(114, 48); c.lineTo(214, 45); c.lineTo(202, 57); c.lineTo(106, 60); c.closePath();
      c.fill();
      break;
    }
    case 'Williams': {
      c.fillStyle = '#0072CE';
      c.beginPath();
      c.moveTo(88, 42); c.lineTo(208, 40); c.lineTo(194, 58); c.lineTo(84, 60); c.closePath();
      c.fill();
      c.fillStyle = '#D97706';
      c.fillRect(145, 14, 24, 14);
      c.fillStyle = '#0F172A';
      c.fillRect(145, 22, 24, 6);
      break;
    }
    case 'Racing Bulls':
    case 'RB': {
      c.fillStyle = '#1D4ED8';
      c.beginPath();
      c.moveTo(38, 24); c.lineTo(154, 18); c.lineTo(120, 68); c.lineTo(38, 68); c.closePath();
      c.fill();
      c.fillStyle = '#E10600';
      c.beginPath();
      c.moveTo(148, 19); c.lineTo(164, 19); c.lineTo(132, 68); c.lineTo(116, 68); c.closePath();
      c.fill();
      break;
    }
    case 'Haas': {
      c.fillStyle = '#F3F4F6';
      c.beginPath();
      c.moveTo(96, 44); c.lineTo(202, 42); c.lineTo(192, 66); c.lineTo(90, 67); c.closePath();
      c.fill();
      c.fillStyle = '#E10600';
      c.beginPath();
      c.moveTo(118, 22); c.lineTo(142, 20); c.lineTo(112, 68); c.lineTo(92, 68); c.closePath();
      c.fill();
      break;
    }
    case 'Audi': {
      c.fillStyle = '#DC0018';
      c.beginPath();
      c.moveTo(38, 24); c.lineTo(156, 18); c.lineTo(122, 70); c.lineTo(38, 70); c.closePath();
      c.fill();
      c.fillStyle = '#111318';
      c.beginPath();
      c.moveTo(38, 42); c.lineTo(138, 36); c.lineTo(118, 70); c.lineTo(38, 70); c.closePath();
      c.fill();
      break;
    }
    case 'Cadillac': {
      c.fillStyle = '#D4AF37';
      c.beginPath();
      c.moveTo(86, 56); c.lineTo(298, 60); c.lineTo(294, 65); c.lineTo(84, 64); c.closePath();
      c.fill();
      c.fillStyle = '#F8FAFC';
      c.fillRect(102, 52, 138, 2.5);
      break;
    }
    default: {
      c.fillStyle = livery.accent;
      c.beginPath();
      c.moveTo(88, 50); c.lineTo(222, 47); c.lineTo(214, 58); c.lineTo(82, 60); c.closePath();
      c.fill();
    }
  }
}

function replayGetCarSprite(teamName, tyre, dimmed) {
  if (!REPLAY_CAR_SPRITE_CACHE) REPLAY_CAR_SPRITE_CACHE = new Map();
  const key = `${teamName || 'Team'}|${tyre?.short || 'M'}|${dimmed ? 1 : 0}`;
  if (REPLAY_CAR_SPRITE_CACHE.has(key)) return REPLAY_CAR_SPRITE_CACHE.get(key);
  if (REPLAY_CAR_SPRITE_CACHE.size > 180) REPLAY_CAR_SPRITE_CACHE.clear();

  const W = 320;
  const H = 92;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d');
  const livery = replayGetLivery(teamName);

  // 1. Padlólemez és hátsó diffúzor
  c.fillStyle = '#0b0e14';
  c.beginPath();
  c.moveTo(22, 72);
  c.lineTo(44, 74);
  c.lineTo(240, 74);
  c.lineTo(246, 80);
  c.lineTo(34, 80);
  c.lineTo(18, 76);
  c.closePath();
  c.fill();
  c.fillStyle = '#334155';
  c.fillRect(78, 73.5, 146, 1.8);

  // 2. Hátsó szárny és esőlámpa
  c.fillStyle = '#0f131c';
  c.beginPath();
  c.moveTo(7, 21); c.lineTo(43, 22); c.lineTo(37, 68); c.lineTo(13, 68); c.closePath();
  c.fill();
  c.fillStyle = livery.wing;
  c.beginPath();
  c.moveTo(10, 22); c.lineTo(42, 23); c.lineTo(40, 34); c.lineTo(12, 33); c.closePath();
  c.fill();
  c.fillStyle = livery.accent;
  c.fillRect(11, 22, 30, 3);
  c.fillStyle = '#1e293b';
  c.fillRect(16, 54, 22, 6);
  c.fillStyle = '#ef4444';
  c.fillRect(7, 60, 4, 7);
  c.fillStyle = '#fca5a5';
  c.fillRect(7.5, 62, 2.5, 3);

  // 3. Karosszéria többzónás csapatfestéssel és 3D árnyékolással
  c.save();
  replayTraceF1Body(c);
  c.clip();
  replayPaintTeamLivery(c, teamName, livery);

  c.fillStyle = '#07090d';
  c.beginPath();
  c.moveTo(194, 42); c.lineTo(206, 40); c.lineTo(203, 66); c.lineTo(191, 64); c.closePath();
  c.fill();
  c.fillStyle = 'rgba(255,255,255,0.22)';
  c.fillRect(190, 42, 2.5, 22);

  const sheen = c.createLinearGradient(0, 16, 0, 72);
  sheen.addColorStop(0, 'rgba(255,255,255,0.24)');
  sheen.addColorStop(0.32, 'rgba(255,255,255,0.03)');
  sheen.addColorStop(0.75, 'rgba(0,0,0,0.12)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.42)');
  c.fillStyle = sheen;
  c.fillRect(36, 12, 276, 64);
  c.restore();

  c.strokeStyle = 'rgba(255,255,255,0.16)';
  c.lineWidth = 1.2;
  replayTraceF1Body(c);
  c.stroke();

  // 4. T-Kamera, pilóta sisak és Halo
  c.fillStyle = '#111827';
  c.fillRect(154, 11, 4, 5);
  c.fillStyle = '#facc15';
  c.fillRect(150, 9, 12, 3);

  c.fillStyle = livery.accent === '#14161B' ? '#facc15' : livery.accent;
  c.beginPath();
  c.arc(180, 31, 7.6, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#090b10';
  c.beginPath();
  c.moveTo(180, 28); c.lineTo(188, 29.5); c.lineTo(187, 34.5); c.lineTo(180, 34); c.closePath();
  c.fill();

  c.strokeStyle = livery.halo || '#1e293b';
  c.lineWidth = 4.2;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(162, 29);
  c.quadraticCurveTo(189, 20, 209, 37);
  c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.28)';
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(164, 28);
  c.quadraticCurveTo(189, 19.5, 207, 35.5);
  c.stroke();

  // 5. Első szárny
  c.fillStyle = '#0f131c';
  c.beginPath();
  c.moveTo(270, 68); c.lineTo(315, 66); c.lineTo(316, 78); c.lineTo(268, 79); c.closePath();
  c.fill();
  c.fillStyle = livery.wing;
  c.beginPath();
  c.moveTo(274, 62); c.lineTo(311, 65); c.lineTo(312, 74); c.lineTo(272, 72); c.closePath();
  c.fill();
  c.fillStyle = livery.accent;
  c.fillRect(274, 59, 28, 3.2);

  c.fillStyle = '#0f172a';
  c.beginPath();
  c.moveTo(232, 41); c.lineTo(254, 34); c.lineTo(256, 39); c.lineTo(234, 45); c.closePath();
  c.fill();

  // 6. 18 colos Pirelli kerekek
  const ringColor = tyre?.color || '#facc15';
  for (const wx of [66, 248]) {
    const wy = 63;
    const r = 23;
    c.fillStyle = '#080a0f';
    c.beginPath();
    c.arc(wx, wy, r, 0, Math.PI * 2);
    c.fill();

    c.strokeStyle = '#1e293b';
    c.lineWidth = 2.0;
    c.beginPath();
    c.arc(wx, wy, r - 1.2, 0, Math.PI * 2);
    c.stroke();

    c.strokeStyle = ringColor;
    c.lineWidth = 3.2;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(wx, wy, 17.2, -0.75 * Math.PI, -0.25 * Math.PI);
    c.stroke();
    c.beginPath();
    c.arc(wx, wy, 17.2, 0.25 * Math.PI, 0.75 * Math.PI);
    c.stroke();

    c.fillStyle = '#141821';
    c.beginPath();
    c.arc(wx, wy, 12.8, 0, Math.PI * 2);
    c.fill();

    c.strokeStyle = '#475569';
    c.lineWidth = 1.4;
    c.beginPath();
    c.arc(wx, wy, 5.2, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = '#94a3b8';
    c.beginPath();
    c.arc(wx, wy, 2.3, 0, Math.PI * 2);
    c.fill();
  }

  if (dimmed) {
    c.save();
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = 'rgba(7, 9, 14, 0.62)';
    c.fillRect(0, 0, W, H);
    c.restore();
  }

  REPLAY_CAR_SPRITE_CACHE.set(key, canvas);
  return canvas;
}

function replayDrawStopwatchChip(ctx, x, cy, size, sc) {
  ctx.save();
  ctx.fillStyle = 'rgba(126, 34, 206, 0.92)';
  replayRoundRect(ctx, x, cy - size / 2, size, size, 3 * sc);
  ctx.fill();
  ctx.strokeStyle = 'rgba(216, 180, 254, 0.45)';
  ctx.lineWidth = Math.max(1, 1.0 * sc);
  ctx.stroke();

  const cx = x + size / 2;
  const wy = cy + size * 0.06;
  const r = size * 0.27;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1.1, 1.3 * sc);
  ctx.lineCap = 'round';

  ctx.beginPath();
  ctx.moveTo(cx - size * 0.12, cy - size * 0.34);
  ctx.lineTo(cx + size * 0.12, cy - size * 0.34);
  ctx.moveTo(cx, cy - size * 0.34);
  ctx.lineTo(cx, wy - r);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, wy, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx, wy);
  ctx.lineTo(cx, wy - r * 0.58);
  ctx.moveTo(cx, wy);
  ctx.lineTo(cx + r * 0.45, wy + r * 0.25);
  ctx.stroke();

  ctx.restore();
  return size;
}

function replayMeasureBadgeW(ctx, text, sc, fontPx) {
  ctx.save();
  ctx.font = `800 ${fontPx}px "JetBrains Mono", monospace`;
  const tw = ctx.measureText(text).width;
  ctx.restore();
  return tw + 10 * sc;
}

function replayDrawBadge(ctx, x, y, text, borderColor, textColor, bgColor, sc, fontPx) {
  ctx.save();
  ctx.font = `800 ${fontPx}px "JetBrains Mono", monospace`;
  const padX = 5 * sc;
  const tw = ctx.measureText(text).width;
  const bw = tw + padX * 2;
  const bh = fontPx + 6 * sc;
  ctx.fillStyle = bgColor;
  replayRoundRect(ctx, x, y - bh / 2, bw, bh, 4 * sc);
  ctx.fill();
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = Math.max(1, 1.2 * sc);
  ctx.stroke();
  ctx.fillStyle = textColor;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(text, x + padX, y + 0.5 * sc);
  ctx.restore();
  return bw;
}

function replaySampleAt(timeline, key, u) {
  const { frames, totalLaps } = timeline;
  const cl = Math.max(0, Math.min(totalLaps, u));
  const l0 = Math.floor(cl);
  const l1 = Math.min(totalLaps, l0 + 1);
  const a = frames[l0][key];
  const b = frames[l1][key];
  const f = replaySmoothstep(cl - l0);
  const pos = a.pos + (b.pos - a.pos) * f;
  const gapSec = a.gapSec + (b.gapSec - a.gapSec) * f;
  const curSnap = cl - l0 >= 0.45 ? b : a;
  return {
    pos,
    gapSec,
    lapsDown: curSnap.lapsDown,
    state: curSnap.state,
    tyre: curSnap.tyre,
    pitting: Boolean(curSnap.pitting),
  };
}
function replayDrawScene(ctx, width, height, timeline, tFloat, aspectMode = '16:9') {
  const isShorts = aspectMode === '9:16';
  const sc = isShorts ? width / 1080 : width / 1600;
  const { drivers, totalLaps, scByLap, refFullGapSec, fastest, trackId, title, subtitle, groupName } = timeline;
  const n = Math.max(1, drivers.length);
  const clampedT = Math.max(0, Math.min(totalLaps, tFloat));

  ctx.fillStyle = '#07090e';
  ctx.fillRect(0, 0, width, height);

  const headerH = (isShorts ? 210 : 116) * sc;
  const bottomAxisH = (isShorts ? 72 : 46) * sc;

  const bannerGrad = ctx.createLinearGradient(0, 0, width, headerH);
  bannerGrad.addColorStop(0, '#990500');
  bannerGrad.addColorStop(0.42, '#dc0600');
  bannerGrad.addColorStop(0.75, '#1b0d14');
  bannerGrad.addColorStop(1, '#0b0e16');
  ctx.fillStyle = bannerGrad;
  ctx.fillRect(0, 0, width, headerH);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width, headerH);
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.035)';
  for (let sx = width * 0.52; sx < width + 220; sx += 40 * sc) {
    ctx.beginPath();
    ctx.moveTo(sx, headerH);
    ctx.lineTo(sx + 60 * sc, 0);
    ctx.lineTo(sx + 80 * sc, 0);
    ctx.lineTo(sx + 20 * sc, headerH);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(0, headerH - Math.max(1, 2 * sc), width, Math.max(1, 2 * sc));

  const padX = (isShorts ? 32 : 34) * sc;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  const kickerText = `F1 26 · ${SEASON_TITLE.toUpperCase()}${groupName ? ` · ${groupName.toUpperCase()}` : ''}`;
  ctx.font = `800 ${(isShorts ? 20 : 13.5) * sc}px "Titillium Web", sans-serif`;
  ctx.fillStyle = 'rgba(255,255,255,0.86)';
  ctx.fillText(kickerText, padX, (isShorts ? 24 : 13) * sc);

  const titleFontPx = (isShorts ? 44 : 33) * sc;
  ctx.font = `900 ${titleFontPx}px "Titillium Web", sans-serif`;
  ctx.fillStyle = '#ffffff';
  const maxTitleW = width * (isShorts ? 0.64 : 0.62);
  let fittedTitle = title;
  while (ctx.measureText(fittedTitle).width > maxTitleW && fittedTitle.length > 6) {
    fittedTitle = fittedTitle.slice(0, -2) + '…';
  }
  ctx.fillText(fittedTitle, padX, (isShorts ? 52 : 31) * sc);

  const subY = (isShorts ? 106 : 70) * sc;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 4 * sc;
  ctx.shadowOffsetY = 1 * sc;
  ctx.font = `600 ${(isShorts ? 21 : 15) * sc}px "Titillium Web", sans-serif`;
  ctx.fillStyle = 'rgba(255,255,255,0.90)';
  ctx.fillText(subtitle, padX, subY);

  // Jól olvasható, fehér leggyorsabb kör szöveg a fejlécben
  if (fastest) {
    const flInline = `  |  Leggy. kör: ${fastest.driverName} (${fastest.timeStr})`;
    const flLine = `Leggy. kör: ${fastest.driverName} (${fastest.timeStr})`;
    const subW = ctx.measureText(subtitle).width;
    ctx.font = `700 ${(isShorts ? 21 : 15) * sc}px "Titillium Web", sans-serif`;
    const flInlineW = ctx.measureText(flInline).width;
    ctx.fillStyle = '#ffffff';
    if (!isShorts && subW + flInlineW <= maxTitleW) {
      ctx.fillText(flInline, padX + subW, subY);
    } else {
      ctx.font = `700 ${(isShorts ? 18 : 13) * sc}px "Titillium Web", sans-serif`;
      ctx.fillText(flLine, padX, (isShorts ? 138 : 91) * sc);
    }
  }
  ctx.restore();

  ctx.textAlign = 'right';
  const curLapNum = clampedT < 0.05 ? 0 : Math.min(totalLaps, Math.floor(clampedT + 0.001) + (clampedT >= totalLaps ? 0 : 1));
  const lapLabel = clampedT < 0.05
    ? 'RAJT'
    : (clampedT >= totalLaps - 0.01 ? `CÉL · ${totalLaps}/${totalLaps}` : `KÖR ${curLapNum} / ${totalLaps}`);

  ctx.font = `700 ${(isShorts ? 20 : 13.5) * sc}px "JetBrains Mono", monospace`;
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText('@F1HL · f1hl', width - padX, (isShorts ? 24 : 13) * sc);

  const counterFontPx = (isShorts ? 40 : 28) * sc;
  ctx.font = `900 ${counterFontPx}px "JetBrains Mono", monospace`;
  const pillW = ctx.measureText(lapLabel).width + (isShorts ? 34 : 28) * sc;
  const pillH = (isShorts ? 58 : 44) * sc;
  const pillX = width - padX - pillW;
  const pillY = (isShorts ? 58 : 38) * sc;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  replayRoundRect(ctx, pillX, pillY, pillW, pillH, 8 * sc);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = Math.max(1, 1.5 * sc);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'middle';
  ctx.fillText(lapLabel, width - padX - (isShorts ? 17 : 14) * sc, pillY + pillH / 2 + 1 * sc);

  const activeSc = curLapNum >= 1 ? scByLap[curLapNum] : '';
  if (activeSc) {
    const scLabel = activeSc === 'VSC' ? 'VIRTUAL SAFETY CAR' : 'SAFETY CAR';
    const scFont = (isShorts ? 17 : 11.5) * sc;
    const scW = replayMeasureBadgeW(ctx, scLabel, sc, scFont);
    const scX = isShorts ? (width - padX - scW) : (pillX - scW - 12 * sc);
    const scY = isShorts ? (headerH - 34 * sc) : (pillY + pillH / 2);
    replayDrawBadge(ctx, scX, scY, scLabel, '#facc15', '#111827', '#facc15', sc, scFont);
  }

  const arenaTop = headerH + (isShorts ? 14 : 10) * sc;
  const arenaBottom = height - bottomAxisH;
  const arenaH = Math.max(120, arenaBottom - arenaTop);
  const rowH = arenaH / n;

  const leftRankW = (isShorts ? 72 : 62) * sc;
  const rightDriverW = (isShorts ? 325 : 315) * sc;
  const plotLeft = leftRankW;
  const plotRight = width - rightDriverW;
  const plotW = Math.max(180, plotRight - plotLeft);

  replayDrawCircuitWatermark(
    ctx,
    plotLeft + plotW * 0.54,
    arenaTop + arenaH * 0.5,
    plotW * 0.65,
    arenaH * 0.52,
    trackId,
    sc,
  );

  for (let i = 0; i < n; i++) {
    const ry = arenaTop + i * rowH;
    if (i % 2 === 1) {
      ctx.fillStyle = 'rgba(255,255,255,0.018)';
      ctx.fillRect(0, ry, width, rowH);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.fillRect(plotLeft, ry + rowH - 1, plotW, 1);
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const rankFontPx = Math.min(rowH * 0.60, (isShorts ? 28 : 21) * sc);
  ctx.font = `900 ${rankFontPx}px "Titillium Web", sans-serif`;
  for (let i = 0; i < n; i++) {
    const ry = arenaTop + (i + 0.5) * rowH;
    ctx.fillStyle = i === 0 ? '#facc15' : (i === 1 ? '#e2e8f0' : (i === 2 ? '#f59e0b' : '#64748b'));
    ctx.fillText(String(i + 1), leftRankW * 0.5, ry);
  }

  const windowLaps = isShorts ? 3.8 : 5.4;
  const headX = plotLeft + plotW * (isShorts ? 0.79 : 0.84);
  const lapToX = (lap) => headX - (clampedT - lap) * ((headX - plotLeft) / windowLaps);
  const posToY = (posVal) => arenaTop + (posVal - 0.5) * rowH;

  ctx.save();
  ctx.beginPath();
  ctx.rect(plotLeft, arenaTop - 4 * sc, plotW, arenaH + bottomAxisH);
  ctx.clip();

  const minTick = Math.max(0, Math.floor(clampedT - windowLaps) - 1);
  const maxTick = Math.min(totalLaps, Math.ceil(clampedT + 2));

  for (let lap = minTick; lap <= maxTick; lap++) {
    const lx = lapToX(lap);
    if (lx < plotLeft - 30 || lx > plotRight + 30) continue;

    const isFinish = lap === totalLaps;
    const isStart = lap === 0;
    const scType = lap >= 1 ? scByLap[lap] : '';

    ctx.beginPath();
    if (isFinish) {
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = Math.max(1.5, 2.2 * sc);
    } else if (scType) {
      ctx.setLineDash([4 * sc, 4 * sc]);
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
      ctx.lineWidth = Math.max(1.2, 1.8 * sc);
    } else {
      ctx.setLineDash([3 * sc, 5 * sc]);
      ctx.strokeStyle = isStart ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
    }
    ctx.moveTo(lx, arenaTop);
    ctx.lineTo(lx, arenaBottom);
    ctx.stroke();
    ctx.setLineDash([]);

    if (scType) {
      replayDrawBadge(
        ctx,
        lx - (isShorts ? 22 : 18) * sc,
        arenaTop + (isShorts ? 14 : 11) * sc,
        scType,
        '#facc15',
        '#111827',
        '#facc15',
        sc,
        (isShorts ? 14 : 10.5) * sc,
      );
    }

    const tickLabel = isStart ? 'RAJT' : (isFinish ? 'CÉL' : String(lap));
    ctx.font = `${isFinish || isStart ? '800' : '600'} ${(isShorts ? 22 : 14.5) * sc}px "JetBrains Mono", monospace`;
    ctx.fillStyle = isFinish ? '#ffffff' : (scType ? '#facc15' : '#94a3b8');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tickLabel, lx, arenaBottom + bottomAxisH * 0.45);
  }
  ctx.restore();

  const samples = drivers.map((m) => ({
    m,
    cur: replaySampleAt(timeline, m.key, clampedT),
  }));

  const carH = Math.min(rowH * 0.80, (isShorts ? 44 : 32) * sc);
  const carW = carH * (320 / 92);
  const minNoseX = plotLeft + carW + 10 * sc;
  const usableSpan = Math.max(80 * sc, headX - minNoseX);

  const sampleCoords = samples.map(({ m, cur }) => {
    const isOut = cur.state === 'DNF' || cur.state === 'DSQ';
    const isFastest = Boolean(fastest && m.key === fastest.key);
    const offsetPx = replayGapOffsetPx(cur.gapSec, cur.lapsDown, isOut, refFullGapSec, usableSpan);
    const noseX = Math.max(minNoseX, headX - offsetPx);
    const tailX = noseX - carW;
    const cy = posToY(cur.pos);
    return { m, cur, isOut, isFastest, offsetPx, noseX, tailX, cy };
  });

  // 1. VILÁGÍTÓ POZÍCIÓCSÍKOK (csapatszínben)
  const leftEdgeLap = Math.max(0, clampedT - windowLaps);
  const stepsCount = 28;
  const trailSpan = Math.max(0.001, clampedT - leftEdgeLap);

  ctx.save();
  ctx.beginPath();
  ctx.rect(plotLeft, arenaTop, plotRight - plotLeft, arenaH);
  ctx.clip();

  for (const item of sampleCoords) {
    if (clampedT <= 0.02) continue;
    const { m, isOut, tailX, cy } = item;
    const rgb = replayHexToRgb(m.livery.trail);
    const endX = Math.max(plotLeft + 2, tailX + 4 * sc);

    const pts = [];
    for (let s = 0; s <= stepsCount; s++) {
      const frac = s / stepsCount;
      const u = leftEdgeLap + trailSpan * frac;
      const su = replaySampleAt(timeline, m.key, u);
      const px = plotLeft + (endX - plotLeft) * frac;
      const py = posToY(su.pos);
      pts.push([px, py]);
    }
    pts[pts.length - 1][1] = cy;

    const gradOuter = ctx.createLinearGradient(plotLeft, 0, endX, 0);
    gradOuter.addColorStop(0, `rgba(${rgb}, 0)`);
    gradOuter.addColorStop(0.55, `rgba(${rgb}, ${isOut ? 0.06 : 0.16})`);
    gradOuter.addColorStop(1, `rgba(${rgb}, ${isOut ? 0.10 : 0.34})`);

    ctx.beginPath();
    pts.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = gradOuter;
    ctx.lineWidth = Math.max(4, (isShorts ? 11 : 8) * sc);
    ctx.stroke();

    const gradCore = ctx.createLinearGradient(plotLeft, 0, endX, 0);
    gradCore.addColorStop(0, `rgba(${rgb}, 0)`);
    gradCore.addColorStop(0.35, `rgba(${rgb}, ${isOut ? 0.15 : 0.45})`);
    gradCore.addColorStop(1, `rgba(${rgb}, ${isOut ? 0.25 : 0.96})`);

    ctx.beginPath();
    pts.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.strokeStyle = gradCore;
    ctx.lineWidth = Math.max(1.5, (isShorts ? 3.5 : 2.5) * sc);
    ctx.stroke();

    ctx.strokeStyle = `rgba(${rgb}, ${isOut ? 0.08 : 0.20})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(item.noseX + 4 * sc, cy);
    ctx.lineTo(plotRight - 4 * sc, cy);
    ctx.stroke();
  }
  ctx.restore();

  // 2. EREDETI F1 CSAPATFESTÉSŰ AUTÓK + DISZKRÉT LILA ALVÁZCSÍK ÉS STOPPER IKON
  const badgeFontPx = Math.max(8, Math.min(rowH * 0.40, (isShorts ? 16 : 11) * sc));
  const tinyChipSz = Math.min(rowH * 0.56, (isShorts ? 18 : 12) * sc);

  for (const item of sampleCoords) {
    const { m, cur, isOut, isFastest, noseX, tailX, cy } = item;

    if (isFastest) {
      ctx.fillStyle = 'rgba(168, 85, 247, 0.72)';
      ctx.fillRect(tailX + carW * 0.225, cy + carH * 0.36, carW * 0.55, Math.max(1.5, 2 * sc));
    }

    const sprite = replayGetCarSprite(m.driver.team_name, cur.tyre, isOut);
    ctx.drawImage(sprite, noseX - carW, cy - carH * 0.56, carW, carH);

    let badgeX = noseX + (isShorts ? 10 : 8) * sc;
    if (isOut) {
      badgeX += replayDrawBadge(ctx, badgeX, cy, cur.state, 'rgba(248,113,113,0.55)', '#fca5a5', 'rgba(15,23,42,0.92)', sc, badgeFontPx) + 5 * sc;
    } else if (cur.lapsDown > 0) {
      badgeX += replayDrawBadge(ctx, badgeX, cy, `+${cur.lapsDown} KÖR`, 'rgba(250,204,21,0.55)', '#fde68a', 'rgba(15,23,42,0.92)', sc, badgeFontPx) + 5 * sc;
    }
    if (!isOut && cur.pitting) {
      badgeX += replayDrawBadge(ctx, badgeX, cy, 'BOX', 'rgba(56,189,248,0.7)', '#e0f2fe', 'rgba(12,74,110,0.92)', sc, badgeFontPx) + 5 * sc;
    }
    if (isFastest && !isOut) {
      const fitsRight = badgeX + tinyChipSz <= plotRight - 6 * sc;
      const chipX = fitsRight ? badgeX : Math.max(plotLeft + 4 * sc, tailX - tinyChipSz - 6 * sc);
      replayDrawStopwatchChip(ctx, chipX, cy, tinyChipSz, sc);
    }
  }

  // 3. JOBB OLDALI PILÓTA OSZLOP (diszkrét F1 TV lila stopperikon a név előtt)
  const avatarR = Math.min(rowH * 0.38, (isShorts ? 24 : 13.5) * sc);
  const avatarX = plotRight + (isShorts ? 24 : 18) * sc;
  const nameX = avatarX + avatarR + (isShorts ? 14 : 11) * sc;
  const gapRightX = width - (isShorts ? 22 : 18) * sc;
  const nameFontPx = Math.min(rowH * 0.54, (isShorts ? 24 : 16) * sc);
  const gapFontPx = Math.min(rowH * 0.44, (isShorts ? 18 : 13) * sc);
  const chipSz = Math.min(rowH * 0.58, (isShorts ? 22 : 14) * sc);

  for (const item of sampleCoords) {
    const { m, cur, isOut, isFastest, cy } = item;
    ctx.save();
    if (isOut) ctx.globalAlpha = 0.45;

    ctx.fillStyle = '#0f131d';
    ctx.beginPath();
    ctx.arc(avatarX, cy, avatarR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = m.livery.trail;
    ctx.lineWidth = Math.max(1.5, (isShorts ? 3 : 2.2) * sc);
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = `800 ${Math.max(8, avatarR * 0.85)}px "Titillium Web", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(m.initials, avatarX, cy + 0.5 * sc);

    if (cur.tyre && !isOut) {
      const tr = Math.max(3, avatarR * 0.36);
      ctx.fillStyle = cur.tyre.color;
      ctx.beginPath();
      ctx.arc(avatarX + avatarR * 0.78, cy + avatarR * 0.65, tr, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#07090e';
      ctx.lineWidth = Math.max(1, 1.5 * sc);
      ctx.stroke();
    }

    let nameStartX = nameX;
    if (isFastest) {
      replayDrawStopwatchChip(ctx, nameX, cy, chipSz, sc);
      nameStartX = nameX + chipSz + 5 * sc;
    }

    const gapText = replayFormatGapText(cur.gapSec, cur.lapsDown, cur.state, Math.round(cur.pos) === 1 && !isOut);
    ctx.font = `700 ${gapFontPx}px "JetBrains Mono", monospace`;
    const gapW = ctx.measureText(gapText).width + (isShorts ? 14 : 10) * sc;
    const availNameW = Math.max(40, gapRightX - gapW - nameStartX);

    ctx.font = `800 ${nameFontPx}px "Titillium Web", sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isOut ? '#94a3b8' : '#ffffff';
    let label = m.driver.name;
    while (ctx.measureText(label).width > availNameW && label.length > 4) {
      label = label.slice(0, -2) + '…';
    }
    ctx.fillText(label, nameStartX, cy);

    ctx.font = `700 ${gapFontPx}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'right';
    ctx.fillStyle = isOut
      ? '#f87171'
      : (Math.round(cur.pos) === 1 ? '#facc15' : (cur.lapsDown > 0 ? '#fde68a' : '#94a3b8'));
    ctx.fillText(gapText, gapRightX, cy);

    ctx.restore();
  }
}
function renderReplay(el, ctx) {
  const timeline = buildReplayTimeline(ctx);
  if (!timeline.canReplay) {
    el.innerHTML = `
      <div class="panel p-10 text-center">
        <div class="text-3xl mb-2.5 opacity-80">🎬</div>
        <div class="text-lg font-bold text-white">Ehhez a futamhoz nincs elég adat az animációhoz</div>
        <div class="text-sm text-slate-400 mt-1 max-w-lg mx-auto">
          A verseny-animáció csak azoknál a futamoknál érhető el, ahol legalább az első körökről valós körönkénti adatok állnak rendelkezésre.
        </div>
      </div>`;
    return () => {};
  }

  let playing = true;
  let speed = 1;
  let tFloat = 0;
  let rafId = null;
  let lastTs = null;

  el.innerHTML = `
    <div id="rp-player-shell" class="panel p-4 md:p-5 space-y-3 bg-ink-950">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div class="kicker">F1 TV stílusú visszajátszó · 16:9</div>
          <h2 class="text-lg font-bold text-white flex flex-wrap items-center gap-2">
            <span>Animált körönkénti verseny-összefoglaló</span>
            <span class="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold">Valós köradatokból</span>
            ${timeline.fastest
              ? `<span class="px-2 py-0.5 rounded bg-purple-500/10 border border-purple-400/20 text-purple-300/90 text-[11px] font-semibold">⏱ Leggy. kör: ${esc(timeline.fastest.driverName)} (${esc(timeline.fastest.timeStr)})</span>`
              : ''}
          </h2>
        </div>

        <button id="rp-fullscreen" type="button" class="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-bold transition">
          ⛶ Teljes képernyő
        </button>
      </div>

      <div class="flex flex-wrap items-center gap-3 bg-ink-900/70 border border-white/5 rounded-xl px-3.5 py-2.5">
        <button id="rp-play" type="button" class="px-3.5 py-1.5 rounded-lg bg-f1red hover:bg-red-600 text-white text-xs font-bold min-w-[96px] transition">⏸ Szünet</button>
        <button id="rp-restart" type="button" class="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-slate-200 text-xs font-semibold transition">↺ Elejére</button>
        <div class="flex items-center gap-1 bg-black/30 rounded-lg p-1 border border-white/5">
          ${[0.5, 1, 2, 4].map((sp) => `
            <button type="button" data-speed="${sp}" class="rp-spd px-2 py-0.5 rounded text-xs font-bold transition ${sp === 1 ? 'bg-white/20 text-white' : 'text-slate-400 hover:text-white'}">${sp}×</button>`).join('')}
        </div>
        <input id="rp-scrub" type="range" min="0" max="1000" value="0" class="flex-1 min-w-[160px] accent-red-600 cursor-pointer">
        <span id="rp-lap-readout" class="num text-xs font-bold text-white min-w-[92px] text-right">RAJT · 0 / ${timeline.totalLaps}</span>
      </div>

      <div class="w-full flex justify-center items-center bg-black/45 rounded-xl border border-white/5 p-2 md:p-3 overflow-hidden">
        <canvas id="rp-canvas" width="1600" height="900" class="block rounded-lg shadow-2xl w-full h-auto"></canvas>
      </div>
    </div>`;

  const shellEl = el.querySelector('#rp-player-shell');
  const canvas = el.querySelector('#rp-canvas');
  const ctx2d = canvas.getContext('2d');
  const btnPlay = el.querySelector('#rp-play');
  const btnRestart = el.querySelector('#rp-restart');
  const btnFullscreen = el.querySelector('#rp-fullscreen');
  const scrub = el.querySelector('#rp-scrub');
  const readout = el.querySelector('#rp-lap-readout');

  const LAPS_PER_SEC_AT_1X = Math.max(0.75, Math.min(1.6, timeline.totalLaps / 40));

  function syncUi() {
    btnPlay.textContent = playing ? '⏸ Szünet' : '▶ Lejátszás';
    scrub.value = String(Math.round((tFloat / timeline.totalLaps) * 1000));
    if (tFloat < 0.05) {
      readout.textContent = `RAJT · 0 / ${timeline.totalLaps}`;
    } else if (tFloat >= timeline.totalLaps - 0.01) {
      readout.textContent = `CÉL · ${timeline.totalLaps} / ${timeline.totalLaps}`;
    } else {
      readout.textContent = `Kör ${tFloat.toFixed(1)} / ${timeline.totalLaps}`;
    }
  }

  function renderFrame() {
    replayDrawScene(ctx2d, canvas.width, canvas.height, timeline, tFloat, '16:9');
    syncUi();
  }

  function loop(ts) {
    if (lastTs == null) lastTs = ts;
    const dt = Math.min(0.08, (ts - lastTs) / 1000);
    lastTs = ts;
    if (playing) {
      tFloat += dt * LAPS_PER_SEC_AT_1X * speed;
      if (tFloat >= timeline.totalLaps) {
        tFloat = timeline.totalLaps;
        playing = false;
      }
      renderFrame();
    }
    rafId = requestAnimationFrame(loop);
  }

  function onFsChange() {
    const isFs = document.fullscreenElement === shellEl;
    btnFullscreen.textContent = isFs ? '✕ Kilépés teljes képernyőből' : '⛶ Teljes képernyő';
    canvas.style.maxHeight = isFs ? 'calc(100vh - 135px)' : '';
    canvas.style.width = isFs ? 'auto' : '100%';
    canvas.style.maxWidth = '100%';
  }

  btnFullscreen.addEventListener('click', () => {
    if (document.fullscreenElement === shellEl) {
      document.exitFullscreen().catch(() => {});
    } else if (shellEl.requestFullscreen) {
      shellEl.requestFullscreen().catch(() => {});
    }
  });
  document.addEventListener('fullscreenchange', onFsChange);

  btnPlay.addEventListener('click', () => {
    if (!playing && tFloat >= timeline.totalLaps - 0.01) tFloat = 0;
    playing = !playing;
    lastTs = null;
    syncUi();
  });

  btnRestart.addEventListener('click', () => {
    tFloat = 0;
    playing = true;
    lastTs = null;
    renderFrame();
  });

  el.querySelectorAll('.rp-spd').forEach((btn) => {
    btn.addEventListener('click', () => {
      speed = Number(btn.dataset.speed) || 1;
      el.querySelectorAll('.rp-spd').forEach((b) => {
        const on = Number(b.dataset.speed) === speed;
        b.className = `rp-spd px-2 py-0.5 rounded text-xs font-bold transition ${on ? 'bg-white/20 text-white' : 'text-slate-400 hover:text-white'}`;
      });
    });
  });

  scrub.addEventListener('input', () => {
    playing = false;
    tFloat = (Number(scrub.value) / 1000) * timeline.totalLaps;
    renderFrame();
  });

  renderFrame();
  rafId = requestAnimationFrame(loop);

  return () => {
    if (rafId != null) cancelAnimationFrame(rafId);
    document.removeEventListener('fullscreenchange', onFsChange);
    if (document.fullscreenElement === shellEl) {
      document.exitFullscreen().catch(() => {});
    }
  };
}

// --- js/views/tabs/tyres.js ---
// Gumistratégia: Gantt-sávdiagram + In/Out-lap + Etap átlagtempó + Leghosszabb etap + ms Kerékcsere-idő


function tyBuildScSet(safetyCarPeriods) {
  const s = new Set();
  for (const p of safetyCarPeriods || []) {
    const start = Number(p?.start_lap || 0);
    const end = Math.max(start, Number(p?.end_lap || start));
    for (let l = start; l <= end; l++) {
      if (l >= 1) s.add(l);
    }
  }
  return s;
}

function tyAnalyzeDriverStints(d, totalLaps, scSet) {
  const allLaps = d.laps || [];
  const lapMap = d._lapMap || new Map(allLaps.map((l) => [l.lap, l]));
  const rawCleanAll = allLaps.filter((l) => l.lap_time_ms > 0 && !isOutlierLap(d, l) && !scSet.has(l.lap)).map((l) => l.lap_time_ms);
  const globalMed = median(rawCleanAll);

  return (d.tyre_stints || []).map((st, idx, arr) => {
    const start = Math.max(1, Number(st.start_lap || 1));
    const end = Math.max(start, Math.min(totalLaps, Number(st.end_lap || start)));
    const len = end - start + 1;
    const isFirst = idx === 0;
    const isLast = idx === arr.length - 1;

    const outLapMs = !isFirst ? (lapMap.get(start)?.lap_time_ms || null) : null;
    const inLapMs = !isLast ? (lapMap.get(end)?.lap_time_ms || null) : null;

    const stintLaps = allLaps.filter((l) => l.lap >= start && l.lap <= end && l.lap_time_ms > 0);
    const stintValidAll = stintLaps.filter((l) => l.valid).map((l) => l.lap_time_ms);
    const bestStintMs = stintValidAll.length ? Math.min(...stintValidAll) : null;

    const cleanLaps = stintLaps.filter((l) => {
      if (isOutlierLap(d, l) || scSet.has(l.lap)) return false;
      if (isFinite(globalMed) && (l.lap_time_ms > globalMed * 1.09 || l.lap_time_ms < globalMed * 0.92)) return false;
      return true;
    });
    const cleanAvgMs = cleanLaps.length
      ? Math.round(cleanLaps.reduce((s, l) => s + l.lap_time_ms, 0) / cleanLaps.length)
      : null;

    let estPitLossMs = null;
    if (outLapMs && cleanLaps.length && isFinite(globalMed)) {
      const prevStintInMs = !isFirst ? (lapMap.get(start - 1)?.lap_time_ms || null) : null;
      if (prevStintInMs) {
        const loss = prevStintInMs + outLapMs - 2 * globalMed;
        if (loss > 4000 && loss < 60000) estPitLossMs = Math.round(loss);
      }
    }

    return {
      idx,
      stint: st,
      info: tyreInfo(st.compound_visual),
      start,
      end,
      len,
      outLapMs,
      inLapMs,
      cleanAvgMs,
      bestStintMs,
      pitStopMs: st.pit_stop_ms || null,
      pitLaneMs: st.pit_lane_ms || null,
      estPitLossMs,
    };
  });
}
function renderTyreStints(el, ctx) {
  const { drivers, maxLaps, safetyCarPeriods } = ctx;
  const hasAnyStints = drivers.some((d) => (d.tyre_stints || []).length > 0);
  if (!hasAnyStints) {
    el.innerHTML = `<div class="panel p-10 text-center">
      <div class="text-3xl mb-2">🛞</div>
      <div class="text-lg font-bold text-white">Nincs elég adat a gumistratégiához</div>
      <div class="text-sm text-slate-400 mt-1">Ehhez a futamhoz nem áll rendelkezésre elegendő gumistratégia-adat.</div>
    </div>`;
    return;
  }

  const total = Math.max(maxLaps, 1);
  const scSet = tyBuildScSet(safetyCarPeriods);

  const analyzed = drivers.map((d) => ({
    driver: d,
    stints: tyAnalyzeDriverStints(d, total, scSet),
  }));

  // Leggyorsabb álló kerékcsere + leghosszabb etap keresése (100% valós adatokból)
  const allPitStops = [];
  const allStints = [];
  for (const row of analyzed) {
    for (const s of row.stints) {
      if (s.pitStopMs && s.pitStopMs > 0) {
        allPitStops.push({ driver: row.driver, stint: s });
      }
      if (s.len >= 1) {
        allStints.push({ driver: row.driver, stint: s });
      }
    }
  }
  allPitStops.sort((a, b) => a.stint.pitStopMs - b.stint.pitStopMs);
  const fastestPit = allPitStops[0] || null;
  allStints.sort((a, b) =>
    b.stint.len - a.stint.len
    || (a.stint.cleanAvgMs || Infinity) - (b.stint.cleanAvgMs || Infinity)
    || (a.driver.position || 999) - (b.driver.position || 999),
  );
  const longestStint = allStints[0] || null;

  const legendIds = [...new Set(drivers.flatMap((d) => d.tyre_stints.map((s) => s.compound_visual)))];
  const tickStep = total <= 25 ? 2 : total <= 55 ? 5 : 10;
  const ticks = [];
  for (let lap = 1; lap <= total; lap += tickStep) ticks.push(lap);
  if (ticks[ticks.length - 1] !== total) ticks.push(total);

  const ganttRows = analyzed.map(({ driver: d, stints }) => {
    const stintsHtml = stints.map((s) => {
      const t = s.info;
      const leftPct = ((s.start - 1) / total) * 100;
      const widthPct = (s.len / total) * 100;
      const label = widthPct >= 14 ? `${t.name} (${s.len})` : widthPct >= 7 ? `${t.short}·${s.len}` : t.short;
      const tipParts = [
        `${t.name}${s.stint.compound_actual_name ? ` (${s.stint.compound_actual_name})` : ''}: ${s.start}–${s.end}. kör (${s.len} kör)`,
      ];
      if (s.cleanAvgMs) tipParts.push(`Átlagtempó: ${fmtLap(s.cleanAvgMs)}`);
      if (s.pitStopMs) tipParts.push(`Kerékcsere: ${fmtPitStopMs(s.pitStopMs)}`);
      if (s.pitLaneMs) tipParts.push(`Bokszutca: ${fmtPitStopMs(s.pitLaneMs)}`);
      const pit = s.idx > 0
        ? `<div class="pit-marker" style="left:${leftPct.toFixed(3)}%" title="Bokszkiállás a ${s.start - 1}. kör végén${s.pitStopMs ? ` · Kerékcsere: ${fmtPitStopMs(s.pitStopMs)}` : ''}"></div>`
        : '';
      return `${pit}<div class="stint" style="left:${leftPct.toFixed(3)}%;width:${widthPct.toFixed(3)}%;background:${t.color};color:${t.text}" title="${esc(tipParts.join(' · '))}">${esc(label)}</div>`;
    }).join('');

    return `
    <div class="grid grid-cols-12 items-center gap-2 py-1.5 border-b border-white/[0.04] last:border-0">
      <div class="col-span-4 sm:col-span-3 flex items-center gap-2 min-w-0 pr-2">
        <span class="num text-xs text-slate-500 w-6 text-right shrink-0">${d.position || '—'}</span>
        <span class="team-bar !h-5 shrink-0" style="background:${d._color}"></span>
        <span class="font-semibold text-sm text-white truncate" title="${esc(d.name)} (${esc(d.team_name)})">${esc(d.name)}</span>
      </div>
      <div class="col-span-7 sm:col-span-8 relative h-8 bg-ink-900/90 rounded-md overflow-hidden border border-white/[0.04]">
        ${stintsHtml || '<div class="text-xs text-slate-600 leading-8 px-2">Nincs gumiadat</div>'}
      </div>
      <div class="col-span-1 text-right num text-xs text-slate-400">
        ${d.num_pit_stops} <span class="hidden sm:inline">kiáll.</span>
      </div>
    </div>`;
  }).join('');

  const hasDetailData = analyzed.some((r) => r.stints.length > 0 && ((r.driver.laps?.length || 0) > 0 || r.stints.some((s) => s.pitStopMs || s.pitLaneMs)));

  const renderDetails = (openAll = false) => {
    const box = el.querySelector('#ty-details-list');
    if (!box) return;
    box.innerHTML = analyzed
      .filter((r) => r.stints.length > 0)
      .map(({ driver: d, stints }, dIdx) => {
        const bestDrvPit = Math.min(...stints.map((s) => s.pitStopMs || Infinity));
        const rows = stints.map((s) => {
          const isRaceBestPit = fastestPit && s.pitStopMs && s.pitStopMs === fastestPit.stint.pitStopMs;
          const pitCol = s.pitStopMs
            ? `<span class="num font-bold ${isRaceBestPit ? 'text-purple-300' : 'text-white'}">${fmtPitStopMs(s.pitStopMs)}</span>`
            : (s.idx > 0 ? '<span class="text-slate-600">—</span>' : '<span class="text-slate-600 text-xs">Rajt</span>');
          const laneCol = s.pitLaneMs
            ? `<span class="num text-slate-300">${fmtPitStopMs(s.pitLaneMs)}</span>`
            : (s.estPitLossMs ? `<span class="num text-slate-400 text-xs" title="Bevezető + kivezető kör alapján becsült teljes boxveszteség">~${(s.estPitLossMs / 1000).toFixed(1)} mp (becs.)</span>` : '<span class="text-slate-600">—</span>');
          return `
          <tr>
            <td class="num text-center text-slate-400">${s.idx + 1}.</td>
            <td><div class="flex items-center gap-2">${tyreBadge(s.stint)}<span class="text-slate-200 text-xs font-semibold">${esc(s.info.name)}</span></div></td>
            <td class="num text-slate-300">${s.start}–${s.end}. kör <span class="text-slate-500">(${s.len})</span></td>
            <td class="num text-white font-semibold">${s.cleanAvgMs ? fmtLap(s.cleanAvgMs) : '—'}</td>
            <td class="num text-slate-300">${s.bestStintMs ? fmtLap(s.bestStintMs) : '—'}</td>
            <td class="num text-sky-300">${s.outLapMs ? fmtLap(s.outLapMs) : '<span class="text-slate-600">—</span>'}</td>
            <td class="num text-amber-300">${s.inLapMs ? fmtLap(s.inLapMs) : '<span class="text-slate-600">—</span>'}</td>
            <td>${pitCol}</td>
            <td>${laneCol}</td>
          </tr>`;
        }).join('');

        return `
        <details class="rounded-lg border border-white/10 bg-ink-900/60 overflow-hidden" ${openAll || dIdx < 3 ? 'open' : ''}>
          <summary class="px-4 py-3 flex flex-wrap items-center justify-between gap-3 hover:bg-white/[0.03]">
            <div class="flex items-center gap-3 min-w-0">
              <svg class="chev w-4 h-4 text-slate-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M9 6l6 6-6 6"/></svg>
              <span class="num font-bold text-slate-400 w-7">P${d.position || '—'}</span>
              <span class="team-bar !h-5" style="background:${d._color}"></span>
              <span class="font-bold text-white truncate">${esc(d.name)}</span>
              <span class="text-xs text-slate-400 hidden sm:inline">${esc(d.team_name)}</span>
            </div>
            <div class="flex flex-wrap items-center gap-3 text-xs">
              <div class="flex items-center gap-1">${stints.map((s) => tyreBadge(s.stint)).join('<span class="text-slate-600">›</span>')}</div>
              ${isFinite(bestDrvPit) ? `<span class="px-2 py-0.5 rounded bg-purple-500/15 text-purple-200 num font-bold">⚡ ${fmtPitStopMs(bestDrvPit)}</span>` : ''}
            </div>
          </summary>
          <div class="border-t border-white/5 overflow-x-auto">
            <table class="data-table text-xs md:text-sm">
              <thead><tr>
                <th class="text-center w-12">Etap</th>
                <th>Gumi</th>
                <th>Körök</th>
                <th>Tiszta átlag</th>
                <th>Legjobb</th>
                <th>Out-lap</th>
                <th>In-lap</th>
                <th>Kerékcsere</th>
                <th>Bokszutca</th>
              </tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </details>`;
      }).join('');
  };

  const highlightCards = (fastestPit || longestStint) ? `
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
      ${fastestPit ? `
      <div class="panel p-4 border border-purple-500/35">
        <div class="kicker">DHL · Leggyorsabb kerékcsere</div>
        <div class="flex items-center justify-between gap-3 mt-2">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="team-bar !h-7" style="background:${fastestPit.driver._color}"></span>
            <div class="min-w-0">
              <div class="text-lg font-black text-white truncate">${esc(fastestPit.driver.name)}</div>
              <div class="text-xs text-slate-400">${esc(fastestPit.driver.team_name)} · ${fastestPit.stint.start - 1}. kör · → ${esc(fastestPit.stint.info.name)}</div>
            </div>
          </div>
          <div class="text-right shrink-0">
            <div class="num text-2xl font-black text-purple-300">${fmtPitStopMs(fastestPit.stint.pitStopMs)}</div>
            ${fastestPit.stint.pitLaneMs ? `<div class="text-[11px] text-slate-400 num">Bokszutca: ${fmtPitStopMs(fastestPit.stint.pitLaneMs)}</div>` : ''}
          </div>
        </div>
      </div>` : ''}
      ${longestStint ? `
      <div class="panel p-4 border border-emerald-500/35">
        <div class="kicker">Maratoni szett · Leghosszabb etap</div>
        <div class="flex items-center justify-between gap-3 mt-2">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="team-bar !h-7" style="background:${longestStint.driver._color}"></span>
            <div class="min-w-0">
              <div class="text-lg font-black text-white truncate">${esc(longestStint.driver.name)}</div>
              <div class="text-xs text-slate-400">${esc(longestStint.stint.info.name)} (${longestStint.stint.start}–${longestStint.stint.end}. kör)${longestStint.stint.cleanAvgMs ? ` · Átlag: ${fmtLap(longestStint.stint.cleanAvgMs)}` : ''}</div>
            </div>
          </div>
          <div class="text-right shrink-0">
            <div class="num text-2xl font-black text-emerald-300">${longestStint.stint.len} kör</div>
          </div>
        </div>
      </div>` : ''}
    </div>` : '';

  el.innerHTML = `
    ${highlightCards}

    <div class="panel p-4 md:p-5 mb-5">
      <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <div class="kicker">Etapok és bokszkiállások</div>
          <h2 class="text-lg font-bold text-white">Gumistratégia idővonal (${total} kör)</h2>
        </div>
        <div class="flex flex-wrap items-center gap-3 text-xs">
          ${(legendIds.length ? legendIds : [16, 17, 18]).map((id) => {
            const t = TYRES[id] || tyreInfo(id);
            return `<span class="inline-flex items-center gap-1.5 text-slate-300">
              <span class="w-3 h-3 rounded-sm inline-block" style="background:${t.color}"></span>${esc(t.name)}
            </span>`;
          }).join('')}
          <span class="inline-flex items-center gap-1.5 text-slate-400">
            <span class="w-0.5 h-3.5 bg-white inline-block"></span>Bokszkiállás
          </span>
        </div>
      </div>

      <div class="overflow-x-auto">
        <div class="min-w-[640px]">
          <div class="grid grid-cols-12 gap-2 pb-2 mb-1 border-b border-white/10 text-[11px] text-slate-400 num">
            <div class="col-span-4 sm:col-span-3 pl-2 uppercase tracking-wider font-sans font-bold">Pilóta</div>
            <div class="col-span-7 sm:col-span-8 relative h-4">
              ${ticks.map((lap) => {
                const pct = ((lap - 0.5) / total) * 100;
                return `<span class="absolute -translate-x-1/2" style="left:${Math.min(98, Math.max(2, pct)).toFixed(2)}%">${lap}</span>`;
              }).join('')}
            </div>
            <div class="col-span-1 text-right uppercase tracking-wider font-sans font-bold">Box</div>
          </div>

          ${ganttRows}
        </div>
      </div>
    </div>

    ${hasDetailData ? `
    <div class="panel p-4 md:p-5">
      <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <div class="kicker">Etapelemzés</div>
          <h3 class="text-lg font-bold text-white">Etap tempó, in/out-lap &amp; bokszkiállás-idők</h3>
        </div>
        <div class="flex items-center gap-2 text-xs">
          <button type="button" id="ty-expand-all" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300">Mind kinyit</button>
          <button type="button" id="ty-collapse-all" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300">Mind becsuk</button>
        </div>
      </div>
      <div id="ty-details-list" class="flex flex-col gap-2"></div>
    </div>` : ''}`;

  if (hasDetailData) {
    renderDetails(false);
    el.querySelector('#ty-expand-all')?.addEventListener('click', () => renderDetails(true));
    el.querySelector('#ty-collapse-all')?.addEventListener('click', () => renderDetails(false));
  }
}

// --- js/views/tabs/events.js ---
// 5. fül: Speed Trap, Figyelmeztetések és Versenyesemények idővonala (Packet 2 & Packet 3)

const EVENT_STYLES = {
  safety_car: { label: 'Safety Car', badge: 'bg-amber-400/20 text-amber-300 border-amber-400/30' },
  penalty:    { label: 'Büntetés',   badge: 'bg-red-500/20 text-red-300 border-red-500/30' },
  overtake:   { label: 'Előzés',     badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
  retirement: { label: 'Kiesés',     badge: 'bg-rose-500/20 text-rose-300 border-rose-500/30' },
  fastest_lap:{ label: 'Leggy. kör', badge: 'bg-purple-500/20 text-purple-300 border-purple-500/30' },
  speed_trap: { label: 'Speed Trap', badge: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30' },
};

function fmtSessionSec(sec) {
  if (!sec || sec <= 0) return '—';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}
function renderEvents(el, ctx) {
  const { drivers, speedTrap, events } = ctx;
  const topSpeed = speedTrap[0];
  const minSpeed = speedTrap.length ? speedTrap[speedTrap.length - 1].speed_trap_kmh : 0;

  const warningsList = drivers
    .filter((d) => (d.corner_cutting_warnings || 0) > 0 || (d.total_warnings || 0) > 0 || (d.penalties_time_s || 0) > 0)
    .sort((a, b) => (b.penalties_time_s || 0) - (a.penalties_time_s || 0)
      || (b.corner_cutting_warnings || 0) - (a.corner_cutting_warnings || 0)
      || (b.total_warnings || 0) - (a.total_warnings || 0));

  const penaltyEvents = events.filter((e) => e.code === 'PENA');
  let activeCategory = 'all';

  el.innerHTML = `
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
      <div class="panel overflow-hidden">
        <div class="px-4 py-3 border-b border-white/5 flex items-center justify-between gap-2">
          <div>
            <div class="kicker">Mérési pont csúcssebesség</div>
            <h2 class="text-lg font-bold text-white">Speed Trap ranglista</h2>
          </div>
          ${topSpeed ? `
          <div class="text-right">
            <div class="num text-xl font-black text-cyan-300">${topSpeed.speed_trap_kmh.toFixed(1)} km/h</div>
            <div class="text-xs text-slate-400">${esc(topSpeed.name)}${topSpeed.speed_trap_lap ? ` · ${topSpeed.speed_trap_lap}. kör` : ''}</div>
          </div>` : ''}
        </div>
        ${speedTrap.length ? `
        <div class="overflow-x-auto max-h-[380px]">
          <table class="data-table text-xs md:text-sm">
            <thead><tr><th class="text-center w-10">#</th><th>Pilóta</th><th>Sebesség</th><th class="text-right">Különbség</th><th class="text-center">Kör</th></tr></thead>
            <tbody>
              ${speedTrap.map((d, idx) => {
                const span = Math.max(1, topSpeed.speed_trap_kmh - minSpeed + 2);
                const pct = Math.min(100, Math.max(15, ((d.speed_trap_kmh - minSpeed + 2) / span) * 100));
                const diff = d.speed_trap_kmh - topSpeed.speed_trap_kmh;
                return `
                <tr>
                  <td class="num text-center text-slate-500">${idx + 1}</td>
                  <td><span class="team-bar !h-3.5 align-middle mr-2" style="background:${d._color}"></span><span class="font-semibold text-white">${esc(d.name)}</span></td>
                  <td class="min-w-[140px]">
                    <div class="flex items-center gap-2">
                      <span class="num font-bold ${idx === 0 ? 'text-cyan-300' : 'text-slate-200'} w-16">${d.speed_trap_kmh.toFixed(1)}</span>
                      <div class="flex-1 h-2 bg-ink-900 rounded-full overflow-hidden">
                        <div class="h-full rounded-full ${idx === 0 ? 'bg-cyan-400' : 'bg-sky-500/70'}" style="width:${pct.toFixed(1)}%"></div>
                      </div>
                    </div>
                  </td>
                  <td class="num text-right text-slate-400">${idx === 0 ? '—' : `${diff.toFixed(1)} km/h`}</td>
                  <td class="num text-center text-slate-500">${d.speed_trap_lap ? `${d.speed_trap_lap}.` : '—'}</td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>` : `<div class="p-8 text-center text-sm text-slate-500">Ehhez a futamhoz nincs Speed Trap adat.</div>`}
      </div>

      <div class="panel overflow-hidden">
        <div class="px-4 py-3 border-b border-white/5 flex items-center justify-between">
          <div>
            <div class="kicker">Versenybírói adatok</div>
            <h2 class="text-lg font-bold text-white">Pályaelhagyások és büntetések</h2>
          </div>
          <span class="text-xs text-slate-400">${penaltyEvents.length} részletes esemény</span>
        </div>
        ${warningsList.length ? `
        <div class="overflow-x-auto max-h-[380px]">
          <table class="data-table text-xs md:text-sm">
            <thead><tr><th>Pilóta</th><th class="text-center">Pályaelhagyás</th><th class="text-center">Össz. figyelmeztetés</th><th class="text-right">Időbüntetés</th></tr></thead>
            <tbody>
              ${warningsList.map((d) => `
              <tr>
                <td><span class="team-bar !h-3.5 align-middle mr-2" style="background:${d._color}"></span><span class="font-semibold text-white">${esc(d.name)}</span></td>
                <td class="num text-center ${d.corner_cutting_warnings ? 'text-amber-300 font-bold' : 'text-slate-500'}">${d.corner_cutting_warnings || 0}</td>
                <td class="num text-center text-slate-300">${d.total_warnings || 0}</td>
                <td class="num text-right ${d.penalties_time_s ? 'text-red-300 font-bold' : 'text-slate-600'}">${d.penalties_time_s ? `+${d.penalties_time_s} mp` : '—'}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>` : `<div class="p-8 text-center text-sm text-slate-500">Nem történt pályaelhagyási figyelmeztetés vagy büntetés.</div>`}
      </div>
    </div>

    <div class="panel p-4 md:p-5">
      <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <div class="kicker">Versenyirányítás</div>
          <h2 class="text-lg font-bold text-white">Versenyesemények idővonala (${events.length})</h2>
        </div>
        <div id="ev-filters" class="flex flex-wrap gap-1.5 text-xs">
          <button type="button" data-cat="all" class="chip on" style="--c:#e10600">Összes (${events.length})</button>
          <button type="button" data-cat="safety_car" class="chip" style="--c:#facc15">Safety Car / VSC</button>
          <button type="button" data-cat="penalty" class="chip" style="--c:#ef4444">Büntetések</button>
          <button type="button" data-cat="overtake" class="chip" style="--c:#22c55e">Előzések</button>
          <button type="button" data-cat="retirement" class="chip" style="--c:#fb7185">Kiesések</button>
          <button type="button" data-cat="fastest_lap" class="chip" style="--c:#c084fc">Leggyorsabb körök</button>
        </div>
      </div>

      <div id="ev-timeline" class="flex flex-col gap-2 max-h-[520px] overflow-y-auto pr-1"></div>
    </div>
  `;

  function renderTimeline() {
    const box = el.querySelector('#ev-timeline');
    const items = activeCategory === 'all' ? events : events.filter((e) => e.category === activeCategory);
    if (!items.length) {
      box.innerHTML = `<div class="p-8 text-center text-sm text-slate-500">Nincs megjeleníthető esemény ebben a szűrésben.</div>`;
      return;
    }
    box.innerHTML = items.map((ev) => {
      const st = EVENT_STYLES[ev.category] || { label: ev.code, badge: 'bg-slate-700 text-slate-200 border-white/10' };
      return `
      <div class="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/[0.06] bg-ink-900/70 px-3.5 py-2.5 text-sm">
        <div class="flex items-center gap-3 min-w-0">
          <span class="num text-xs font-bold text-slate-400 w-12 shrink-0">${ev.lap ? `${ev.lap}. kör` : '—'}</span>
          <span class="px-2 py-0.5 rounded border text-[11px] font-bold uppercase tracking-wider shrink-0 ${st.badge}">${esc(st.label)}</span>
          <div class="min-w-0">
            <span class="font-bold text-white">${esc(ev.title || ev.code)}</span>
            ${ev.driver_name && ev.code !== 'OVTK' ? `<span class="text-slate-300 font-semibold ml-1.5">· ${esc(ev.driver_name)}</span>` : ''}
            ${ev.detail ? `<span class="text-slate-400 ml-1.5">— ${esc(ev.detail)}</span>` : ''}
          </div>
        </div>
        <span class="num text-xs text-slate-500 shrink-0">${fmtSessionSec(ev.session_time)}</span>
      </div>`;
    }).join('');
  }

  el.querySelector('#ev-filters').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    activeCategory = btn.dataset.cat;
    el.querySelectorAll('#ev-filters [data-cat]').forEach((b) => b.classList.toggle('on', b.dataset.cat === activeCategory));
    renderTimeline();
  });

  renderTimeline();
}

// --- js/views/tabs/stats.js ---
// 4. fül: Verseny statisztikák (Biggest Mover, legkiegyensúlyozottabb tempó, szektorkirályok + lenyitható teljes mezőny)


function expandableCard(kicker, title, driver, metric, sub, accent, detailsTitle, detailsHtml) {
  if (!driver) {
    return `<div class="panel p-5 border ${accent}"><div class="kicker">${kicker}</div>
      <div class="text-lg font-bold text-white mt-1">${title}</div>
      <div class="text-sm text-slate-500 mt-3">Nincs elég adat</div></div>`;
  }
  return `
  <div class="panel p-5 border ${accent} flex flex-col justify-between">
    <div>
      <div class="kicker">${kicker}</div>
      <div class="text-sm text-slate-400 mt-0.5">${title}</div>
      <div class="flex items-center gap-2.5 mt-3">
        <span class="team-bar !h-7" style="background:${driver._color}"></span>
        <div class="min-w-0">
          <div class="text-xl font-black text-white truncate">${esc(driver.name)}</div>
          <div class="text-xs text-slate-400 truncate">${esc(driver.team_name)}</div>
        </div>
      </div>
    </div>
    <div class="mt-4 pt-3 border-t border-white/5 flex items-baseline justify-between gap-2">
      <span class="num text-2xl font-black text-white">${metric}</span>
      <span class="text-xs text-slate-400 text-right">${sub}</span>
    </div>
    ${detailsHtml ? `
    <details class="mt-3 pt-2.5 border-t border-white/5">
      <summary class="flex items-center justify-between text-xs font-semibold text-slate-300 hover:text-white select-none">
        <span>${detailsTitle}</span>
        <svg class="chev w-4 h-4 text-slate-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M9 6l6 6-6 6"/></svg>
      </summary>
      <div class="mt-2.5 max-h-64 overflow-y-auto rounded-lg border border-white/5 bg-ink-900/70">
        ${detailsHtml}
      </div>
    </details>` : ''}
  </div>`;
}

function deltaBadge(gained) {
  if (gained > 0) return `<span class="text-emerald-400 font-bold">+${gained}</span>`;
  if (gained < 0) return `<span class="text-red-400 font-bold">${gained}</span>`;
  return '<span class="text-slate-500">0</span>';
}
function renderStats(el, ctx) {
  const { drivers, bestSectors, isRace } = ctx;

  // 1. Legtöbbet előrelépő pilóta (Biggest Mover)
  const movers = drivers
    .filter((d) => d.grid_position > 0 && d.position > 0)
    .map((d) => ({ driver: d, gained: d.grid_position - d.position }))
    .sort((a, b) => b.gained - a.gained || a.driver.position - b.driver.position);
  const topMover = movers[0];

  const moversTable = movers.length ? `
    <table class="data-table text-xs">
      <thead><tr><th class="text-center w-8">#</th><th>Pilóta</th><th class="text-center">Rajt → Cél</th><th class="text-right">Változás</th></tr></thead>
      <tbody>
        ${movers.map((m, idx) => `
        <tr>
          <td class="num text-center text-slate-500">${idx + 1}</td>
          <td><span class="team-bar !h-3 align-middle mr-1.5" style="background:${m.driver._color}"></span><span class="font-semibold text-white">${esc(m.driver.name)}</span></td>
          <td class="num text-center text-slate-300">P${m.driver.grid_position} → P${m.driver.position}</td>
          <td class="num text-right">${deltaBadge(m.gained)}</td>
        </tr>`).join('')}
      </tbody>
    </table>` : '';

  // 2. Legkiegyensúlyozottabb tempó (legkisebb szórás az érvényes tiszta körök között; tartalék: minden érvényes kör)
  const consistency = drivers.map((d) => {
    const clean = d.laps.filter((l) => !isOutlierLap(d, l) && l.lap_time_ms > 0).map((l) => l.lap_time_ms);
    const validAll = d.laps.filter((l) => l.valid && l.lap_time_ms > 0).map((l) => l.lap_time_ms);
    const sample = clean.length >= 5 ? clean : validAll;
    const sd = stdev(sample);
    const mean = sample.length ? sample.reduce((s, v) => s + v, 0) / sample.length : NaN;
    return { driver: d, sd, mean, count: sample.length };
  }).filter((r) => isFinite(r.sd)).sort((a, b) => a.sd - b.sd);
  const mostConsistent = consistency[0];

  const consistencyMiniTable = consistency.length ? `
    <table class="data-table text-xs">
      <thead><tr><th class="text-center w-8">#</th><th>Pilóta</th><th class="text-right">Szórás</th><th class="text-right">Átlag</th><th class="text-center">Kör</th></tr></thead>
      <tbody>
        ${consistency.map((r, idx) => `
        <tr>
          <td class="num text-center text-slate-500">${idx + 1}</td>
          <td><span class="team-bar !h-3 align-middle mr-1.5" style="background:${r.driver._color}"></span><span class="font-semibold text-white">${esc(r.driver.name)}</span></td>
          <td class="num text-right text-sky-300 font-semibold">±${(r.sd / 1000).toFixed(3)}</td>
          <td class="num text-right text-slate-300">${fmtLap(Math.round(r.mean))}</td>
          <td class="num text-center text-slate-400">${r.count}</td>
        </tr>`).join('')}
      </tbody>
    </table>` : '';

  // 3. Szektorok ranglistája pilótánként (S1, S2, S3)
  function sectorRankingTable(sectorIdx) {
    const list = drivers
      .filter((d) => d._pbSectors[sectorIdx])
      .map((d) => ({ driver: d, ms: d._pbSectors[sectorIdx].ms, lap: d._pbSectors[sectorIdx].lap }))
      .sort((a, b) => a.ms - b.ms);
    if (!list.length) return '';
    const bestMs = list[0].ms;
    return `
      <table class="data-table text-xs">
        <thead><tr><th class="text-center w-8">#</th><th>Pilóta</th><th class="text-right">Idő</th><th class="text-right">Hátrány</th><th class="text-center">Kör</th></tr></thead>
        <tbody>
          ${list.map((item, idx) => `
          <tr>
            <td class="num text-center text-slate-500">${idx + 1}</td>
            <td><span class="team-bar !h-3 align-middle mr-1.5" style="background:${item.driver._color}"></span><span class="font-semibold text-white">${esc(item.driver.name)}</span></td>
            <td class="num text-right ${idx === 0 ? 'text-purple-300 font-bold' : 'text-slate-200'}">${fmtSector(item.ms)}</td>
            <td class="num text-right text-slate-400">${idx === 0 ? '—' : `+${((item.ms - bestMs) / 1000).toFixed(3)}`}</td>
            <td class="num text-center text-slate-500">${item.lap}.</td>
          </tr>`).join('')}
        </tbody>
      </table>`;
  }

  // 4. Elméleti legjobb köridők (pilóták saját legjobb szektorainak összege)
  const theoretical = drivers
    .filter((d) => d._pbSectors.every(Boolean))
    .map((d) => {
      const theo = d._pbSectors[0].ms + d._pbSectors[1].ms + d._pbSectors[2].ms;
      const actual = d._pbLap?.lap_time_ms || d.best_lap_time_ms || 0;
      return { driver: d, theo, actual, diff: actual ? actual - theo : 0 };
    })
    .sort((a, b) => a.theo - b.theo);

  const absTheo = bestSectors.every(Boolean)
    ? bestSectors[0].ms + bestSectors[1].ms + bestSectors[2].ms
    : null;

  el.innerHTML = `
    ${isRace ? `
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-start mb-5">
      ${expandableCard(
        'Legtöbbet előrelépő pilóta',
        'Biggest Mover (rajthely → cél)',
        topMover?.driver,
        topMover ? `${topMover.gained > 0 ? `+${topMover.gained}` : topMover.gained} hely` : '—',
        topMover ? `P${topMover.driver.grid_position} → P${topMover.driver.position}` : '',
        'border-emerald-500/30',
        `Összes pilóta (${movers.length})`,
        moversTable,
      )}
      ${expandableCard(
        'Legkiegyensúlyozottabb tempó',
        'Legkisebb szórás az érvényes tiszta körök között',
        mostConsistent?.driver,
        mostConsistent ? `±${(mostConsistent.sd / 1000).toFixed(3)} mp` : '—',
        mostConsistent ? `${mostConsistent.count} kör · átlag ${fmtLap(Math.round(mostConsistent.mean))}` : '',
        'border-sky-500/30',
        `Összes pilóta (${consistency.length})`,
        consistencyMiniTable,
      )}
    </div>` : ''}

    <div class="mb-5">
      <div class="kicker mb-2">A szektorok királyai (abszolút leggyorsabb szektoridők)</div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
        ${[0, 1, 2].map((i) => {
          const s = bestSectors[i];
          const tbl = sectorRankingTable(i);
          const count = drivers.filter((d) => d._pbSectors[i]).length;
          return expandableCard(
            `${i + 1}. szektor`,
            `Leggyorsabb S${i + 1}`,
            s?.driver,
            s ? `<span class="text-purple-300">${fmtSector(s.ms)}</span>` : '—',
            s ? `${s.lap}. körben` : '',
            'border-purple-500/30',
            `Összes pilóta S${i + 1} (${count})`,
            tbl,
          );
        }).join('')}
      </div>
    </div>

    <div class="grid grid-cols-1 ${isRace ? 'lg:grid-cols-2' : ''} gap-4">
      ${isRace ? `
      <div class="panel overflow-hidden">
        <div class="px-4 py-3 border-b border-white/5 flex items-center justify-between">
          <div>
            <div class="kicker">Tempó-konzisztencia</div>
            <h3 class="font-bold text-white">Köridő-szórás ranglista</h3>
          </div>
          <span class="text-xs text-slate-400">Rajt- és bokszkörök nélkül</span>
        </div>
        <div class="overflow-x-auto max-h-[380px]">
          <table class="data-table text-xs md:text-sm">
            <thead><tr><th class="text-center">#</th><th>Pilóta</th><th class="text-right">Szórás</th><th class="text-right">Átlag</th><th class="text-center">Kör</th></tr></thead>
            <tbody>
              ${consistency.map((r, i) => `
              <tr>
                <td class="num text-center text-slate-500">${i + 1}</td>
                <td><span class="team-bar !h-3.5 align-middle mr-2" style="background:${r.driver._color}"></span><span class="font-semibold text-white">${esc(r.driver.name)}</span></td>
                <td class="num text-right font-bold text-sky-300">±${(r.sd / 1000).toFixed(3)} mp</td>
                <td class="num text-right text-slate-300">${fmtLap(Math.round(r.mean))}</td>
                <td class="num text-center text-slate-400">${r.count}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>` : ''}

      <div class="panel overflow-hidden">
        <div class="px-4 py-3 border-b border-white/5 flex items-center justify-between">
          <div>
            <div class="kicker">Szektor-összegzés</div>
            <h3 class="font-bold text-white">Elméleti vs. valós legjobb kör</h3>
          </div>
          ${absTheo ? `<span class="text-xs text-purple-300 num">Absz. elméleti: ${fmtLap(absTheo)}</span>` : ''}
        </div>
        <div class="overflow-x-auto max-h-[380px]">
          <table class="data-table text-xs md:text-sm">
            <thead><tr><th class="text-center">#</th><th>Pilóta</th><th class="text-right">Elméleti</th><th class="text-right">Valós legjobb</th><th class="text-right">Tartalék</th></tr></thead>
            <tbody>
              ${theoretical.map((r, i) => `
              <tr>
                <td class="num text-center text-slate-500">${i + 1}</td>
                <td><span class="team-bar !h-3.5 align-middle mr-2" style="background:${r.driver._color}"></span><span class="font-semibold text-white">${esc(r.driver.name)}</span></td>
                <td class="num text-right text-purple-300 font-semibold">${fmtLap(r.theo)}</td>
                <td class="num text-right text-slate-200">${fmtLap(r.actual)}</td>
                <td class="num text-right text-slate-400">${r.diff > 0 ? `+${(r.diff / 1000).toFixed(3)} mp` : '0.000 mp'}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>`;
}

// --- js/views/tabs/powerRankings.js ---
// Dinamikus Pilóta-értékelés (Power Rankings · 4 valós tengely) + Radar Chart + 1 kattintásos Discord/Insta/16:9 PNG kártya


function prClamp(v, lo = 0, hi = 100) {
  return Math.max(lo, Math.min(hi, v));
}

function prMean(arr) {
  return arr.length ? arr.reduce((s, x) => s + x, 0) / arr.length : NaN;
}

function prBuildScLapSet(safetyCarPeriods) {
  const s = new Set();
  for (const p of safetyCarPeriods || []) {
    const start = Number(p?.start_lap || 0);
    const end = Math.max(start, Number(p?.end_lap || start));
    for (let l = start; l <= end; l++) {
      if (l >= 1) s.add(l);
    }
  }
  return s;
}

function prGroupCleanLapsByStint(d, cleanLaps) {
  if (!cleanLaps.length) return [];
  const sorted = [...cleanLaps].sort((a, b) => a.lap - b.lap);
  const stints = (d.tyre_stints || []).filter((s) => s && s.start_lap >= 1);
  if (!stints.length) return [sorted];
  const groups = [];
  const used = new Set();
  for (const st of stints) {
    const seg = sorted.filter((l) => l.lap >= st.start_lap && l.lap <= (st.end_lap || 999) && !used.has(l.lap));
    if (seg.length) {
      seg.forEach((l) => used.add(l.lap));
      groups.push(seg);
    }
  }
  const rest = sorted.filter((l) => !used.has(l.lap));
  if (rest.length) groups.push(rest);
  return groups;
}
function prHasEnoughTelemetry(ctx) {
  const drivers = ctx?.drivers || [];
  const timedDrivers = drivers.filter(
    (d) => (d.laps || []).filter((l) => Number(l?.lap_time_ms) > 0).length >= 3,
  ).length;
  return timedDrivers >= 3;
}
function computePowerRankings(ctx) {
  const { drivers, fastest, events, safetyCarPeriods } = ctx;
  const hasLapTelemetry = prHasEnoughTelemetry(ctx);
  const scLaps = prBuildScLapSet(safetyCarPeriods);

  // Tiszta versenykörök kiválasztása: csak az extrém (>12%) kicsúszásokat szűrjük ki,
  // így a forgalom és a szabad levegő közötti különbség nem torzítja el a mintát
  const cleanByCar = new Map();
  const freeAirMsByCar = new Map();
  const freeAirTopMeanByCar = new Map();
  for (const d of drivers) {
    let rawClean = (d.laps || []).filter((l) => l.lap > 1 && l.lap_time_ms > 0 && !isOutlierLap(d, l) && !scLaps.has(l.lap));
    if (rawClean.length < 2) {
      rawClean = (d.laps || []).filter((l) => l.lap > 1 && l.valid && l.lap_time_ms > 0);
    }
    const med0 = median(rawClean.map((l) => l.lap_time_ms));
    const clean = isFinite(med0)
      ? rawClean.filter((l) => l.lap_time_ms <= med0 * 1.12 && l.lap_time_ms >= med0 * 0.92)
      : rawClean;
    cleanByCar.set(d.car_index, clean);

    if (clean.length >= 2) {
      const fastSorted = [...clean].sort((a, b) => a.lap_time_ms - b.lap_time_ms);
      const topK = Math.min(fastSorted.length, 7, Math.max(3, Math.ceil(fastSorted.length * 0.28)));
      const topMean = prMean(fastSorted.slice(0, topK).map((l) => l.lap_time_ms));
      const pbCand = d._pbLap?.lap_time_ms || d.best_lap_time_ms || 0;
      const pbValid = pbCand > 0 && pbCand >= topMean * 0.93 ? pbCand : topMean;
      freeAirTopMeanByCar.set(d.car_index, topMean);
      freeAirMsByCar.set(d.car_index, 0.75 * topMean + 0.25 * pbValid);
    }
  }

  const freeAirVals = [...freeAirMsByCar.values()].filter((v) => isFinite(v) && v > 0);
  const refFreeAirMs = freeAirVals.length ? Math.min(...freeAirVals) : 0;
  const fastestBestMs = fastest?.ms || Math.min(...drivers.map((d) => d.best_lap_time_ms || Infinity).filter(isFinite)) || 0;

  // Előzés mérleg OVTK eseményekből
  const otPlus = new Map();
  const otMinus = new Map();
  for (const ev of events || []) {
    if (ev.code === 'OVTK') {
      if (ev.car_index != null) otPlus.set(Number(ev.car_index), (otPlus.get(Number(ev.car_index)) || 0) + 1);
      if (ev.other_car_index != null) otMinus.set(Number(ev.other_car_index), (otMinus.get(Number(ev.other_car_index)) || 0) + 1);
    }
  }

  // Kézi eredményekhez használható időkülönbség referencia
  const leader = drivers[0];
  const leaderTotS = leader ? (leader.total_race_time_s || 0) + (leader.penalties_time_s || 0) : 0;
  const maxLapsRef = Math.max(1, ...drivers.map((d) => d.num_laps || 0));

  const items = drivers.map((d) => {
    const clean = cleanByCar.get(d.car_index) || [];
    const fieldSize = Math.max(2, drivers.length);
    const pos = d.position || fieldSize;
    const grid = d.grid_position || pos;
    const gained = d.grid_position ? (grid - pos) : 0;

    // 1) TEMPÓ (0..100) — Időmérő (ballaszt) NÉLKÜL, tiszta versenybeli csúcstempó alapján
    let paceScore = 55;
    let paceDetail = 'Nincs köridő';
    const myFreeAirMs = freeAirMsByCar.get(d.car_index);
    const myTopMeanMs = freeAirTopMeanByCar.get(d.car_index);
    if (hasLapTelemetry && refFreeAirMs > 0 && myFreeAirMs) {
      const freeAirDefPct = Math.max(0, ((myFreeAirMs - refFreeAirMs) / refFreeAirMs) * 100);
      paceScore = prClamp(99 - freeAirDefPct * 18, 20, 99);
      paceDetail = `Szabad levegő: ${fmtLap(Math.round(myTopMeanMs))}${freeAirDefPct > 0.005 ? ` (+${freeAirDefPct.toFixed(2)}%)` : ' (Legjobb)'}`;
    } else if (fastestBestMs > 0 && d.best_lap_time_ms > 0) {
      const flPct = Math.max(0, ((d.best_lap_time_ms - fastestBestMs) / fastestBestMs) * 100);
      paceScore = prClamp(98 - flPct * 18, 20, 100);
      paceDetail = `Leggy. kör: ${fmtLap(d.best_lap_time_ms)}`;
    } else if (d._finished) {
      const gapS = Math.max(0, ((d.total_race_time_s || 0) + (d.penalties_time_s || 0)) - leaderTotS);
      const gainedPos = Math.max(0, gained);
      const adjGapS = Math.max(0, gapS - gainedPos * 0.90);
      const effPosGap = Math.max(0, (pos - 1) - gainedPos * 0.6);
      paceScore = prClamp(96 - adjGapS * 0.75 - effPosGap * 1.1, 25, 97);
      paceDetail = pos === 1 ? 'Futamgyőztes tempó' : (gainedPos >= 3 ? `Befutó P${pos} (+${gainedPos} hely)` : `Befutó P${pos}`);
    } else {
      paceScore = prClamp(48 - (pos - 1) * 1.1, 15, 60);
      paceDetail = 'Kiesett / nincs teljes táv';
    }
    if (fastestBestMs > 0 && d.best_lap_time_ms === fastestBestMs && d.result_status !== 5) {
      paceScore = prClamp(paceScore + 2, 0, 100);
    }

    // 2) KIEGYENSÚLYOZOTTSÁG (0..100) — Etapon belüli szomszédos körritmus + valós hibatüskék (forgalomváltás nem büntet!)
    let consistencyScore = 60;
    let consistencyDetail = 'Köradat nélkül (semleges)';
    let estimatedConsistency = false;
    if (hasLapTelemetry && clean.length >= 4) {
      const stintGroups = prGroupCleanLapsByStint(d, clean);
      const deltas = [];
      let mistakes = 0;
      for (const seg of stintGroups) {
        for (let i = 1; i < seg.length; i++) {
          if (seg[i].lap - seg[i - 1].lap <= 2) {
            const diff = seg[i].lap_time_ms - seg[i - 1].lap_time_ms;
            deltas.push(diff < 0 ? Math.abs(diff) * 0.25 : diff);
          }
        }
        for (let i = 0; i < seg.length; i++) {
          const neighbors = [];
          for (let j = Math.max(0, i - 2); j <= Math.min(seg.length - 1, i + 2); j++) {
            if (j !== i) neighbors.push(seg[j].lap_time_ms);
          }
          if (neighbors.length >= 2) {
            const nMed = median(neighbors);
            if (seg[i].lap_time_ms > nMed + 1800) mistakes += 1;
          }
        }
      }
      if (deltas.length >= 3) {
        const sortedD = [...deltas].sort((a, b) => a - b);
        const keepN = Math.max(2, Math.floor(sortedD.length * 0.85));
        const rhythmMs = prMean(sortedD.slice(0, keepN));
        const driverRefMs = prMean(clean.map((l) => l.lap_time_ms));
        const rhythmPct = (rhythmMs / Math.max(1, driverRefMs)) * 100;
        consistencyScore = prClamp(102 - rhythmPct * 35 - mistakes * 6, 20, 99);
        consistencyDetail = `Ritmus: ±${(rhythmMs / 1000).toFixed(3)} mp${mistakes ? ` · ${mistakes} hiba` : ''}`;
      } else {
        estimatedConsistency = true;
        consistencyScore = prClamp(45 + clean.length * 5, 35, 65);
        consistencyDetail = `Kevés összefüggő kör (${clean.length} kör)`;
      }
    } else if (hasLapTelemetry) {
      estimatedConsistency = true;
      consistencyScore = prClamp(38 + clean.length * 6, 30, 62);
      consistencyDetail = `Kevés tiszta kör (${clean.length} kör)`;
    } else {
      estimatedConsistency = true;
      consistencyScore = d._finished ? 62 : 44;
    }

    // 3) VERSENYKÉPESSÉG / RACECRAFT (0..100) — Erős súly a felzárkózásra és pozíciónyerésre
    const otMade = otPlus.get(Number(d.car_index)) || 0;
    const otLost = otMinus.get(Number(d.car_index)) || 0;
    const netOt = otMade - otLost;
    const finishPct = (d.num_laps || 0) / maxLapsRef;
    let racecraftScore;
    if (d._finished && d.result_status !== 5) {
      const finishBase = 54 + ((fieldSize - pos) / Math.max(1, fieldSize - 1)) * 18;
      let gainPts = 0;
      if (gained > 0) {
        gainPts = Math.min(38, Math.min(gained, 6) * 4.0 + Math.max(0, gained - 6) * 2.3);
        if (grid >= 10 && pos <= 5) gainPts += 4;
      } else if (gained < 0) {
        gainPts = Math.max(-32, gained * 3.0);
      }
      const frontHoldBonus = (grid <= 3 && pos <= grid) ? (pos === 1 ? 9 : (pos === 2 ? 6 : 4)) : 0;
      const otBonus = Math.max(-5, Math.min(8, netOt * 1.8));
      racecraftScore = prClamp(finishBase + gainPts + frontHoldBonus + otBonus, 15, 100);
    } else {
      racecraftScore = prClamp(
        30 + finishPct * 22 + Math.max(-10, Math.min(12, gained * 1.5)) - (d.result_status === 5 ? 20 : 0),
        15,
        62,
      );
    }
    const rcParts = [];
    if (d.grid_position) rcParts.push(gained > 0 ? `+${gained} hely` : (gained < 0 ? `${gained} hely` : '0 hely változás'));
    if (otMade > 0) rcParts.push(`${otMade} előzés`);
    if (!rcParts.length) rcParts.push(d._finished ? `P${pos} befutó` : `${d.num_laps} kör`);

    // 4) TISZTASÁG / SAFETY RATING (0..100)
    const lapsDone = d.laps || [];
    const invalidCnt = lapsDone.filter((l) => !l.valid).length;
    const invalidPct = lapsDone.length ? (invalidCnt / lapsDone.length) * 100 : 0;
    const cornerWarn = Number(d.corner_cutting_warnings || 0);
    const otherWarn = Math.max(0, Number(d.total_warnings || 0) - cornerWarn);
    const penSec = Number(d.penalties_time_s || 0);
    const stwPts = Number(d.steward_penalty_points || 0);
    const dsqDrop = d.result_status === 5 ? 42 : 0;
    const cleanDeduction =
      Math.min(18, cornerWarn * 1.6)
      + Math.min(12, otherWarn * 2.4)
      + Math.min(18, invalidPct * 0.45)
      + Math.min(28, penSec * 1.4)
      + Math.min(30, stwPts * 6)
      + dsqDrop;
    const cleanlinessScore = prClamp(99 - cleanDeduction, 10, 100);
    const clParts = [];
    if (penSec > 0) clParts.push(`+${penSec} mp bünt.`);
    if (cornerWarn > 0) clParts.push(`${cornerWarn}× pályafigy.`);
    if (stwPts > 0) clParts.push(`${stwPts} bp`);
    if (d.result_status === 5) clParts.push('DSQ');
    const cleanDetail = clParts.length ? clParts.join(' · ') : (lapsDone.length ? `${invalidCnt} érvénytelen kör` : 'Tiszta verseny');

    const pace = Math.round(paceScore);
    const consistency = Math.round(consistencyScore);
    const racecraft = Math.round(racecraftScore);
    const cleanliness = Math.round(cleanlinessScore);
    const overall = Math.round(
      racecraft * 0.35 + pace * 0.30 + consistency * 0.20 + cleanliness * 0.15,
    );

    return {
      driver: d,
      scores: { overall, pace, consistency, racecraft, cleanliness },
      details: {
        pace: paceDetail,
        consistency: consistencyDetail,
        racecraft: rcParts.join(' · '),
        cleanliness: cleanDetail,
      },
      gained,
      hasLapTelemetry,
      estimatedConsistency,
    };
  });

  items.sort((a, b) => b.scores.overall - a.scores.overall || (a.driver.position || 999) - (b.driver.position || 999));
  items.forEach((it, idx) => { it.rank = idx + 1; });
  return { items, hasLapTelemetry };
}

function prRoundRect(g, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + rad, y);
  g.lineTo(x + w - rad, y);
  g.quadraticCurveTo(x + w, y, x + w, y + rad);
  g.lineTo(x + w, y + h - rad);
  g.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  g.lineTo(x + rad, y + h);
  g.quadraticCurveTo(x, y + h, x, y + h - rad);
  g.lineTo(x, y + rad);
  g.quadraticCurveTo(x, y, x + rad, y);
  g.closePath();
}

function prHexToRgba(hex, alpha) {
  const clean = String(hex || '#e10600').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const r = parseInt(full.slice(0, 2), 16) || 225;
  const g = parseInt(full.slice(2, 4), 16) || 6;
  const b = parseInt(full.slice(4, 6), 16) || 0;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function prDrawVectorRadar(g, cx, cy, radius, primaryItem, compareItem) {
  const axes = [
    { key: 'pace', label: 'TEMPÓ' },
    { key: 'consistency', label: 'STABILITÁS' },
    { key: 'cleanliness', label: 'TISZTASÁG' },
    { key: 'racecraft', label: 'VERSENYZÉS' },
  ];
  const n = axes.length;
  const ptAt = (i, frac) => {
    const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return [cx + Math.cos(ang) * radius * frac, cy + Math.sin(ang) * radius * frac];
  };

  // Koncentrikus négyszögek
  for (const frac of [0.25, 0.5, 0.75, 1.0]) {
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const [px, py] = ptAt(i, frac);
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.strokeStyle = frac === 1.0 ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.09)';
    g.lineWidth = frac === 1.0 ? 1.8 : 1;
    g.stroke();
  }

  // Tengelyek és feliratok
  for (let i = 0; i < n; i++) {
    const [ox, oy] = ptAt(i, 1.0);
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(ox, oy);
    g.strokeStyle = 'rgba(255,255,255,0.1)';
    g.lineWidth = 1;
    g.stroke();

    const [lx, ly] = ptAt(i, 1.18);
    g.font = '700 17px "Titillium Web", "Segoe UI", sans-serif';
    g.fillStyle = '#cbd5e1';
    g.textAlign = Math.abs(lx - cx) < 12 ? 'center' : (lx > cx ? 'left' : 'right');
    g.textBaseline = ly < cy - radius * 0.8 ? 'bottom' : (ly > cy + radius * 0.8 ? 'top' : 'middle');
    g.fillText(axes[i].label, lx, ly);
  }

  const drawPoly = (item, strokeCol, fillCol, dash = false) => {
    g.save();
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const val = (item.scores[axes[i].key] || 0) / 100;
      const [px, py] = ptAt(i, Math.max(0.08, val));
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.fillStyle = fillCol;
    g.fill();
    if (dash) g.setLineDash([7, 5]);
    g.strokeStyle = strokeCol;
    g.lineWidth = 3.2;
    g.stroke();
    g.restore();

    for (let i = 0; i < n; i++) {
      const val = (item.scores[axes[i].key] || 0) / 100;
      const [px, py] = ptAt(i, Math.max(0.08, val));
      g.beginPath();
      g.arc(px, py, 5.2, 0, Math.PI * 2);
      g.fillStyle = strokeCol;
      g.fill();
      g.strokeStyle = '#0a0c12';
      g.lineWidth = 1.8;
      g.stroke();
    }
  };

  if (compareItem) {
    drawPoly(compareItem, compareItem.driver._color || '#38bdf8', prHexToRgba(compareItem.driver._color || '#38bdf8', 0.16), true);
  }
  drawPoly(primaryItem, primaryItem.driver._color || '#e10600', prHexToRgba(primaryItem.driver._color || '#e10600', 0.30), false);
}
function renderSocialCardCanvas(aspect, primaryItem, compareItem, ctx) {
  const isWide = aspect === '16:9';
  const W = isWide ? 1920 : 1080;
  const H = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext('2d');
  const d = primaryItem.driver;
  const col = d._color || '#e10600';
  const raceTitle = raceDisplayTitle({ ...ctx.race, track_name: ctx.race.session.track_name });

  // Háttér
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#090b11');
  bg.addColorStop(0.55, '#0f1420');
  bg.addColorStop(1, '#07090e');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  const glow = g.createRadialGradient(W * 0.25, H * 0.15, 20, W * 0.25, H * 0.15, W * 0.65);
  glow.addColorStop(0, prHexToRgba(col, 0.22));
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = glow;
  g.fillRect(0, 0, W, H);

  // Felső F1 csík
  const barGrad = g.createLinearGradient(0, 0, W, 0);
  barGrad.addColorStop(0, '#e10600');
  barGrad.addColorStop(0.6, col);
  barGrad.addColorStop(1, '#0f1420');
  g.fillStyle = barGrad;
  g.fillRect(0, 0, W, 12);

  // Fejléc szövegek
  g.font = '800 22px "Titillium Web", "Segoe UI", sans-serif';
  g.fillStyle = '#e10600';
  g.fillText(`F1 26 · ${SEASON_TITLE.toUpperCase()}${ctx.race.league_group ? ` · ${ctx.race.league_group.toUpperCase()}` : ''}`, 56, 62);

  g.font = '800 38px "Titillium Web", "Segoe UI", sans-serif';
  g.fillStyle = '#ffffff';
  g.fillText(raceTitle, 56, 110);

  // OVR Jelvény jobb felül
  const ovrBoxW = 210;
  const ovrBoxH = 128;
  const ovrX = W - 56 - ovrBoxW;
  const ovrY = 44;
  prRoundRect(g, ovrX, ovrY, ovrBoxW, ovrBoxH, 20);
  g.fillStyle = 'rgba(255,255,255,0.05)';
  g.fill();
  g.strokeStyle = col;
  g.lineWidth = 3;
  g.stroke();

  g.font = '700 18px "Titillium Web", "Segoe UI", sans-serif';
  g.fillStyle = '#94a3b8';
  g.textAlign = 'center';
  g.fillText('POWER RATING', ovrX + ovrBoxW / 2, ovrY + 34);
  g.font = '900 66px "JetBrains Mono", monospace';
  g.fillStyle = '#ffffff';
  g.fillText(String(primaryItem.scores.overall), ovrX + ovrBoxW / 2, ovrY + 100);
  g.textAlign = 'left';

  // Pilóta fejléc kártya
  prRoundRect(g, 56, 148, W - 112 - (isWide ? 240 : 230), 104, 18);
  g.fillStyle = 'rgba(255,255,255,0.04)';
  g.fill();
  g.fillStyle = col;
  prRoundRect(g, 56, 148, 12, 104, 6);
  g.fill();

  g.font = '900 50px "Titillium Web", "Segoe UI", sans-serif';
  g.fillStyle = '#ffffff';
  g.fillText(d.name, 90, 205);
  g.font = '700 24px "Titillium Web", "Segoe UI", sans-serif';
  g.fillStyle = '#cbd5e1';
  const gainedStr = d.grid_position ? ` · Rajt P${d.grid_position} → Cél P${d.position}` : ` · P${d.position}`;
  g.fillText(`${d.team_name}${d.race_number ? ` · #${d.race_number}` : ''}${gainedStr}`, 90, 238);

  // 4 tengelyes Radar központ
  const radarCx = isWide ? 470 : 320;
  const radarCy = isWide ? 600 : 565;
  const radarR = isWide ? 225 : 180;
  prDrawVectorRadar(g, radarCx, radarCy, radarR, primaryItem, compareItem);

  // 4 Mutató kártya jobb oldalon
  const stats = [
    { key: 'racecraft', label: 'VERSENYKÉPESSÉG (35%)', detail: primaryItem.details.racecraft },
    { key: 'pace', label: 'TEMPÓ · SZABAD LEVEGŐ (30%)', detail: primaryItem.details.pace },
    { key: 'consistency', label: 'KIEGYENSÚLYOZOTTSÁG (20%)', detail: primaryItem.details.consistency },
    { key: 'cleanliness', label: 'TISZTASÁG / SAFETY (15%)', detail: primaryItem.details.cleanliness },
  ];

  const listX = isWide ? 930 : 620;
  const listW = W - 56 - listX;
  const startY = 316;
  const cardH = isWide ? 140 : 132;
  const gapY = 24;

  stats.forEach((st, idx) => {
    const sy = startY + idx * (cardH + gapY);
    const val = primaryItem.scores[st.key];
    prRoundRect(g, listX, sy, listW, cardH, 14);
    g.fillStyle = 'rgba(16, 20, 30, 0.85)';
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.08)';
    g.lineWidth = 1.5;
    g.stroke();

    g.font = '700 20px "Titillium Web", "Segoe UI", sans-serif';
    g.fillStyle = '#e2e8f0';
    g.fillText(st.label, listX + 20, sy + 40);

    g.font = '900 36px "JetBrains Mono", monospace';
    g.fillStyle = val >= 85 ? '#4ade80' : (val >= 70 ? '#38bdf8' : '#fbbf24');
    g.textAlign = 'right';
    g.fillText(String(val), listX + listW - 22, sy + 44);
    g.textAlign = 'left';

    g.font = '600 17px "Titillium Web", "Segoe UI", sans-serif';
    g.fillStyle = '#94a3b8';
    g.fillText(st.detail, listX + 20, sy + 72);

    // Sáv
    const barW = listW - 40;
    prRoundRect(g, listX + 20, sy + cardH - 24, barW, 10, 5);
    g.fillStyle = 'rgba(255,255,255,0.08)';
    g.fill();
    prRoundRect(g, listX + 20, sy + cardH - 24, Math.max(12, (barW * val) / 100), 10, 5);
    g.fillStyle = col;
    g.fill();
  });

  // Lábléc
  const flTxt = d.best_lap_time_ms ? `Leggyorsabb kör: ${fmtLap(d.best_lap_time_ms)}` : '';
  const vsTxt = compareItem ? `Összehasonlítva (szaggatott): ${compareItem.driver.name} (OVR ${compareItem.scores.overall})` : '';
  g.font = '600 20px "Titillium Web", "Segoe UI", sans-serif';
  g.fillStyle = '#94a3b8';
  g.fillText([`Power Rank #${primaryItem.rank} / ${ctx.drivers.length}`, flTxt, vsTxt].filter(Boolean).join('   ·   '), 56, H - 36);

  return canvas;
}
function renderPowerRankings(el, ctx) {
  const { items, hasLapTelemetry } = computePowerRankings(ctx);
  if (!hasLapTelemetry) {
    el.innerHTML = `
      <div class="panel p-10 text-center">
        <div class="text-3xl mb-2.5 opacity-80">📊</div>
        <div class="text-lg font-bold text-white">Ehhez a futamhoz nincs elég telemetria-adat a pilóta-értékeléshez</div>
        <div class="text-sm text-slate-400 mt-1 max-w-lg mx-auto">
          A pilóta-értékelés csak valós, körönkénti UDP telemetriával rögzített futamokon jelenik meg (utólag kézzel felvitt eredményeknél nem készül értékelés).
        </div>
      </div>`;
    return () => {};
  }
  if (!items.length) {
    el.innerHTML = `<div class="panel p-10 text-center text-slate-400">Ehhez a futamhoz nem áll rendelkezésre pilóta-adat.</div>`;
    return () => {};
  }

  let primaryCar = items[0].driver.car_index;
  let compareCar = items.length > 1 ? String(items[1].driver.car_index) : 'none';
  let chart = null;

  const bestRacecraft = [...items].sort((a, b) => b.scores.racecraft - a.scores.racecraft)[0];
  const bestPace = [...items].sort((a, b) => b.scores.pace - a.scores.pace)[0];
  const bestCons = [...items].sort((a, b) => b.scores.consistency - a.scores.consistency)[0];

  const miniCard = (kicker, it, val, sub, cls) => `
    <div class="panel p-4 border ${cls}">
      <div class="kicker">${kicker}</div>
      <div class="flex items-center gap-2 mt-2">
        <span class="team-bar !h-5" style="background:${it.driver._color}"></span>
        <span class="font-bold text-white truncate">${esc(it.driver.name)}</span>
      </div>
      <div class="mt-2 flex items-baseline justify-between gap-2">
        <span class="num text-2xl font-black text-white">${val}</span>
        <span class="text-xs text-slate-400 truncate">${esc(sub)}</span>
      </div>
    </div>`;

  el.innerHTML = `
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
      ${miniCard('Futam MVP · Power #1', items[0], `${items[0].scores.overall} OVR`, items[0].driver.team_name, 'border-f1red/40')}
      ${miniCard('Versenyzés & Felzárkózás #1', bestRacecraft, `${bestRacecraft.scores.racecraft}/100`, bestRacecraft.details.racecraft, 'border-amber-500/35')}
      ${miniCard('Tempókirály (Szabad levegő)', bestPace, `${bestPace.scores.pace}/100`, bestPace.details.pace, 'border-purple-500/35')}
      ${miniCard('Legkiegyensúlyozottabb', bestCons, `${bestCons.scores.consistency}/100`, bestCons.details.consistency, 'border-sky-500/35')}
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-5">
      <div class="panel p-4 md:p-5 lg:col-span-6">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <div class="kicker">4 tengelyes profil</div>
            <h2 class="text-lg font-bold text-white">Pókhálódiagram (Radar Chart)</h2>
          </div>
          <div class="flex flex-wrap gap-2 text-xs">
            <select id="pr-sel-primary" class="bg-ink-900 border border-white/15 rounded-lg px-2.5 py-1.5 text-white font-semibold">
              ${items.map((it) => `<option value="${it.driver.car_index}">#${it.rank} · ${esc(it.driver.name)} (${it.scores.overall})</option>`).join('')}
            </select>
            <select id="pr-sel-compare" class="bg-ink-900 border border-white/15 rounded-lg px-2.5 py-1.5 text-slate-300">
              <option value="none">— Összehasonlítás nélkül —</option>
              ${items.map((it) => `<option value="${it.driver.car_index}">vs #${it.rank} · ${esc(it.driver.name)} (${it.scores.overall})</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="relative h-[320px] md:h-[360px]">
          <canvas id="pr-radar-canvas"></canvas>
        </div>
      </div>

      <div class="panel p-4 md:p-5 lg:col-span-6 flex flex-col justify-between">
        <div id="pr-detail-box"></div>
        <div class="mt-4 pt-4 border-t border-white/10">
          <div class="kicker mb-2">Megosztható közösségi posztkép</div>
          <div class="flex flex-wrap gap-2">
            <button type="button" id="pr-dl-square" class="px-3.5 py-2 rounded-lg bg-f1red hover:bg-red-600 text-white text-xs font-bold transition">📸 PNG kártya (1080×1080 · Discord / Insta)</button>
            <button type="button" id="pr-dl-wide" class="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition">🖼️ PNG kártya (1920×1080 · 16:9)</button>
          </div>
          <div id="pr-dl-status" class="text-[11px] text-slate-400 mt-1.5"></div>
        </div>
      </div>
    </div>

    <div class="panel overflow-hidden">
      <div class="px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-base font-bold text-white">Teljes Power Rankings rangsor</h3>
        <span class="text-xs text-slate-400">Az időmérő és a forgalomban lassult körök nem torzítják a Tempót és a Stabilitást · Kattints bármelyik sorra a radar diagramhoz</span>
      </div>
      <div class="overflow-x-auto">
        <table class="data-table text-sm">
          <thead><tr>
            <th class="text-center w-14">Rank</th>
            <th>Pilóta</th>
            <th class="text-center">Cél</th>
            <th class="text-center">OVR</th>
            <th class="text-center">Verseny</th>
            <th class="text-center">Tempó</th>
            <th class="text-center">Stab.</th>
            <th class="text-center">Tiszt.</th>
          </tr></thead>
          <tbody>
            ${items.map((it) => `
              <tr data-pr-car="${it.driver.car_index}" class="cursor-pointer transition">
                <td class="num text-center font-black ${it.rank === 1 ? 'text-amber-300' : 'text-slate-300'}">#${it.rank}</td>
                <td>
                  <div class="flex items-center gap-2">
                    <span class="team-bar !h-5" style="background:${it.driver._color}"></span>
                    <div>
                      <div class="font-bold text-white">${esc(it.driver.name)}</div>
                      <div class="text-[11px] text-slate-400">${esc(it.driver.team_name)}</div>
                    </div>
                  </div>
                </td>
                <td class="num text-center text-slate-300">P${it.driver.position || '—'}</td>
                <td class="num text-center"><span class="px-2 py-0.5 rounded bg-white/10 font-black text-white">${it.scores.overall}</span></td>
                <td class="num text-center">${it.scores.racecraft}</td>
                <td class="num text-center">${it.scores.pace}</td>
                <td class="num text-center ${it.estimatedConsistency ? 'text-slate-500' : ''}">${it.scores.consistency}</td>
                <td class="num text-center">${it.scores.cleanliness}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  const selPrimary = el.querySelector('#pr-sel-primary');
  const selCompare = el.querySelector('#pr-sel-compare');
  const detailBox = el.querySelector('#pr-detail-box');
  const dlStatus = el.querySelector('#pr-dl-status');
  const canvas = el.querySelector('#pr-radar-canvas');

  selPrimary.value = String(primaryCar);
  selCompare.value = String(compareCar);

  function getSelectedPair() {
    const pItem = items.find((it) => Number(it.driver.car_index) === Number(primaryCar)) || items[0];
    const cItem = compareCar !== 'none' && Number(compareCar) !== Number(pItem.driver.car_index)
      ? items.find((it) => Number(it.driver.car_index) === Number(compareCar)) || null
      : null;
    return { pItem, cItem };
  }

  function updateView() {
    const { pItem, cItem } = getSelectedPair();
    const d = pItem.driver;

    el.querySelectorAll('[data-pr-car]').forEach((tr) => {
      tr.classList.toggle('bg-white/[0.06]', Number(tr.dataset.prCar) === Number(pItem.driver.car_index));
    });

    const bars = [
      { label: 'Versenyképesség (35%)', val: pItem.scores.racecraft, sub: pItem.details.racecraft },
      { label: 'Tempó – szabad levegő (30%)', val: pItem.scores.pace, sub: pItem.details.pace },
      { label: 'Kiegyensúlyozottság (20%)', val: pItem.scores.consistency, sub: pItem.details.consistency },
      { label: 'Tisztaság / Safety (15%)', val: pItem.scores.cleanliness, sub: pItem.details.cleanliness },
    ];

    detailBox.innerHTML = `
      <div class="flex items-center justify-between gap-3 mb-4">
        <div class="flex items-center gap-3 min-w-0">
          <span class="team-bar !h-9" style="background:${d._color}"></span>
          <div class="min-w-0">
            <div class="text-xs text-slate-400">Power Rank #${pItem.rank} · Cél P${d.position || '—'}</div>
            <div class="text-2xl font-black text-white truncate">${esc(d.name)}</div>
            <div class="text-xs text-slate-400">${esc(d.team_name)}${d.best_lap_time_ms ? ` · Legjobb: ${fmtLap(d.best_lap_time_ms)}` : ''}</div>
          </div>
        </div>
        <div class="px-4 py-2 rounded-xl bg-white/5 border border-white/15 text-center shrink-0">
          <div class="kicker !text-[9px]">OVR</div>
          <div class="num text-3xl font-black text-white">${pItem.scores.overall}</div>
        </div>
      </div>
      <div class="space-y-3.5">
        ${bars.map((b) => `
          <div>
            <div class="flex items-baseline justify-between text-xs mb-1">
              <span class="font-semibold text-slate-200">${b.label}</span>
              <span class="text-slate-400 truncate mx-2">${esc(b.sub)}</span>
              <span class="num font-black text-white">${b.val}</span>
            </div>
            <div class="h-2.5 rounded-full bg-white/10 overflow-hidden">
              <div class="h-full rounded-full transition-all duration-300" style="width:${b.val}%;background:${d._color}"></div>
            </div>
          </div>`).join('')}
      </div>`;

    if (chart) chart.destroy();
    if (!window.Chart) return;

    const toPts = (it) => [it.scores.pace, it.scores.consistency, it.scores.cleanliness, it.scores.racecraft];
    const datasets = [
      {
        label: `#${pItem.rank} ${d.name} (${pItem.scores.overall})`,
        data: toPts(pItem),
        borderColor: d._color,
        backgroundColor: prHexToRgba(d._color, 0.28),
        borderWidth: 2.5,
        pointBackgroundColor: d._color,
        pointRadius: 3.5,
      },
    ];
    if (cItem) {
      datasets.push({
        label: `#${cItem.rank} ${cItem.driver.name} (${cItem.scores.overall})`,
        data: toPts(cItem),
        borderColor: cItem.driver._color || '#38bdf8',
        backgroundColor: prHexToRgba(cItem.driver._color || '#38bdf8', 0.14),
        borderWidth: 2,
        borderDash: [5, 4],
        pointBackgroundColor: cItem.driver._color || '#38bdf8',
        pointRadius: 3,
      });
    }

    chart = new Chart(canvas, {
      type: 'radar',
      data: {
        labels: ['Tempó', 'Stabilitás', 'Tisztaság', 'Versenyzés'],
        datasets,
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          r: {
            min: 0,
            max: 100,
            ticks: { stepSize: 20, backdropColor: 'transparent', color: '#64748b', font: { size: 10 } },
            grid: { color: 'rgba(255,255,255,0.08)' },
            angleLines: { color: 'rgba(255,255,255,0.1)' },
            pointLabels: { color: '#e2e8f0', font: { size: 12, weight: '700' } },
          },
        },
        plugins: {
          legend: { position: 'bottom', labels: { boxWidth: 12, padding: 12 } },
        },
      },
    });
  }

  function downloadPng(aspect) {
    const { pItem, cItem } = getSelectedPair();
    const outCanvas = renderSocialCardCanvas(aspect, pItem, cItem, ctx);
    const safeName = String(pItem.driver.name || 'pilota').replace(/[^a-zA-Z0-9_-]+/g, '_');
    const url = outCanvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `f1_26_power_${safeName}_${aspect === '16:9' ? '1920x1080' : '1080x1080'}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    dlStatus.textContent = `PNG letöltve (${outCanvas.width}×${outCanvas.height} px · ${pItem.driver.name})`;
  }

  selPrimary.addEventListener('change', (e) => {
    primaryCar = Number(e.target.value);
    updateView();
  });
  selCompare.addEventListener('change', (e) => {
    compareCar = e.target.value;
    updateView();
  });
  el.querySelectorAll('[data-pr-car]').forEach((tr) => {
    tr.addEventListener('click', () => {
      primaryCar = Number(tr.dataset.prCar);
      selPrimary.value = String(primaryCar);
      updateView();
    });
  });
  el.querySelector('#pr-dl-square').addEventListener('click', () => downloadPng('1:1'));
  el.querySelector('#pr-dl-wide').addEventListener('click', () => downloadPng('16:9'));

  updateView();

  return () => {
    if (chart) {
      chart.destroy();
      chart = null;
    }
  };
}

// --- js/views/raceList.js ---
// 21. szezon 2026 · Liga Spotlight nézet (#3 F1 Sáv + lenyitható 25-ös versenynaptár)
async function renderRaceList(app, opts = {}) {
  const roundSlug = typeof opts === 'string' ? '' : (opts?.roundSlug || '');
  const activeGroup = typeof opts === 'string' ? opts : (opts?.activeGroup || '');

  app.innerHTML = `<div class="py-24 text-center text-slate-500">Futamok betöltése…</div>`;
  const allRaces = await api.listRaces();
  const groups = getLeagueGroups();
  const calendar = getCalendar();
  const calendarTrackIds = new Set(calendar.map((c) => Number(c.track_id)));

  const allWeekends = groupRaceWeekends(allRaces);
  const weekendsByTrack = new Map();
  let otherTrackCount = 0;
  for (const w of allWeekends) {
    const tid = Number(w.primary.track_id);
    if (calendarTrackIds.has(tid)) {
      weekendsByTrack.set(tid, (weekendsByTrack.get(tid) || 0) + 1);
    } else {
      otherTrackCount += 1;
    }
  }

  const currentRound = getCurrentCalendarRound(calendar);
  const isAllFilter = roundSlug === 'osszes';
  const isOtherFilter = roundSlug === 'egyeb';
  const latestWithData = [...calendar].reverse().find((c) => (weekendsByTrack.get(Number(c.track_id)) || 0) > 0) || null;

  let activeRound = null;
  if (!isAllFilter && !isOtherFilter) {
    if (roundSlug) {
      activeRound = calendarBySlug(roundSlug);
    } else if (window.__EMBEDDED_RACES__) {
      activeRound = currentRound && (weekendsByTrack.get(Number(currentRound.track_id)) || 0) > 0
        ? currentRound
        : latestWithData;
    } else {
      activeRound = currentRound;
    }
  }

  const roundRaces = activeRound
    ? allRaces.filter((r) => Number(r.track_id) === Number(activeRound.track_id))
    : (isOtherFilter
      ? allRaces.filter((r) => !calendarTrackIds.has(Number(r.track_id)))
      : allRaces);

  const roundWeekends = groupRaceWeekends(roundRaces);
  const countsByGroup = new Map();
  for (const g of groups) countsByGroup.set(g, 0);
  for (const w of roundWeekends) {
    const grp = w.primary.league_group;
    if (grp && countsByGroup.has(grp)) {
      countsByGroup.set(grp, countsByGroup.get(grp) + 1);
    }
  }

  const filteredRaces = activeGroup ? roundRaces.filter((r) => r.league_group === activeGroup) : roundRaces;
  const weekends = groupRaceWeekends(filteredRaces);

  const groupTabHref = (grp) => {
    const gPart = grp ? `/csoport/${groupSlug(grp)}` : '';
    if (roundSlug) return `#/naptar/${roundSlug}${gPart}`;
    return grp ? `#/csoport/${groupSlug(grp)}` : '#/';
  };

  const curIdx = activeRound ? calendar.findIndex((c) => c.slug === activeRound.slug) : -1;
  const prevRound = curIdx > 0 ? calendar[curIdx - 1] : null;
  const nextRound = curIdx >= 0 && curIdx < calendar.length - 1 ? calendar[curIdx + 1] : null;
  const isCurrentWeekRound = Boolean(activeRound && currentRound && activeRound.slug === currentRound.slug);

  let leftStepHtml = `<span class="px-2 text-xs text-slate-600 select-none">‹</span>`;
  if (prevRound) {
    leftStepHtml = `<a href="#/naptar/${esc(prevRound.slug)}" class="cal-nav-step" title="${esc(prevRound.label)}">
      <span>‹</span>${flagSvg(prevRound.flag)}<span class="hidden sm:inline">${esc(prevRound.circuit)}</span>
    </a>`;
  } else if (!activeRound && latestWithData) {
    leftStepHtml = `<a href="#/naptar/${esc(latestWithData.slug)}" class="cal-nav-step" title="Legfrissebb forduló: ${esc(latestWithData.label)}">
      ${flagSvg(latestWithData.flag)}<span class="hidden sm:inline">#${latestWithData.round} ${esc(latestWithData.circuit)}</span>
    </a>`;
  }

  let triggerLabelHtml = `${esc(SEASON_TITLE)} · Összes futam (${allWeekends.length})`;
  if (activeRound) {
    triggerLabelHtml = `${flagSvg(activeRound.flag)}<span>#${activeRound.round} · ${esc(activeRound.label)}</span><span class="num text-red-200 font-normal hidden sm:inline">${esc(fmtCalendarDateFull(activeRound.date))}</span>`;
  } else if (isOtherFilter) {
    triggerLabelHtml = `<span>Más pályák (${otherTrackCount})</span>`;
  }

  const nextStepHtml = nextRound
    ? `<a href="#/naptar/${esc(nextRound.slug)}" class="cal-nav-step" title="${esc(nextRound.label)}">
        <span class="hidden sm:inline">${esc(nextRound.circuit)}</span>${flagSvg(nextRound.flag)}<span>›</span>
      </a>`
    : '';

  const calendarSection = `
    <div class="mb-5 fade-in">
      <div class="cal-nav-bar">
        <div class="flex items-center gap-2 min-w-0">${leftStepHtml}</div>

        <button type="button" id="btn-cal-drawer" aria-expanded="false" class="cal-nav-trigger">
          ${triggerLabelHtml}
          <span data-cal-caret class="text-xs text-red-200 ml-1 whitespace-nowrap">▼ ${calendar.length} futam</span>
        </button>

        <div class="flex items-center gap-2">
          ${nextStepHtml}
          ${currentRound && !isCurrentWeekRound ? `
          <a href="#/" class="px-2.5 py-1.5 rounded-lg border border-amber-400/35 bg-amber-500/10 hover:bg-amber-500/20 text-amber-200 text-xs font-bold transition inline-flex items-center gap-1.5 whitespace-nowrap" title="Vissza az aktuális versenyhét helyszínére: ${esc(currentRound.label)}">
            ${flagSvg(currentRound.flag, 'w-3.5 h-2.5')}<span>Aktuális (#${currentRound.round})</span>
          </a>` : ''}
          <a href="#/naptar/osszes" class="px-2.5 py-1.5 rounded-lg border text-xs font-bold transition ${isAllFilter ? 'border-f1red bg-f1red text-white' : 'border-white/10 text-slate-400 hover:text-white'}">
            Összes (${allWeekends.length})
          </a>
        </div>
      </div>

      <div id="cal-drawer" class="cal-drawer hidden">
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
          ${calendar.map((c) => {
            const cnt = weekendsByTrack.get(Number(c.track_id)) || 0;
            const isOn = activeRound?.slug === c.slug;
            const isCurCal = currentRound?.slug === c.slug;
            const cls = isOn ? 'active' : (cnt > 0 ? 'has-data' : '');
            const curCls = !isOn && isCurCal ? 'ring-1 ring-amber-400/50' : '';
            return `
            <a href="#/naptar/${esc(c.slug)}" class="cal-drawer-item ${cls} ${curCls}" title="${esc(c.round + '. forduló · ' + fmtCalendarDateFull(c.date) + ' · ' + c.label + (isCurCal ? ' (aktuális hét)' : ''))}">
              <span class="flex items-center gap-2 min-w-0">
                ${flagSvg(c.flag)}
                <span class="truncate">${c.round}. ${esc(c.circuit || c.label)}</span>
                ${isCurCal ? '<span class="text-[9px] font-bold px-1 rounded bg-amber-500/20 text-amber-200 border border-amber-400/35 shrink-0">AKT.</span>' : ''}
              </span>
              <span class="num text-xs opacity-80 shrink-0">${cnt > 0 ? `[${cnt}]` : esc(fmtCalendarDate(c.date))}</span>
            </a>`;
          }).join('')}
          ${otherTrackCount > 0 ? `
          <a href="#/naptar/egyeb" class="cal-drawer-item ${isOtherFilter ? 'active' : 'has-data'}">
            <span class="truncate">Más pályák</span>
            <span class="num text-xs opacity-80 shrink-0">[${otherTrackCount}]</span>
          </a>` : ''}
        </div>
      </div>
    </div>`;

  let pageKicker = SEASON_TITLE;
  let pageTitle = activeGroup ? esc(activeGroup) : 'Bajnoki futamok';
  if (activeRound) {
    pageKicker = `${activeRound.round}. forduló · ${fmtCalendarDateFull(activeRound.date)}${isCurrentWeekRound ? ' · Aktuális forduló' : ''}`;
    pageTitle = activeRound.label;
  } else if (isOtherFilter) {
    pageKicker = `${SEASON_TITLE} · Naptáron kívüli pályák`;
    pageTitle = 'Más pályák';
  }

  const groupSeg = `
    <div class="group-seg">
      <a href="${groupTabHref('')}" class="group-seg-btn ${!activeGroup ? 'active' : ''}">
        <span>Összes</span>
        <span class="num text-xs opacity-75">${roundWeekends.length}</span>
      </a>
      ${groups.map((g) => {
        const count = countsByGroup.get(g) || 0;
        const st = groupColor(g);
        const isOn = activeGroup === g;
        return `
        <a href="${groupTabHref(g)}" class="group-seg-btn ${isOn ? 'active' : ''}">
          <span class="w-2 h-2 rounded-full" style="background:${st?.hex || '#94a3b8'}"></span>
          <span>${esc(g)}</span>
          <span class="num text-xs ${count ? 'text-slate-200' : 'text-slate-600'}">${count}</span>
        </a>`;
      }).join('')}
    </div>`;

  const header = `
    ${calendarSection}
    <div class="flex flex-wrap items-center justify-between gap-4 pb-4 mb-5 border-b border-white/10 fade-in">
      <div class="flex items-center gap-3 min-w-0">
        ${activeRound ? flagSvg(activeRound.flag, 'w-7 h-5') : ''}
        <div class="min-w-0">
          <div class="kicker text-red-400">${esc(pageKicker)}</div>
          <h1 class="text-3xl md:text-4xl font-black text-white tracking-tight mt-0.5 truncate">${esc(pageTitle)}</h1>
        </div>
      </div>
      ${groupSeg}
    </div>`;

  const bindDrawer = () => {
    const drawerBtn = app.querySelector('#btn-cal-drawer');
    const drawerEl = app.querySelector('#cal-drawer');
    if (drawerBtn && drawerEl) {
      drawerBtn.addEventListener('click', () => {
        const open = drawerEl.classList.toggle('hidden') === false;
        drawerBtn.setAttribute('aria-expanded', String(open));
        const caret = drawerBtn.querySelector('[data-cal-caret]');
        if (caret) caret.textContent = open ? '▲ Bezárás' : `▼ ${calendar.length} futam`;
      });
    }
  };

  if (!weekends.length) {
    if (activeRound) {
      const todayIso = fmtLocalDateIso();
      const isPastOrToday = activeRound.date && activeRound.date <= todayIso;
      const emptyHeading = isPastOrToday
        ? `${activeRound.label} (${fmtCalendarDateFull(activeRound.date)}) – az eredmények feltöltése folyamatban`
        : (isCurrentWeekRound
          ? `${activeRound.label} (${fmtCalendarDateFull(activeRound.date)}) – aktuális forduló`
          : `${activeRound.label} (${fmtCalendarDateFull(activeRound.date)}) – közelgő forduló`);
      const prevHasData = prevRound && (weekendsByTrack.get(Number(prevRound.track_id)) || 0) > 0;
      const prevQuickLink = prevHasData
        ? `<div class="mt-4"><a href="#/naptar/${esc(prevRound.slug)}" class="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition">← Előző forduló eredményei: #${prevRound.round} ${esc(prevRound.label)}</a></div>`
        : '';
      const emptyBody = (activeGroup
        ? `A ${esc(activeGroup)} csoportból még nem érkezett futam erre a helyszínre.`
        : (isPastOrToday
          ? 'Ez a forduló már lefutott, az eredmények hamarosan feltöltésre kerülnek.'
          : 'Amint lezajlik az időmérő és a verseny, itt jelennek meg az eredmények.')) + prevQuickLink;
      app.innerHTML = header + emptyState(emptyHeading, emptyBody);
      bindDrawer();
      return;
    }
    app.innerHTML = header + emptyState(
      activeGroup ? `${activeGroup} – még nincs rögzített futam` : 'Még nincs rögzített futam',
      'Amint feltöltésre kerül egy időmérő vagy verseny, itt fog megjelenni.',
    );
    bindDrawer();
    return;
  }

  const officialWeekends = weekends.filter((w) => !isPracticeWeekend(w));
  const practiceWeekends = weekends.filter((w) => isPracticeWeekend(w));

  const officialHtml = officialWeekends.map((entry, i) => {
    const r = entry.primary;
    const isRace = isRaceSession(r.session_type);
    const isQuali = isQualiSession(r.session_type);
    const qualis = entry.sessions.filter((s) => isQualiSession(s.session_type) && s.session_uid !== r.session_uid);
    const mainQuali = qualis[qualis.length - 1] || null;

    const roundOfCard = activeRound || calendarForTrackId(r.track_id);
    const title = raceDisplayTitle(r);
    const showSub = !hasRedundantTrackSubtitle(r.custom_title, r.track_name, roundOfCard);
    const progress = isRace && r.total_laps ? `${r.laps_completed}/${r.total_laps}` : `${r.laps_completed}`;
    const kindPill = isQuali
      ? `<span class="px-2 py-0.5 rounded bg-purple-600 text-white font-bold uppercase tracking-wider text-xs">${esc(sessionTypeLabel(r.session_type, r.session_type_name))}</span>`
      : (isRace
        ? `<span class="px-2 py-0.5 rounded bg-f1red text-white font-bold uppercase tracking-wider text-xs">Éles futam</span>`
        : `<span class="px-2 py-0.5 rounded bg-slate-700 text-white font-bold uppercase tracking-wider text-xs">${esc(sessionTypeLabel(r.session_type, r.session_type_name))}</span>`);

    let middleBoxHtml = '';
    if (mainQuali) {
      middleBoxHtml = `
        <div class="rounded-xl bg-black/30 border border-white/10 p-3.5 flex items-center gap-3 min-w-0">
          <span class="team-bar !h-9 shrink-0" style="background:${teamColor(mainQuali.winner_team)}"></span>
          <div class="min-w-0">
            <div class="kicker !text-xs">Pole pozíció</div>
            <div class="text-base font-black text-purple-100 truncate">${esc(mainQuali.winner_name || '—')}</div>
            <div class="text-xs text-slate-400 truncate num">${esc(mainQuali.winner_team || '')}${mainQuali.fastest_lap_ms ? ` · ${fmtLap(mainQuali.fastest_lap_ms)}` : ''}</div>
          </div>
        </div>`;
    } else if (!isQuali && r.fastest_lap_ms) {
      middleBoxHtml = `
        <div class="rounded-xl bg-black/30 border border-white/10 p-3.5 flex items-center gap-3 min-w-0">
          <span class="team-bar !h-9 shrink-0" style="background:${teamColor(r.fastest_lap_team)}"></span>
          <div class="min-w-0">
            <div class="kicker !text-xs">Leggyorsabb kör</div>
            <div class="text-base font-bold text-purple-200 truncate">${esc(r.fastest_lap_driver || '—')}</div>
            <div class="text-xs text-slate-400 truncate num">${esc(r.fastest_lap_team || '')} · ${fmtLap(r.fastest_lap_ms)}</div>
          </div>
        </div>`;
    } else {
      middleBoxHtml = `
        <div class="rounded-xl bg-black/30 border border-white/10 p-3.5 flex items-center min-w-0">
          <div>
            <div class="kicker !text-xs">Pole pozíció</div>
            <div class="text-sm text-slate-500 mt-1">Nincs időmérő adat</div>
          </div>
        </div>`;
    }

    return `
    <div class="spotlight-card p-5 space-y-4 fade-in" style="animation-delay:${Math.min(i, 8) * 25}ms">
      <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div class="flex flex-wrap items-center gap-2">
          ${kindPill}
          ${groupBadge(r.league_group)}
          <span class="text-slate-300">${esc(fmtDate(r.recorded_at))}</span>
        </div>
        <div class="flex flex-wrap items-center gap-3">
          ${!isQuali && r.fastest_lap_ms && mainQuali ? `<span class="text-purple-200 num font-semibold inline-flex items-center gap-1">${stopwatchIcon('w-3.5 h-3.5 text-purple-300')}${fmtLap(r.fastest_lap_ms)} · ${esc(r.fastest_lap_driver)}</span>` : ''}
          <span class="num text-slate-300">${esc(progress)} kör · ${esc(r.num_drivers)} pilóta</span>
        </div>
      </div>

      <div>
        <h3 class="text-2xl font-black text-white tracking-tight">${esc(title)}</h3>
        ${showSub ? `<div class="text-xs text-slate-400 mt-0.5">${esc(r.track_name)}</div>` : ''}
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div class="rounded-xl bg-black/30 border border-white/10 p-3.5 flex items-center gap-3 min-w-0">
          <span class="team-bar !h-9 shrink-0" style="background:${teamColor(r.winner_team)}"></span>
          <div class="min-w-0">
            <div class="kicker !text-xs">${isQuali ? 'Pole pozíció' : 'Futamgyőztes'}</div>
            <div class="text-base font-black text-white truncate">${esc(r.winner_name || '—')}</div>
            <div class="text-xs text-slate-400 truncate">${esc(r.winner_team || '')}</div>
          </div>
        </div>

        ${middleBoxHtml}

        <div class="rounded-xl bg-black/30 border border-white/10 p-3.5 flex flex-col justify-center gap-2">
          <a href="#/race/${esc(r.session_uid)}" class="w-full py-2 px-3 rounded-lg bg-f1red hover:bg-red-600 text-white text-xs font-bold text-center transition">
            ${isQuali ? '⏱ Időmérő megnyitása →' : '🏁 Futam végeredmény →'}
          </a>
          ${isRace ? `
          <a href="#/race/${esc(r.session_uid)}/animacio" class="w-full py-1.5 px-3 rounded-lg border border-red-500/40 bg-red-500/10 hover:bg-red-500/20 text-red-200 text-xs font-semibold text-center transition">
            🎬 Verseny-animáció
          </a>` : ''}
          ${qualis.map((q) => `
          <a href="#/race/${esc(q.session_uid)}" class="w-full py-1.5 px-3 rounded-lg border border-purple-500/40 bg-purple-500/15 hover:bg-purple-500/25 text-purple-200 text-xs font-semibold text-center transition">
            ⏱ ${esc(sessionTypeLabel(q.session_type, q.session_type_name))} megnyitása
          </a>`).join('')}
        </div>
      </div>
    </div>`;
  }).join('');

  const practiceHtml = practiceWeekends.length ? `
    <div class="space-y-2.5">
      <div class="kicker">Gyakorló / tesztfutamok (${practiceWeekends.length})</div>
      <div class="panel divide-y divide-white/5 overflow-hidden">
        ${practiceWeekends.map((entry) => {
          const r = entry.primary;
          const isQuali = isQualiSession(r.session_type);
          const qualis = entry.sessions.filter((s) => isQualiSession(s.session_type) && s.session_uid !== r.session_uid);
          const title = raceDisplayTitle(r);
          return `
          <div class="px-4 py-3 flex flex-wrap items-center justify-between gap-3 hover:bg-white/[0.03] text-xs">
            <div class="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
              <span class="num text-slate-400 shrink-0">${esc(fmtDate(r.recorded_at))}</span>
              ${!activeGroup ? groupBadge(r.league_group) : ''}
              <a href="#/race/${esc(r.session_uid)}" class="font-bold text-slate-100 hover:text-white truncate">${esc(title)}</a>
              <span class="inline-flex items-center gap-1.5 text-slate-300">
                <span class="team-bar !h-3.5" style="background:${teamColor(r.winner_team)}"></span>
                <span>${esc(r.winner_name || '—')}</span>
              </span>
              ${r.fastest_lap_ms ? `<span class="text-purple-300 num hidden sm:inline-flex items-center gap-1">${stopwatchIcon('w-3.5 h-3.5')}${fmtLap(r.fastest_lap_ms)}</span>` : ''}
            </div>
            <div class="flex flex-wrap items-center gap-2 shrink-0">
              ${qualis.map((q) => `
              <a href="#/race/${esc(q.session_uid)}" class="px-2.5 py-1.5 rounded-lg border border-purple-500/35 bg-purple-500/10 hover:bg-purple-500/20 text-purple-200 font-semibold inline-flex items-center gap-1.5 transition" title="Időmérő (${esc(q.winner_name || '')})">
                <span>⏱</span>
                <span class="w-1.5 h-3 rounded-full inline-block" style="background:${teamColor(q.winner_team)}"></span>
                <span>${esc(q.winner_name || sessionTypeLabel(q.session_type, q.session_type_name))}</span>
                ${q.fastest_lap_ms ? `<span class="num opacity-90">· ${fmtLap(q.fastest_lap_ms)}</span>` : ''}
              </a>`).join('')}
              ${!isQuali ? `
              <a href="#/race/${esc(r.session_uid)}/animacio" class="px-2.5 py-1.5 rounded-lg border border-red-500/35 bg-red-500/10 hover:bg-red-500/20 text-red-200 font-semibold transition" title="Verseny-animáció">🎬 Animáció</a>` : ''}
              <a href="#/race/${esc(r.session_uid)}" class="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold transition">
                ${isQuali ? 'Időmérő →' : 'Futam →'}
              </a>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>` : '';

  app.innerHTML = header + `<div class="space-y-5">${officialHtml}${practiceHtml}</div>`;
  bindDrawer();
}

// --- js/views/raceDetail.js ---
// Verseny részletező: fejléc + hétvége szakaszváltó + fülek












const TABS = [
  { id: 'eredmeny', label: 'Végeredmény', render: renderClassification },
  { id: 'animacio', label: '🎬 Verseny-animáció', render: renderReplay, raceOnly: true },
  { id: 'korido', label: 'Köridő-elemző', render: renderLapAnalysis },
  { id: 'racetrace', label: 'Race Trace', render: renderRaceTrace, raceOnly: true },
  { id: 'pozicio', label: 'Pozíciógrafikon', render: renderPositions, raceOnly: true },
  { id: 'gumik', label: 'Gumistratégia', render: renderTyreStints },
  { id: 'ertekeles', label: 'Pilóta-értékelés', render: renderPowerRankings, raceOnly: true },
  { id: 'esemenyek', label: 'Események & Speed Trap', render: renderEvents },
  { id: 'statisztika', label: 'Statisztikák', render: renderStats },
];

let cache = { uid: null, ctx: null, summary: null, roundObj: null, weekendSessions: [] };
let cleanup = null;
async function renderRaceDetail(app, uid, tabId) {
  if (cache.uid !== uid) {
    app.innerHTML = `<div class="py-24 text-center text-slate-500">Futam betöltése…</div>`;
    const [res, allRaces] = await Promise.all([
      api.getRace(uid),
      api.listRaces().catch(() => []),
    ]);
    const roundObj = calendarForTrackId(res.data?.session?.track_id);
    const matched = groupRaceWeekends(allRaces).find((w) => w.sessions.some((s) => String(s.session_uid) === String(uid)));
    const weekendSessions = matched ? matched.sessions : [];
    const ctxObj = buildContext(res.data);
    if (ctxObj.isRace) {
      const qualiMeta = weekendSessions.find((s) => isQualiSession(s.session_type) && String(s.session_uid) !== String(uid));
      if (qualiMeta) {
        const qRes = await api.getRace(qualiMeta.session_uid).catch(() => null);
        ctxObj.pairedQuali = qRes?.data || null;
      }
    }
    cache = {
      uid,
      ctx: ctxObj,
      summary: res.summary,
      roundObj,
      weekendSessions,
    };
  }
  const visibleTabs = TABS.filter((t) => !t.raceOnly || cache.ctx.isRace);
  const tab = visibleTabs.find((t) => t.id === tabId) || visibleTabs[0];

  if (!app.querySelector(`[data-race-shell="${uid}"]`)) {
    app.innerHTML = shell(cache.ctx, cache.summary, uid, visibleTabs, cache.roundObj, cache.weekendSessions);
  }

  app.querySelectorAll('[data-tab]').forEach((el) => el.classList.toggle('active', el.dataset.tab === tab.id));
  if (cleanup) { cleanup(); cleanup = null; }
  const content = app.querySelector('#tab-content');
  content.innerHTML = '';
  content.classList.remove('fade-in'); void content.offsetWidth; content.classList.add('fade-in');
  cleanup = tab.render(content, cache.ctx) || null;
  return () => {
    if (cleanup) {
      cleanup();
      cleanup = null;
    }
  };
}

function stat(label, value, sub = '', extra = '') {
  return `<div class="panel px-4 py-3 ${extra}">
    <div class="kicker !text-[10px]">${label}</div>
    <div class="text-white font-bold truncate">${value}</div>
    ${sub ? `<div class="text-xs text-slate-400 truncate">${sub}</div>` : ''}
  </div>`;
}

function shell(ctx, summary, uid, visibleTabs, roundObj, weekendSessions) {
  const { race, leader, fastest, isRace, isQuali } = ctx;
  const s = race.session;
  const temps = [s.air_temperature != null ? `Levegő ${s.air_temperature}°C` : '', s.track_temperature != null ? `Aszfalt ${s.track_temperature}°C` : '']
    .filter(Boolean).join(' · ');
  const finished = ctx.drivers.filter((d) => d._finished).length;
  const timed = ctx.drivers.filter((d) => d.best_lap_time_ms > 0).length;
  const winnerLabel = isRace ? 'Győztes' : (isQuali ? 'Pole pozíció' : 'Leggyorsabb');
  const lapsValue = isRace && s.total_laps ? `${summary.laps_completed} / ${s.total_laps}` : `${summary.laps_completed}`;

  const groupSlugStr = race.league_group ? groupSlug(race.league_group) : '';
  const groupHref = roundObj && groupSlugStr
    ? `#/naptar/${esc(roundObj.slug)}/csoport/${groupSlugStr}`
    : (groupSlugStr ? `#/csoport/${groupSlugStr}` : '#/');

  const title = raceDisplayTitle({ ...race, track_name: s.track_name });
  const hasCustomTitle = !hasRedundantTrackSubtitle(race.custom_title, s.track_name, roundObj);

  const sessionSwitcher = weekendSessions.length > 1
    ? `<div class="flex flex-wrap items-center gap-1.5">
        <span class="text-xs text-slate-500 mr-1">Hétvége:</span>
        ${weekendSessions.map((sess) => {
          const isCur = String(sess.session_uid) === String(uid);
          const cls = isQualiSession(sess.session_type) ? 'session-pill-quali' : 'session-pill-race';
          const icon = isQualiSession(sess.session_type) ? '⏱️' : '🏁';
          return `<a href="#/race/${esc(sess.session_uid)}" class="session-pill ${cls} ${isCur ? 'active' : ''}">
            <span>${icon}</span><span>${esc(sessionTypeLabel(sess.session_type, sess.session_type_name))}</span>
          </a>`;
        }).join('')}
      </div>`
    : '';

  return `
  <div data-race-shell="${esc(uid)}">
    <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
      <div class="flex flex-wrap items-center gap-2 text-sm text-slate-400">
        <a href="#/" class="hover:text-white">← Versenynaptár</a>
        ${roundObj ? `<span>·</span><a href="#/naptar/${esc(roundObj.slug)}" class="hover:text-white inline-flex items-center gap-1.5">${flagSvg(roundObj.flag, 'w-4 h-3')}<span>${esc(roundObj.label)}</span></a>` : ''}
        ${groupSlugStr ? `<span>·</span><a href="${groupHref}" class="hover:text-white">${esc(race.league_group)}</a><span>·</span><a href="#/tabella/csoport/${groupSlugStr}" class="hover:text-white text-amber-300/90">🏆 Tabella</a>` : ''}
      </div>
      ${sessionSwitcher}
    </div>

    <div class="panel relative overflow-hidden p-5 md:p-6 mb-4">
      <div class="absolute inset-y-0 right-0 w-1/2 opacity-[0.07] pointer-events-none"
           style="background: repeating-linear-gradient(-55deg, #fff 0 18px, transparent 18px 36px)"></div>
      <div class="relative flex flex-wrap items-end justify-between gap-4">
        <div>
          <div class="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            ${groupBadge(race.league_group)}
            <span class="px-1.5 py-0.5 rounded bg-f1red text-white font-bold uppercase tracking-wider text-[10px]">${esc(sessionTypeLabel(s.session_type, s.session_type_name))}</span>
            <span>${esc(fmtDate(race.recorded_at))}</span>
            <span class="hidden sm:inline">· UID <span class="num">${esc(race.session_uid)}</span></span>
          </div>
          <h1 class="text-3xl md:text-5xl font-black text-white tracking-tight mt-1">${esc(title)}</h1>
          ${hasCustomTitle ? `<div class="text-sm text-slate-400 mt-1">${esc(s.track_name)}</div>` : ''}
        </div>
        <div class="text-right text-sm text-slate-400">
          <div class="text-2xl">${WEATHER_ICONS[s.weather] || ''} <span class="text-base text-slate-200 font-semibold align-middle">${esc(s.weather_name)}</span></div>
          <div>${esc(temps)}</div>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
      ${stat(winnerLabel, `<span class="team-bar !h-4 align-middle mr-2" style="background:${teamColor(leader?.team_name)}"></span>${esc(leader?.name || '—')}`, esc(leader?.team_name || ''))}
      ${stat('Leggyorsabb kör', `<span class="inline-flex items-center gap-1.5 text-purple-200">${stopwatchIcon('w-4 h-4')}<span class="num">${fmtLap(fastest?.ms)}</span></span>`,
        fastest ? `${esc(fastest.driver?.name || '')}${fastest.lap ? ` · ${fastest.lap}. kör` : ''}` : '', '!border-purple-500/30')}
      ${stat('Körök', `<span class="num">${lapsValue}</span>`, s.track_length_m ? `${(s.track_length_m / 1000).toFixed(3)} km-es pálya` : '')}
      ${isRace
        ? stat('Célba ért', `<span class="num">${finished} / ${ctx.drivers.length}</span>`, `${ctx.drivers.length - finished} kieső / nem klasszifikált`)
        : stat('Időt futott', `<span class="num">${timed} / ${ctx.drivers.length}</span>`, `${ctx.drivers.length - timed} idő nélkül`)}
    </div>

    <div class="border-b border-white/10 mb-5 overflow-x-auto">
      <nav class="flex gap-1 md:gap-4 -mb-px">
        ${visibleTabs.map((t) => `<a href="#/race/${esc(uid)}/${t.id}" data-tab="${t.id}" class="tab-btn px-3 py-3 font-bold text-sm md:text-base">${t.label}</a>`).join('')}
      </nav>
    </div>

    <div id="tab-content"></div>
  </div>`;
}

// --- js/views/standings.js ---
// Bajnoki Tabella (Egyéni + Konstruktőri + Fordulónkénti mátrix + Pontverseny grafikon)


function stNormKey(name) {
  const raw = String(name || '').trim().toLowerCase();
  if (!raw) return '';
  const stripped = raw.replace(/^f1hl[\s_-]*/i, '').replace(/[\s_-]+/g, '');
  return stripped || raw.replace(/[\s_-]+/g, '');
}

function stScoreForDriver(d, raceData, cfg) {
  if (Number(d.result_status) === 5) return 0;
  if (cfg.points_mode === 'race_payload') {
    return Number(d.points || 0);
  }
  const stype = Number(raceData?.session?.session_type || 0);
  const titleLow = String(raceData?.custom_title || '').toLowerCase();
  const isSprint = stype === 16 || titleLow.includes('sprint');
  const table = isSprint ? cfg.points_sprint : cfg.points_race;
  const flPt = Number(cfg.fastest_lap_point || 0);
  const flTopN = Math.max(1, Number(cfg.fastest_lap_top_n || 10));

  const validBest = (raceData?.drivers || [])
    .filter((x) => Number(x.result_status) !== 5 && Number(x.best_lap_time_ms || 0) > 0)
    .sort((a, b) => a.best_lap_time_ms - b.best_lap_time_ms)[0] || null;

  if (d.manual_points_override != null) return Math.max(0, Number(d.manual_points_override));
  if (Number(d.result_status) !== 3) return 0;
  const pos = Number(d.position || 0);
  if (pos < 1) return 0;
  const base = pos <= table.length ? Number(table[pos - 1] || 0) : 0;
  const hasFl = flPt > 0 && validBest && Number(validBest.car_index) === Number(d.car_index) && pos <= flTopN;
  return base + (hasFl ? flPt : 0);
}

function stScoreForQualiDriver(d, cfg) {
  if (Number(d.result_status) === 5) return 0;
  if (cfg.points_mode === 'race_payload') {
    return Number(d.points || 0);
  }
  if (d.manual_points_override != null) return Math.max(0, Number(d.manual_points_override));
  if (!(Number(d.best_lap_time_ms || 0) > 0)) return 0;
  const pos = Number(d.position || 0);
  const table = cfg.points_quali || [];
  return pos >= 1 && pos <= table.length ? Number(table[pos - 1] || 0) : 0;
}

function stBallastBadge(kg, baseKg = 0) {
  const val = Math.max(0, Number(kg || 0));
  const base = Math.max(0, Number(baseKg || 0));
  const extra = Math.max(0, val - base);
  if (val <= 0) {
    return '<span class="num text-slate-600 text-xs" title="Halmozott időmérős sikerballaszt: 0 kg (csak időmérőn érvényes, futamon nincs súly)">0 kg</span>';
  }
  if (extra <= 0) {
    return `<span class="num px-2 py-0.5 rounded text-xs font-semibold bg-white/[0.06] text-slate-300 border border-white/10" title="Alap időmérős súly: +${val} kg (csak időmérőn érvényes, futamon nincs súly)">+${val} kg</span>`;
  }
  const cls = val >= 80
    ? 'bg-rose-500/20 text-rose-200 border border-rose-400/35'
    : (val >= 40
      ? 'bg-orange-500/20 text-orange-200 border border-orange-400/35'
      : 'bg-amber-500/15 text-amber-200 border border-amber-400/30');
  const breakdown = base > 0 ? `${base} kg alap + ${extra} kg halmozott` : 'halmozott';
  return `<span class="num px-2 py-0.5 rounded text-xs font-bold ${cls}" title="Összes időmérős súly: +${val} kg (${breakdown}) — csak időmérőn érvényes, futamon nincs súly">+${val} kg</span>`;
}

function stComparePlacements(aArr, bArr) {
  const len = Math.max(aArr.length, bArr.length);
  for (let p = 1; p <= 22; p++) {
    let ac = 0;
    let bc = 0;
    for (let i = 0; i < len; i++) {
      if (aArr[i] === p) ac++;
      if (bArr[i] === p) bc++;
    }
    if (bc !== ac) return bc - ac;
  }
  return 0;
}
function computeStandingsData(raceDetails, champCfg, activeGroup, qualiDetails = []) {
  const cfg = getChampionshipConfig(champCfg);
  const baseKg = Math.max(0, Number(cfg.ballast_base_kg || 0));
  const maxKg = Number(cfg.ballast_max_kg || 0) > 0 ? Number(cfg.ballast_max_kg) : Infinity;
  const driversMap = new Map();
  const teamsMap = new Map();

  const baselineList = cfg.baseline_drivers?.[activeGroup] || [];
  const hasGroupBaseline = Boolean(
    baselineList.length || Object.keys(cfg.baseline_teams?.[activeGroup] || {}).length
  );
  const rawCutoff = cfg.baseline_through_round && typeof cfg.baseline_through_round === 'object'
    ? Number(cfg.baseline_through_round[activeGroup] || 0)
    : Number(cfg.baseline_through_round || 0);
  const cutoffRound = hasGroupBaseline ? Math.max(0, rawCutoff) : 0;
  const raceByUid = new Map();
  for (const r of raceDetails || []) {
    const rUid = String(r?.data?.session_uid || r?.summary?.session_uid || '');
    if (rUid) raceByUid.set(rUid, r);
  }
  const isArchivedRaceObj = (r) => {
    if (!(cutoffRound > 0) || !r) return false;
    const cal = calendarForTrackId(r.data?.session?.track_id ?? r.summary?.track_id);
    const rnd = Number(cal?.round || 0);
    return rnd > 0 && rnd <= cutoffRound;
  };
  const hasGroupRoster = baselineList.length > 0;
  const aliasToKey = new Map();
  const rosterKeys = new Set();
  for (const b of baselineList) {
    const ck = stNormKey(b.name);
    if (!ck) continue;
    rosterKeys.add(ck);
    aliasToKey.set(ck, ck);
    for (const al of b.aliases || []) {
      const ak = stNormKey(al);
      if (ak) aliasToKey.set(ak, ck);
    }
  }
  const resolveKey = (name) => {
    const k = stNormKey(name);
    return aliasToKey.get(k) || k;
  };
  const isOfficialDriver = (name) => {
    const rk = resolveKey(name);
    return Boolean(rk) && (!hasGroupRoster || rosterKeys.has(rk));
  };

  const ensureDriver = (name, teamName, allowTeamOverwrite = true) => {
    const key = resolveKey(name);
    if (!driversMap.has(key)) {
      driversMap.set(key, {
        key,
        name: String(name).trim(),
        team_name: String(teamName || '').trim(),
        points: 0,
        baselinePoints: 0,
        qualiPoints: 0,
        ballastKg: baseKg,
        baselineBallastKg: 0,
        wins: 0,
        podiums: 0,
        poles: 0,
        fastestLaps: 0,
        races: 0,
        dnfs: 0,
        penaltyPoints: 0,
        finishes: [],
        rounds: {},
        cumulative: [],
      });
    }
    const row = driversMap.get(key);
    if (teamName && row.team_name !== 'Tartalékos' && (allowTeamOverwrite || !row.team_name)) {
      row.team_name = String(teamName).trim();
    }
    return row;
  };

  const ensureTeam = (teamName) => {
    const tName = String(teamName || '').trim();
    if (!tName || /^tartal[eé]kos$/i.test(tName)) return null;
    const key = tName.toLowerCase();
    if (!teamsMap.has(key)) {
      teamsMap.set(key, {
        key,
        name: tName,
        color: teamColor(tName),
        points: 0,
        baselinePoints: 0,
        wins: 0,
        podiums: 0,
        finishes: [],
        rounds: {},
        cumulative: [],
      });
    }
    return teamsMap.get(key);
  };

  // Nyitó / korrekciós pontok és súlyok alkalmazása az aktív csoporthoz
  for (const b of baselineList) {
    const row = ensureDriver(b.name, b.team_name || '');
    const pts = Number(b.points || 0);
    const bKg = Math.max(0, Number(b.ballast_kg || 0));
    row.points += pts;
    row.baselinePoints += pts;
    if (bKg > 0) {
      row.ballastKg = Math.min(maxKg, Math.max(baseKg, bKg));
      row.baselineBallastKg = row.ballastKg;
    }
    row.wins += Number(b.wins || 0);
    row.podiums += Number(b.podiums || 0);
    row.penaltyPoints += Number(b.penalty_points || 0);
    if (b.team_name) ensureTeam(b.team_name);
  }
  for (const [tName, tPts] of Object.entries(cfg.baseline_teams?.[activeGroup] || {})) {
    const tRow = ensureTeam(tName);
    if (tRow) {
      tRow.points += Number(tPts || 0);
      tRow.baselinePoints += Number(tPts || 0);
    }
  }

  // Párosított időmérők (Időmérő pontok + Pole pozíció + büntetőpontok)
  const poleByRaceUid = new Map();
  const qualiByRaceUid = new Map();
  for (const q of qualiDetails) {
    const qArchived = q.targetRaceUid ? isArchivedRaceObj(raceByUid.get(String(q.targetRaceUid))) : false;
    const qDrivers = [...(q.data?.drivers || [])].sort((a, b) => (a.position || 999) - (b.position || 999));
    for (const qd of qDrivers) {
      const pp = Number(qd.steward_penalty_points || 0);
      if (!qArchived && pp > 0 && isOfficialDriver(qd.name)) {
        const row = ensureDriver(qd.name, qd.team_name);
        row.penaltyPoints += pp;
      }
    }
    const p1 = qDrivers.find((x) => Number(x.position) === 1 && Number(x.result_status) !== 5);
    if (q.targetRaceUid) {
      const keyUid = String(q.targetRaceUid);
      qualiByRaceUid.set(keyUid, { drivers: qDrivers, pole: p1 || null });
      if (p1) poleByRaceUid.set(keyUid, p1);
    }
  }

  const orderedRaces = [...raceDetails].sort((a, b) => {
    const ca = calendarForTrackId(a.data?.session?.track_id ?? a.summary?.track_id);
    const cb = calendarForTrackId(b.data?.session?.track_id ?? b.summary?.track_id);
    const ra = Number(ca?.round || 999);
    const rb = Number(cb?.round || 999);
    if (ra !== rb) return ra - rb;
    const da = a.summary?.recorded_at || a.data?.recorded_at || '';
    const db = b.summary?.recorded_at || b.data?.recorded_at || '';
    if (da && db && da !== db) return da.localeCompare(db);
    return 0;
  });

  const roundMeta = [];
  let totalOverflowDeductionKg = 0;

  for (const r of orderedRaces) {
    const data = r.data || {};
    const uid = String(data.session_uid || r.summary?.session_uid || '');
    const isArchived = isArchivedRaceObj(r);
    const preRoundKg = new Map();
    for (const [k, drv] of driversMap.entries()) preRoundKg.set(k, drv.ballastKg);
    const cal = calendarForTrackId(data.session?.track_id ?? r.summary?.track_id);
    const shortCode = cal?.slug ? cal.slug.slice(0, 3).toUpperCase() : `#${roundMeta.length + 1}`;
    const isSprint = Number(data.session?.session_type) === 16 || String(data.custom_title || '').toLowerCase().includes('sprint');
    roundMeta.push({
      uid,
      round: cal?.round || null,
      flag: cal?.flag || '',
      short: shortCode,
      title: (data.custom_title || '').trim() || data.session?.track_name || 'Futam',
      isSprint,
      isBaselineArchived: isArchived,
    });

    const poleDrv = poleByRaceUid.get(uid) || null;
    const poleKey = poleDrv ? resolveKey(poleDrv.name) : '';
    const qByKey = new Map();
    for (const qd of (qualiByRaceUid.get(uid)?.drivers || [])) {
      const qKey = resolveKey(qd.name);
      if (!qKey) continue;
      qByKey.set(qKey, {
        key: qKey,
        name: qd.name,
        team_name: qd.team_name,
        pos: Number(qd.position || 0),
        pts: stScoreForQualiDriver(qd, cfg),
        consumed: false,
      });
    }
    const validBest = (data.drivers || [])
      .filter((x) => Number(x.result_status) !== 5 && Number(x.best_lap_time_ms || 0) > 0)
      .sort((a, b) => a.best_lap_time_ms - b.best_lap_time_ms)[0] || null;
    const flKey = validBest ? resolveKey(validBest.name) : '';

    for (const d of data.drivers || []) {
      const dKey = resolveKey(d.name);
      const tRow = ensureTeam(d.team_name);
      const rPts = stScoreForDriver(d, data, cfg);
      const qEntry = qByKey.get(dKey);
      let qPts = 0;
      let qPos = null;
      if (qEntry) {
        qEntry.consumed = true;
        qPts = qEntry.pts;
        qPos = qEntry.pos || null;
      }
      const poleBonus = cfg.pole_point > 0 && poleKey && dKey === poleKey ? Number(cfg.pole_point) : 0;
      const pts = rPts + qPts + poleBonus;

      const pos = Number(d.position || 0);
      const finished = Number(d.result_status) === 3;
      const isDsq = Number(d.result_status) === 5;

      if (isOfficialDriver(d.name)) {
        const row = ensureDriver(d.name, d.team_name, !isArchived);
        if (!preRoundKg.has(row.key)) preRoundKg.set(row.key, row.ballastKg);
        if (!isArchived) {
          row.points += pts;
          row.qualiPoints += qPts;
          row.penaltyPoints += Number(d.steward_penalty_points || 0);
        }
        row.races += 1;
        if (poleKey && row.key === poleKey) row.poles += 1;
        if (flKey && row.key === flKey) row.fastestLaps += 1;

        if (finished && pos === 1) row.wins += 1;
        if (finished && pos >= 1 && pos <= 3) row.podiums += 1;
        if (!finished) row.dnfs += 1;
        if (finished && pos >= 1) row.finishes.push(pos);

        let rawBallastGain = 0;
        let ballastDelta = 0;
        if (!isArchived && !isSprint && Array.isArray(cfg.ballast_race) && cfg.ballast_race.length) {
          if (finished && pos >= 1 && pos <= cfg.ballast_race.length) {
            rawBallastGain = Number(cfg.ballast_race[pos - 1] || 0);
            ballastDelta = rawBallastGain;
            row.ballastKg += rawBallastGain;
          } else if (Number(cfg.ballast_deduction_kg || 0) > 0 && row.ballastKg > baseKg) {
            const ded = Math.min(row.ballastKg - baseKg, Number(cfg.ballast_deduction_kg || 0));
            ballastDelta = -ded;
            row.ballastKg = Math.max(baseKg, row.ballastKg - ded);
          }
        }

        row.rounds[uid] = {
          pos: isDsq ? 'DSQ' : (!finished ? 'DNF' : pos),
          rawPos: pos,
          finished,
          dsq: isDsq,
          archived: isArchived,
          points: pts,
          racePoints: rPts,
          qualiPoints: qPts,
          qPos,
          ballastDelta,
          rawBallastGain,
          overflowKg: 0,
          fastestLap: flKey === row.key,
          pole: poleKey === row.key,
        };
      }

      if (tRow) {
        if (!isArchived) tRow.points += pts;
        if (finished && pos === 1) tRow.wins += 1;
        if (finished && pos >= 1 && pos <= 3) tRow.podiums += 1;
        if (finished && pos >= 1) tRow.finishes.push(pos);
        const prevT = tRow.rounds[uid] || { points: 0, bestPos: 99 };
        tRow.rounds[uid] = {
          points: prevT.points + pts,
          bestPos: finished && pos >= 1 ? Math.min(prevT.bestPos, pos) : prevT.bestPos,
        };
      }
    }

    for (const qEntry of qByKey.values()) {
      if (qEntry.consumed || qEntry.pts <= 0) continue;
      const tRow = ensureTeam(qEntry.team_name);
      if (isOfficialDriver(qEntry.name)) {
        const row = ensureDriver(qEntry.name, qEntry.team_name, !isArchived);
        if (!isArchived) {
          row.points += qEntry.pts;
          row.qualiPoints += qEntry.pts;
        }
        row.rounds[uid] = {
          pos: 'DNS',
          rawPos: 0,
          finished: false,
          dsq: false,
          archived: isArchived,
          points: qEntry.pts,
          racePoints: 0,
          qualiPoints: qEntry.pts,
          qPos: qEntry.pos || null,
          ballastDelta: 0,
          rawBallastGain: 0,
          overflowKg: 0,
          fastestLap: false,
          pole: poleKey === row.key,
        };
      }
      if (tRow) {
        if (!isArchived) tRow.points += qEntry.pts;
        const prevT = tRow.rounds[uid] || { points: 0, bestPos: 99 };
        tRow.rounds[uid] = {
          points: prevT.points + qEntry.pts,
          bestPos: prevT.bestPos,
        };
      }
    }

    if (!isArchived && !isSprint && maxKg > 0 && Number.isFinite(maxKg) && driversMap.size > 0) {
      let peakKg = maxKg;
      for (const drv of driversMap.values()) {
        if (drv.ballastKg > peakKg) peakKg = drv.ballastKg;
      }
      const overflowKg = Math.max(0, peakKg - maxKg);
      if (overflowKg > 0) {
        totalOverflowDeductionKg += overflowKg;
        if (roundMeta.length) roundMeta[roundMeta.length - 1].overflowDeductionKg = overflowKg;
        for (const [k, drv] of driversMap.entries()) {
          drv.ballastKg = Math.max(baseKg, drv.ballastKg - overflowKg);
          if (drv.rounds[uid]) {
            drv.rounds[uid].overflowKg = overflowKg;
            const before = preRoundKg.get(k) ?? drv.ballastKg;
            drv.rounds[uid].ballastDelta = drv.ballastKg - before;
          }
        }
      }
    }

    if (!isArchived) {
      for (const row of driversMap.values()) row.cumulative.push(row.points);
      for (const tRow of teamsMap.values()) tRow.cumulative.push(tRow.points);
    }
  }

  const driversList = [...driversMap.values()].sort((a, b) =>
    b.points - a.points
    || b.wins - a.wins
    || b.podiums - a.podiums
    || stComparePlacements(a.finishes, b.finishes)
    || b.races - a.races
    || a.name.localeCompare(b.name, 'hu'),
  );
  driversList.forEach((d, idx) => { d.rank = idx + 1; });

  const teamsList = [...teamsMap.values()].sort((a, b) =>
    b.points - a.points
    || b.wins - a.wins
    || b.podiums - a.podiums
    || stComparePlacements(a.finishes, b.finishes)
    || a.name.localeCompare(b.name, 'hu'),
  );
  teamsList.forEach((t, idx) => { t.rank = idx + 1; });

  return {
    config: cfg,
    rounds: roundMeta,
    drivers: driversList,
    teams: teamsList,
    totalOverflowDeductionKg,
    cutoffRound,
    archivedRoundCount: roundMeta.filter((rm) => rm.isBaselineArchived).length,
    hasBaseline: hasGroupBaseline,
  };
}

function stRoundCell(entry) {
  if (!entry) return '<td class="text-center text-slate-600 num">—</td>';
  let badge = 'text-slate-300 bg-white/[0.03]';
  if (entry.dsq) badge = 'text-red-300 bg-red-500/20 border border-red-500/30';
  else if (!entry.finished) badge = 'text-rose-300 bg-rose-500/10';
  else if (entry.rawPos === 1) badge = 'text-amber-200 bg-amber-500/25 border border-amber-400/40 font-black';
  else if (entry.rawPos === 2) badge = 'text-slate-100 bg-slate-400/20 border border-slate-300/30 font-bold';
  else if (entry.rawPos === 3) badge = 'text-orange-200 bg-orange-500/20 border border-orange-400/30 font-bold';
  else if (entry.points > 0) badge = 'text-emerald-200 bg-emerald-500/10';

  const label = entry.finished ? `P${entry.rawPos}` : entry.pos;
  const tipParts = entry.archived
    ? [`Verseny: ${label} (${entry.racePoints ?? entry.points} p — már szerepel a nyitóállásban, pontot és súlyt nem módosít)`]
    : [`Verseny: ${label} (+${entry.racePoints ?? entry.points} p)`];
  if (entry.qualiPoints > 0) {
    tipParts.push(entry.archived
      ? `Időmérő: P${entry.qPos || '?'} (${entry.qualiPoints} p — nyitóállásban)`
      : `Időmérő: P${entry.qPos || '?'} (+${entry.qualiPoints} p)`);
  }
  if (!entry.archived) {
    if (entry.overflowKg > 0) {
      const netLabel = entry.ballastDelta > 0 ? `+${entry.ballastDelta}` : String(entry.ballastDelta);
      if (entry.rawBallastGain > 0) {
        tipParts.push(`Időmérős súly: +${entry.rawBallastGain} kg, globális levonás: -${entry.overflowKg} kg (nettó: ${netLabel} kg)`);
      } else {
        tipParts.push(`Időmérős súly: globális levonás -${entry.overflowKg} kg (nettó: ${netLabel} kg)`);
      }
    } else if (entry.ballastDelta > 0) {
      tipParts.push(`Időmérős súly: +${entry.ballastDelta} kg`);
    } else if (entry.ballastDelta < 0) {
      tipParts.push(`Időmérős súly: ${entry.ballastDelta} kg`);
    }
  }

  const subPtsHtml = entry.archived
    ? `<span class="text-[10px] text-slate-400">${entry.points ? `(${entry.points}p)` : 'archív'}</span>`
    : `<span class="text-[10px] opacity-85">${entry.points ? `+${entry.points}` : '0'}${entry.qualiPoints > 0 ? `<span class="text-purple-300 ml-0.5">(${entry.qualiPoints}Q)</span>` : ''}</span>`;

  return `<td class="text-center px-1.5 py-2" title="${esc(tipParts.join(' · '))}">
    <div class="inline-flex flex-col items-center px-2 py-0.5 rounded ${badge} num text-xs">
      <span>${esc(label)}${entry.fastestLap ? '<span class="text-purple-300 ml-0.5">●</span>' : ''}</span>
      ${subPtsHtml}
    </div>
  </td>`;
}
async function renderStandings(app, opts = {}) {
  app.innerHTML = `<div class="py-24 text-center text-slate-500">Bajnoki tabella betöltése…</div>`;

  const [allRaces, champRaw] = await Promise.all([
    api.listRaces(),
    api.getChampionship().catch(() => null),
  ]);
  const champCfg = getChampionshipConfig(champRaw);
  const groups = getLeagueGroups();
  const officialSummaries = (allRaces || []).filter((r) => !r.hidden && !isPracticeWeekend(r));

  const officialCountByGroup = new Map(groups.map((g) => [g, 0]));
  for (const r of officialSummaries) {
    const grp = (r.league_group || '').trim();
    if (grp && isRaceSession(r.session_type) && officialCountByGroup.has(grp)) {
      officialCountByGroup.set(grp, officialCountByGroup.get(grp) + 1);
    }
  }

  let activeGroup = opts.activeGroup && groups.includes(opts.activeGroup) ? opts.activeGroup : '';
  if (!activeGroup) {
    activeGroup =
      groups.find((g) => (officialCountByGroup.get(g) || 0) > 0)
      || groups.find((g) => (champCfg.baseline_drivers?.[g] || []).length > 0)
      || groups[0];
  }

  const groupSummaries = officialSummaries.filter((r) => (r.league_group || '').trim() === activeGroup);
  const weekends = groupRaceWeekends(groupSummaries);
  const raceSummaries = weekends.map((w) => w.primary).filter((r) => isRaceSession(r.session_type));

  const qualiPairs = [];
  for (const w of weekends) {
    if (!isRaceSession(w.primary.session_type)) continue;
    const q = w.sessions.find((s) => isQualiSession(s.session_type));
    if (q) qualiPairs.push({ qualiUid: q.session_uid, targetRaceUid: w.primary.session_uid });
  }

  const [raceDetails, qualiDetails] = await Promise.all([
    Promise.all(raceSummaries.map((r) => api.getRace(r.session_uid).catch(() => null))),
    Promise.all(qualiPairs.map((qp) => api.getRace(qp.qualiUid).then((res) => ({ ...res, targetRaceUid: qp.targetRaceUid })).catch(() => null))),
  ]);

  const data = computeStandingsData(
    raceDetails.filter(Boolean),
    champCfg,
    activeGroup,
    qualiDetails.filter(Boolean),
  );

  let activeView = 'drivers'; // 'drivers' | 'teams' | 'matrix'
  let chart = null;

  const groupSegHtml = groups.map((g) => {
    const isOn = g === activeGroup;
    const st = groupColor(g);
    const cnt = officialCountByGroup.get(g) || 0;
    return `
      <a href="#/tabella/csoport/${groupSlug(g)}" class="group-seg-btn ${isOn ? 'active' : ''}">
        <span class="w-2 h-2 rounded-full" style="background:${st.hex}"></span>
        <span>${esc(g)}</span>
        <span class="num text-[11px] px-1.5 py-0.5 rounded bg-black/40 text-slate-300">${cnt}</span>
      </a>`;
  }).join('');

  const top3 = data.drivers.slice(0, 3);
  const stTrophySvg = (colorHex) => `<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0V4z" fill="${colorHex}"/><path d="M7 5.5H4.5A1.5 1.5 0 0 0 3 7v1a3.5 3.5 0 0 0 3.5 3.5h1M17 5.5h2.5A1.5 1.5 0 0 1 21 7v1a3.5 3.5 0 0 1-3.5 3.5h-1" stroke="${colorHex}" stroke-width="1.8" stroke-linecap="round"/><path d="M12 14v4M8.5 20.5h7M10 18h4" stroke="${colorHex}" stroke-width="2" stroke-linecap="round"/></svg>`;
  const stPodiumMeta = [
    { hex: '#fbbf24', label: 'Vezető', kickerCls: '!text-[#fbbf24]' },
    { hex: '#c0cad8', label: '2. helyezett', kickerCls: '!text-[#cbd5e1]' },
    { hex: '#d98245', label: '3. helyezett', kickerCls: '!text-[#dfa06e]' },
  ];
  const stPosNumHtml = (rank, defaultCls = 'text-white') => {
    const pod = rank >= 1 && rank <= 3 ? stPodiumMeta[rank - 1] : null;
    return pod ? `<span style="color:${pod.hex}">${rank}</span>` : `<span class="${defaultCls}">${rank}</span>`;
  };
  const baseKg = Math.max(0, Number(champCfg.ballast_base_kg || 0));
  const maxKg = Math.max(0, Number(champCfg.ballast_max_kg || 0));
  const ptsNoteParts = [
    `Verseny: ${champCfg.points_race.slice(0, 10).join('-')}${champCfg.points_race.length > 10 ? `… (Top ${champCfg.points_race.length})` : ''}`,
    champCfg.points_quali.length ? `Időmérő: ${champCfg.points_quali.join('-')}` : null,
    (baseKg > 0 || champCfg.ballast_race.length)
      ? (champCfg.ballast_race.length
        ? `Időmérős súly: ${baseKg > 0 ? `${baseKg} kg alap + ` : ''}${champCfg.ballast_race.join('-')} kg${maxKg > 0 ? ` (max ${maxKg} kg)` : ''}${champCfg.ballast_deduction_kg > 0 ? ` (levonás: -${champCfg.ballast_deduction_kg} kg)` : ''}`
        : `Időmérős alap súly: ${baseKg} kg`)
      : null,
    champCfg.fastest_lap_point > 0 ? `+${champCfg.fastest_lap_point} LK (Top ${champCfg.fastest_lap_top_n})` : null,
    champCfg.pole_point > 0 && !champCfg.points_quali.length ? `+${champCfg.pole_point} Pole` : null,
    `Büntetőpont limit: ${champCfg.penalty_point_limit}`,
  ].filter(Boolean).join(' · ');

  const bannerMsg = champCfg.status_note
    || (!data.rounds.length
      ? 'Még nincs feltöltött éles futam ehhez a csoporthoz. A régebbi fordulók a vezérlőpult kézi futamszerkesztőjével vagy UDP-vel vehetők fel.'
      : (data.rounds.length < 15 && !data.hasBaseline
        ? `Eddig ${data.rounds.length} hivatalos forduló rögzítve ehhez a csoporthoz – a korábbi futamok utólagos feltöltésével a tabella automatikusan kiegészül.`
        : ''));

  const headerHtml = `
    <div class="mb-5 fade-in">
      <div class="panel p-5 md:p-6 relative overflow-hidden mb-4">
        <div class="absolute inset-y-0 right-0 w-1/2 opacity-[0.06] pointer-events-none"
             style="background: repeating-linear-gradient(-55deg, #fff 0 18px, transparent 18px 36px)"></div>
        <div class="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <div class="kicker text-f1red">${esc(SEASON_TITLE)} · Hivatalos állás</div>
            <h1 class="text-2xl md:text-4xl font-black text-white mt-0.5">Bajnoki Tabella — ${esc(activeGroup)}</h1>
            <div class="text-xs text-slate-400 mt-1">${esc(ptsNoteParts)}</div>
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <div class="group-seg">${groupSegHtml}</div>
          </div>
        </div>
      </div>

      ${bannerMsg ? `
      <div class="panel px-4 py-3 border border-amber-400/25 bg-amber-500/10 text-xs text-amber-200 flex items-center gap-2 mb-4">
        <span>📌</span>
        <span>${esc(bannerMsg)}</span>
      </div>` : ''}
    </div>`;

  if (!data.drivers.length) {
    app.innerHTML = headerHtml + emptyState(
      `${activeGroup} — még nincs rögzített pont`,
      'Tölts fel hivatalos futamokat (vagy adj meg nyitópontokat a vezérlőpult Pontrendszer &amp; Tabella ablakában), és azonnal megjelenik az egyéni és konstruktőri állás.',
    );
    return () => {};
  }

  const leaderPts = data.drivers[0]?.points || 0;
  const penLimit = Number(champCfg.penalty_point_limit || 12);

  const podiumCards = `
    <div class="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
      ${top3.map((d, idx) => {
        const meta = stPodiumMeta[idx] || { hex: '#fbbf24', label: `${idx + 1}. helyezett`, kickerCls: '' };
        return `
        <div class="panel p-4 border ${idx === 0 ? 'border-amber-400/45 bg-amber-500/[0.06]' : 'border-white/10'}">
          <div class="flex items-center justify-between">
            <span class="kicker inline-flex items-center gap-1.5 ${meta.kickerCls}">${stTrophySvg(meta.hex)}<span>${meta.label}</span></span>
            <span class="num text-xs text-slate-400">${idx === 0 ? 'Éllovas' : `-${leaderPts - d.points} pont`}</span>
          </div>
          <div class="flex items-center gap-2.5 mt-2.5">
            <span class="team-bar !h-7" style="background:${teamColor(d.team_name)}"></span>
            <div class="min-w-0">
              <div class="text-xl font-black text-white truncate">${esc(d.name)}</div>
              <div class="text-xs text-slate-400 truncate">${esc(d.team_name)}</div>
            </div>
            <div class="ml-auto text-right">
              <div class="num text-2xl font-black text-white">${d.points}</div>
              <div class="text-[10px] text-slate-400">${d.wins} győz. · ${d.podiums} dob.</div>
              ${d.ballastKg > 0 ? `<div class="mt-1">${stBallastBadge(d.ballastKg, baseKg)}</div>` : ''}
            </div>
          </div>
        </div>`;
      }).join('')}
    </div>`;

  const driversTableHtml = `
    <div class="panel overflow-hidden mb-5">
      <div class="overflow-x-auto">
        <table class="data-table text-sm">
          <thead><tr>
            <th class="text-center w-14">Poz.</th>
            <th>Pilóta</th>
            <th>Csapat</th>
            <th class="text-center">Futam</th>
            <th class="text-center">Győzelem</th>
            <th class="text-center">Dobogó</th>
            <th class="text-center">LK</th>
            <th class="text-center">Bünt.pont</th>
            <th class="text-right">Hátrány</th>
            <th class="text-center w-20">Pont</th>
            <th class="text-center whitespace-nowrap" title="Halmozott időmérős sikerballaszt — kizárólag az időmérőn érvényes, futamon nincs súly">Súly <span class="text-[10px] font-normal text-amber-300/80 normal-case">(csak időm.)</span></th>
          </tr></thead>
          <tbody>
            ${data.drivers.map((d) => {
              const gap = d.rank === 1 ? '—' : `-${leaderPts - d.points}`;
              const pp = d.penaltyPoints;
              const ppCls = pp >= penLimit
                ? 'bg-red-500/25 text-red-200 border border-red-400/40'
                : (pp >= Math.max(4, penLimit - 4) ? 'bg-amber-500/20 text-amber-200 border border-amber-400/30' : (pp > 0 ? 'bg-white/10 text-slate-200' : 'text-slate-600'));
              return `
              <tr>
                <td class="num text-center font-black">${stPosNumHtml(d.rank, 'text-white')}</td>
                <td>
                  <div class="flex items-center gap-2.5">
                    <span class="team-bar" style="background:${teamColor(d.team_name)}"></span>
                    <span class="font-bold text-white whitespace-nowrap">${esc(d.name)}</span>
                  </div>
                </td>
                <td class="text-slate-300 whitespace-nowrap">${esc(d.team_name || '—')}</td>
                <td class="num text-center text-slate-400">${d.races}</td>
                <td class="num text-center ${d.wins ? 'text-amber-300 font-bold' : 'text-slate-500'}">${d.wins}</td>
                <td class="num text-center ${d.podiums ? 'text-slate-200 font-semibold' : 'text-slate-500'}">${d.podiums}</td>
                <td class="num text-center ${d.fastestLaps ? 'text-purple-300 font-bold' : 'text-slate-500'}">${d.fastestLaps}</td>
                <td class="text-center"><span class="num px-2 py-0.5 rounded text-xs font-bold ${ppCls}">${pp}/${penLimit}</span></td>
                <td class="num text-right text-slate-400">${gap}</td>
                <td class="num text-center font-black text-white text-base">${d.points}</td>
                <td class="text-center whitespace-nowrap">${stBallastBadge(d.ballastKg, baseKg)}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
      ${(baseKg > 0 || champCfg.ballast_race.length) ? `
      <div class="px-4 py-2.5 border-t border-white/5 bg-amber-500/[0.04] text-xs text-slate-300 flex flex-wrap items-center gap-2">
        <span>⚖️</span>
        <span><strong class="text-amber-200">Időmérős súlyozás:</strong> ${baseKg > 0 ? `az alap súly <strong class="text-white">${baseKg} kg</strong>, ` : ''}${champCfg.ballast_race.length ? `${baseKg > 0 ? 'erre halmozódnak' : 'fordulóról fordulóra halmozódnak'} a futamok Top ${champCfg.ballast_race.length} helyezéseiért járó plusz súlyok (${champCfg.ballast_race.join('-')} kg)${maxKg > 0 ? ` (max ${maxKg} kg — ${maxKg} kg túllépésekor a legnagyobb többlet mindenkitől levonódik az alap súlyig)` : ''}, és ` : ''}<strong class="text-white">kizárólag az időmérőn érvényesek</strong> — a futamon nincs súly.${champCfg.ballast_deduction_kg > 0 ? ` Súlylevonás: -${champCfg.ballast_deduction_kg} kg.` : (data.totalOverflowDeductionKg > 0 ? '' : ' Súlylevonás: 0 kg.')}</span>
        ${data.totalOverflowDeductionKg > 0 ? `<span class="ml-auto px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/30 text-amber-200 font-bold num" title="A ${maxKg} kg maximális súly túllépése miatt globálisan levont súly a futamok során">Súlylevonás: -${data.totalOverflowDeductionKg} kg</span>` : ''}
      </div>` : ''}
    </div>`;

  const teamLeaderPts = data.teams[0]?.points || 0;
  const teamsTableHtml = `
    <div class="panel overflow-hidden mb-5">
      <div class="overflow-x-auto">
        <table class="data-table text-sm">
          <thead><tr>
            <th class="text-center w-14">Poz.</th>
            <th>Csapat / Konstruktőr</th>
            <th class="text-center">Győzelem</th>
            <th class="text-center">Dobogó</th>
            <th class="text-right">Hátrány</th>
            <th class="text-center w-24">Pont</th>
          </tr></thead>
          <tbody>
            ${data.teams.map((t) => `
              <tr>
                <td class="num text-center font-black">${stPosNumHtml(t.rank, 'text-white')}</td>
                <td>
                  <div class="flex items-center gap-2.5">
                    <span class="team-bar" style="background:${t.color}"></span>
                    <span class="font-bold text-white">${esc(t.name)}</span>
                  </div>
                </td>
                <td class="num text-center ${t.wins ? 'text-amber-300 font-bold' : 'text-slate-500'}">${t.wins}</td>
                <td class="num text-center ${t.podiums ? 'text-slate-200 font-semibold' : 'text-slate-500'}">${t.podiums}</td>
                <td class="num text-right text-slate-400">${t.rank === 1 ? '—' : `-${teamLeaderPts - t.points}`}</td>
                <td class="num text-center font-black text-white text-base">${t.points}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`;

  const matrixHtml = data.rounds.length ? `
    <div class="panel overflow-hidden mb-5">
      <div class="overflow-x-auto">
        <table class="data-table text-xs md:text-sm">
          <thead><tr>
            <th class="text-center w-12">Poz.</th>
            <th>Pilóta</th>
            ${data.rounds.map((rm) => `
              <th class="text-center whitespace-nowrap">
                <a href="#/race/${esc(rm.uid)}" class="hover:text-white inline-flex flex-col items-center gap-0.5" title="${esc(rm.title)}">
                  <span class="inline-flex items-center gap-1">${flagSvg(rm.flag, 'w-4 h-3')}<span>${rm.round ? `#${rm.round} ` : ''}${esc(rm.short)}</span></span>
                  ${rm.isSprint ? '<span class="text-[9px] text-amber-300">SPRINT</span>' : ''}
                  ${rm.isBaselineArchived ? '<span class="text-[9px] text-sky-300/80 font-semibold" title="Már szerepel a nyitóállásban — a helyezések és a mátrix kiegészülnek, a pont és súly nem változik">ALAP</span>' : ''}
                  ${!rm.isBaselineArchived && rm.overflowDeductionKg > 0 ? `<span class="text-[9px] text-amber-300 font-bold num" title="Maximális súly túllépése miatti globális súlylevonás">-${rm.overflowDeductionKg}kg</span>` : ''}
                </a>
              </th>`).join('')}
            <th class="text-center">Össz.</th>
            <th class="text-center whitespace-nowrap" title="Halmozott időmérős sikerballaszt — csak időmérőn érvényes, futamon nincs súly">Súly (csak időm.)</th>
          </tr></thead>
          <tbody>
            ${data.drivers.map((d) => `
              <tr>
                <td class="num text-center font-bold">${stPosNumHtml(d.rank, 'text-slate-300')}</td>
                <td class="whitespace-nowrap">
                  <div class="flex items-center gap-2">
                    <span class="team-bar !h-4" style="background:${teamColor(d.team_name)}"></span>
                    <span class="font-bold text-white">${esc(d.name)}</span>
                  </div>
                </td>
                ${data.rounds.map((rm) => stRoundCell(d.rounds[rm.uid])).join('')}
                <td class="num text-center font-black text-white">${d.points}</td>
                <td class="text-center whitespace-nowrap">${stBallastBadge(d.ballastKg, baseKg)}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
      ${data.archivedRoundCount > 0 ? `
      <div class="px-4 py-2.5 border-t border-white/5 bg-sky-500/[0.04] text-xs text-slate-300 flex flex-wrap items-center gap-2">
        <span class="px-1.5 py-0.5 rounded bg-sky-500/15 border border-sky-400/30 text-sky-300 font-bold text-[10px]">ALAP</span>
        <span>A <strong>#1–#${data.cutoffRound}</strong> fordulók eredményei kiegészítik a helyezési statisztikákat (futamszám, győzelem, dobogó, LK) és a mátrixot, de pontjaik és súlyaik már szerepelnek a nyitóállásban.</span>
      </div>` : ''}
    </div>` : `<div class="panel p-8 text-center text-slate-400 mb-5">Nincs még fordulónként feltöltött futam a mátrixhoz.</div>`;

  const liveRounds = data.rounds.filter((rm) => !rm.isBaselineArchived);
  const hasBaselineChartAnchor = data.hasBaseline && data.cutoffRound > 0 && liveRounds.length >= 1;
  const showChart = hasBaselineChartAnchor || liveRounds.length >= 2;

  app.innerHTML = headerHtml + podiumCards + `
    <div class="border-b border-white/10 mb-5 flex flex-wrap items-center justify-between gap-3 pb-2">
      <div class="flex gap-2" id="st-tabs">
        <button type="button" data-st-tab="drivers" class="tab-btn px-3 py-2 font-bold text-sm md:text-base active">Egyéni tabella (${data.drivers.length})</button>
        <button type="button" data-st-tab="teams" class="tab-btn px-3 py-2 font-bold text-sm md:text-base">Konstruktőri tabella (${data.teams.length})</button>
        <button type="button" data-st-tab="matrix" class="tab-btn px-3 py-2 font-bold text-sm md:text-base">Fordulónkénti mátrix (${data.rounds.length})</button>
      </div>
    </div>

    <div id="st-panel-drivers">${driversTableHtml}</div>
    <div id="st-panel-teams" class="hidden">${teamsTableHtml}</div>
    <div id="st-panel-matrix" class="hidden">${matrixHtml}</div>

    ${showChart ? `
    <div class="panel p-4 md:p-5">
      <div class="kicker">Szezon íve</div>
      <h3 class="text-lg font-bold text-white mb-3">Pontverseny alakulása (Top 10 pilóta)</h3>
      <div class="relative h-[320px] md:h-[380px]">
        <canvas id="st-chart"></canvas>
      </div>
    </div>` : ''}`;

  const switchTab = (next) => {
    activeView = next;
    app.querySelectorAll('[data-st-tab]').forEach((b) => b.classList.toggle('active', b.dataset.stTab === activeView));
    app.querySelector('#st-panel-drivers').classList.toggle('hidden', activeView !== 'drivers');
    app.querySelector('#st-panel-teams').classList.toggle('hidden', activeView !== 'teams');
    app.querySelector('#st-panel-matrix').classList.toggle('hidden', activeView !== 'matrix');
  };
  app.querySelector('#st-tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-st-tab]');
    if (btn) switchTab(btn.dataset.stTab);
  });

  if (showChart && window.Chart) {
    const canvas = app.querySelector('#st-chart');
    const seenTeam = {};
    const top10 = data.drivers.slice(0, 10);
    const roundLabel = (rm) => (rm.round ? `#${rm.round} ${rm.short}` : rm.short);
    const labels = hasBaselineChartAnchor
      ? [`#1–${data.cutoffRound} Alap`, ...liveRounds.map(roundLabel)]
      : liveRounds.map(roundLabel);
    const datasets = top10.map((d) => {
      const col = teamColor(d.team_name);
      seenTeam[d.team_name] = (seenTeam[d.team_name] || 0) + 1;
      const dash = seenTeam[d.team_name] > 1 ? [6, 4] : [];
      return {
        label: `${d.rank}. ${d.name} (${d.points})`,
        data: hasBaselineChartAnchor ? [d.baselinePoints, ...d.cumulative] : d.cumulative,
        borderColor: col,
        backgroundColor: col,
        borderWidth: 2.3,
        borderDash: dash,
        pointRadius: 3,
        tension: 0.12,
      };
    });
    chart = new Chart(canvas, {
      type: 'line',
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'bottom', labels: { boxWidth: 12, padding: 12, usePointStyle: true } },
        },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.03)' } },
          y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' } },
        },
      },
    });
  }

  return () => {
    if (chart) {
      chart.destroy();
      chart = null;
    }
  };
}

// --- js/app.js ---
// Belépési pont: egyszerű hash-alapú router
//   #/                               → aktuális versenyhét helyszíne
//   #/csoport/<sorszám>              → aktuális versenyhét + csoport
//   #/naptar/osszes                  → összes futam (naptár tetején)
//   #/naptar/<slug>                  → naptárhelyszín (4 csoporttal)
//   #/naptar/<slug>/csoport/<sorsz.> → naptárhelyszín + csoport
//   #/tabella                        → bajnoki tabella
//   #/tabella/csoport/<sorszám>      → csoport bajnoki tabellája
//   #/race/<uid>/<fül>               → verseny részletező




const app = document.getElementById('app');

if (window.Chart) {
  Chart.defaults.color = '#94a3b8';
  Chart.defaults.font.family = '"Titillium Web", system-ui, sans-serif';
  Chart.defaults.borderColor = 'rgba(255,255,255,0.06)';
}

let lastView = '';
let viewCleanup = null;

function syncNavHighlight(isStandings) {
  const nEl = document.querySelector('[data-nav="naptar"]');
  const tEl = document.querySelector('[data-nav="tabella"]');
  if (nEl) {
    nEl.classList.toggle('text-white', !isStandings);
    nEl.classList.toggle('bg-white/10', !isStandings);
  }
  if (tEl) {
    tEl.classList.toggle('text-white', isStandings);
    tEl.classList.toggle('bg-white/10', isStandings);
  }
}

async function route() {
  const hash = location.hash || '#/';
  const m = hash.match(/^#\/race\/(\d+)(?:\/([a-z]+))?/);
  const std = hash.match(/^#\/tabella(?:\/csoport\/(\d+))?(?:\/)?$/);
  const calGrp = hash.match(/^#\/naptar\/([a-z0-9-]+)(?:\/csoport\/(\d+))?(?:\/)?$/);
  const cg = hash.match(/^#\/csoport\/(\d+)(?:\/)?$/);
  const view = m
    ? `race:${m[1]}`
    : (std ? `standings:${std[1] || ''}` : (calGrp ? `cal:${calGrp[1]}:${calGrp[2] || ''}` : (cg ? `group:${cg[1]}` : 'list')));

  if (view !== lastView) window.scrollTo({ top: 0 });
  if (viewCleanup && view !== lastView) {
    viewCleanup();
    viewCleanup = null;
  }
  lastView = view;
  syncNavHighlight(Boolean(std));

  try {
    if (m) {
      viewCleanup = (await renderRaceDetail(app, m[1], m[2] || 'eredmeny')) || null;
    } else if (std) {
      viewCleanup = (await renderStandings(app, { activeGroup: std[1] ? groupFromSlug(std[1]) : '' })) || null;
    } else if (calGrp) {
      viewCleanup = (await renderRaceList(app, {
        roundSlug: calGrp[1],
        activeGroup: calGrp[2] ? groupFromSlug(calGrp[2]) : '',
      })) || null;
    } else {
      viewCleanup = (await renderRaceList(app, {
        roundSlug: '',
        activeGroup: cg ? groupFromSlug(cg[1]) : '',
      })) || null;
    }
  } catch (err) {
    console.error(err);
    app.innerHTML = `<div class="panel p-8 border-red-500/30">
      <div class="text-red-400 font-bold text-lg">Hiba történt</div>
      <div class="text-slate-400 mt-1">${esc(err.message)}</div>
      <a href="#/" class="inline-block mt-4 text-sm text-white bg-white/10 hover:bg-white/15 px-3 py-1.5 rounded-md">← Vissza a versenynaptárhoz</a>
    </div>`;
  }
}

window.addEventListener('hashchange', route);
route();