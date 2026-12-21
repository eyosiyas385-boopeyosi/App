import { DEFAULT_APP_STATE, DEFAULT_BANK_PROFILE, isUssdCode } from '../data/defaults';
import { AppState, RecentRecord } from '../types/dialer';

const STORAGE_KEY = 'tecno_offline_dialer_state_v5';
const BALANCE_MIGRATION_KEY = 'tecno_offline_dialer_bal_20m_v1';

function isValidCallEntry(item: Partial<RecentRecord>): boolean {
  if (!item.target) return false;
  // Strictly calls only — never store or migrate USSD codes into Recents
  if ((item as { kind?: string }).kind === 'ussd') return false;
  if ((item as { direction?: string }).direction === 'ussd') return false;
  if (isUssdCode(item.target)) return false;
  return true;
}

function normalizeRecent(item: Partial<RecentRecord>, index: number): RecentRecord {
  const dir = item.direction;
  const direction: RecentRecord['direction'] =
    dir === 'incoming' || dir === 'missed' || dir === 'outgoing'
      ? dir
      : 'outgoing';
  return {
    id: item.id ?? `r-legacy-${index}`,
    target: item.target ?? '',
    label: item.label,
    location: item.location ?? 'Unknown',
    direction,
    hd: Boolean(item.hd),
    hideSimBadge: Boolean(item.hideSimBadge),
    missedCount:
      typeof item.missedCount === 'number' && item.missedCount > 1
        ? item.missedCount
        : undefined,
    sim: item.sim === 2 ? 2 : 1,
    timestamp: typeof item.timestamp === 'number' ? item.timestamp : Date.now(),
    responsePreview: item.responsePreview ?? '',
    durationSec: item.durationSec,
  };
}

export function loadAppState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_APP_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const rawRecents = Array.isArray(parsed.recents) ? parsed.recents : DEFAULT_APP_STATE.recents;
    const needsBalanceUpgrade = !window.localStorage.getItem(BALANCE_MIGRATION_KEY);
    const mergedBank = {
      ...DEFAULT_BANK_PROFILE,
      ...(parsed.bankProfile ?? {}),
    };
    if (needsBalanceUpgrade) {
      mergedBank.balance = 20000000;
      window.localStorage.setItem(BALANCE_MIGRATION_KEY, '1');
    }
    return {
      simProfiles: parsed.simProfiles ?? DEFAULT_APP_STATE.simProfiles,
      bankProfile: mergedBank,
      ussdMenus: Array.isArray(parsed.ussdMenus) ? parsed.ussdMenus : DEFAULT_APP_STATE.ussdMenus,
      recents: rawRecents.filter(isValidCallEntry).map(normalizeRecent),
      contacts: Array.isArray(parsed.contacts) ? parsed.contacts : DEFAULT_APP_STATE.contacts,
      preferences: {
        ...DEFAULT_APP_STATE.preferences,
        ...(parsed.preferences ?? {}),
        blockedNumbers: Array.isArray(parsed.preferences?.blockedNumbers)
          ? parsed.preferences.blockedNumbers
          : DEFAULT_APP_STATE.preferences.blockedNumbers,
      },
    };
  } catch {
    return DEFAULT_APP_STATE;
  }
}

export function saveAppState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors gracefully
  }
}

/** Exact single-line MM/DD date format matching the TECNO HiOS screenshot (e.g. 12/18) */
export function formatMmDd(timestamp: number): string {
  const d = new Date(timestamp);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${mm}/${dd}`;
}

/** Returns stacked 2-line time (02:47 / AM) for today's calls, or MM/DD for older calls */
export function formatRecentTimestamp(timestamp: number): {
  primary: string;
  secondary?: string;
} {
  const d = new Date(timestamp);
  const now = new Date();
  const isToday =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();

  if (!isToday) {
    return { primary: formatMmDd(timestamp) };
  }

  let hours = d.getHours();
  const meridiem = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  if (hours === 0) hours = 12;
  const hh = String(hours).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return { primary: `${hh}:${min}`, secondary: meridiem };
}

export function formatFullDateTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Samsung One UI 24-hour time (e.g. 13:40, 09:52) */
export function formatSamsung24hTime(timestamp: number): string {
  const d = new Date(timestamp);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

/** Samsung One UI Recents date group label (Today / Yesterday / Older) */
export function getDateGroupLabel(timestamp: number): 'Today' | 'Yesterday' | 'Older' {
  const d = new Date(timestamp);
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const yesterdayStart = todayStart - 86400000;
  if (d.getTime() >= todayStart) return 'Today';
  if (d.getTime() >= yesterdayStart) return 'Yesterday';
  return 'Older';
}

const SAMSUNG_AVATAR_COLORS = [
  '#93c54b', // lime green
  '#56c2c6', // soft cyan
  '#b48cf2', // soft violet
  '#f08a7e', // salmon coral
  '#f5b041', // warm amber
  '#64b5f6', // sky blue
  '#81c784', // mint green
  '#e57373', // dusty rose
];

export function getAvatarColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return SAMSUNG_AVATAR_COLORS[hash % SAMSUNG_AVATAR_COLORS.length];
}

export function matchesT9(text: string, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return false;
  if (text.toLowerCase().includes(q)) return true;

  const map: Record<string, string> = {
    a: '2', b: '2', c: '2',
    d: '3', e: '3', f: '3',
    g: '4', h: '4', i: '4',
    j: '5', k: '5', l: '5',
    m: '6', n: '6', o: '6',
    p: '7', q: '7', r: '7', s: '7',
    t: '8', u: '8', v: '8',
    w: '9', x: '9', y: '9', z: '9',
  };
  const digits = text
    .toLowerCase()
    .split('')
    .map((ch) => map[ch] ?? ch)
    .join('');
  return digits.includes(q);
}
