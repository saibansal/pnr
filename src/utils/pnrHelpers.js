const INVALID_DATE_REGEX = /^(n\/a|unknown|unchecked|-)$/i;
const DMY_DATE_REGEX = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/;
const YMD_DATE_REGEX = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/;
const TEXT_DATE_REGEX = /(\d{1,2})[\s-]+([A-Za-z]{3,9})[\s,-]+(\d{2,4})/;
const PAREN_NUMBER_REGEX = /(?:\/|\s+|-)?(\d+)/g;
const MULTI_SPACE_REGEX = /\s+/g;
const WL_SLASH_REGEX = /W\s*\/\s*L/gi;
const DIGITS_REGEX = /\d+/;
const WAITLIST_REGEX = /W\s*\/?\s*L|WAIT/i;
const RAC_REGEX = /RAC/i;

const MONTH_MAP = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
};

const STATUS_BADGE_CLASSES = {
  Confirmed: 'cnf',
  Waitlisted: 'wl',
  RAC: 'rac'
};

const STATUS_NUMBER_MATCHERS = {
  Waitlisted: WAITLIST_REGEX,
  RAC: RAC_REGEX
};

export const SORT_OPTIONS = [
  { value: 'date_asc', label: 'Travel Date: Earliest First', shortLabel: 'Travel Date ↑' },
  { value: 'date_desc', label: 'Travel Date: Latest First', shortLabel: 'Travel Date ↓' },
  { value: 'added_desc', label: 'Recently Added', shortLabel: 'Recently Added' }
];

// Format status string with parentheses for queue numbers (e.g. "RLWL (15)")
export function cleanStatusText(statusStr) {
  if (!statusStr) return '-';
  const clean = String(statusStr).trim();
  if (clean.includes('(') && clean.includes(')')) {
    return clean;
  }
  return clean
    .replace(PAREN_NUMBER_REGEX, ' ($1)')
    .replace(MULTI_SPACE_REGEX, ' ')
    .trim()
    .replace(WL_SLASH_REGEX, 'W/L');
}

// Parse the integer queue position from a waitlist or RAC string
export function getWaitlistNumber(statusStr) {
  if (!statusStr) return 0;
  const match = String(statusStr).match(DIGITS_REGEX);
  return match ? parseInt(match[0], 10) : 0;
}

// Calculate confirmation probability label for waitlisted statuses
export function calculateChance(statusStr) {
  const upper = String(statusStr).toUpperCase();
  if (upper.includes('CNF') || upper === 'CONFIRMED' || upper.includes('RAC')) {
    return null;
  }
  const wlNo = getWaitlistNumber(statusStr);
  if (wlNo === 0) return null;

  let chance = 82 - (wlNo * 1.45);
  if (wlNo === 19) chance = 56;
  if (wlNo === 20) chance = 55;
  return `${Math.max(10, Math.min(99, Math.round(chance)))}% Chance`;
}

// Relative timestamp text e.g. "just now", "5m ago"
export function formatTimeRelative(isoString) {
  if (!isoString) return 'just now';
  const diff = Date.now() - new Date(isoString).getTime();
  if (diff < 60000) return 'just now';
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(isoString).toLocaleDateString([], { month: 'short', day: 'numeric' });
}

// Full timestamp formatting helper
export function formatTime(isoString) {
  if (!isoString) return 'Never';
  const date = new Date(isoString);
  return `${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ${date.toLocaleDateString([], { month: 'short', day: 'numeric' })}`;
}

function buildTimestamp(year, month, day) {
  if (month < 1 || month > 12) return null;
  if (day < 1 || day > 31) return null;
  return new Date(year, month - 1, day).getTime();
}

function parseDmyDate(clean) {
  const match = clean.match(DMY_DATE_REGEX);
  if (!match) return null;
  const first = parseInt(match[1], 10);
  const second = parseInt(match[2], 10);
  const year = parseInt(match[3], 10);
  const shouldSwap = second > 12 && first <= 12;
  const day = shouldSwap ? second : first;
  const month = shouldSwap ? first : second;
  return buildTimestamp(year, month, day);
}

function parseYmdDate(clean) {
  const match = clean.match(YMD_DATE_REGEX);
  if (!match) return null;
  return buildTimestamp(parseInt(match[1], 10), parseInt(match[2], 10), parseInt(match[3], 10));
}

function parseTextDate(clean) {
  const match = clean.match(TEXT_DATE_REGEX);
  if (!match) return null;
  const day = parseInt(match[1], 10);
  const monthIdx = MONTH_MAP[match[2].slice(0, 3).toLowerCase()];
  if (monthIdx === undefined) return null;
  const rawYear = parseInt(match[3], 10);
  const year = rawYear < 100 ? rawYear + 2000 : rawYear;
  return buildTimestamp(year, monthIdx + 1, day);
}

function parseWithMatchers(clean) {
  for (const parser of [parseDmyDate, parseYmdDate, parseTextDate]) {
    const result = parser(clean);
    if (result !== null) return result;
  }
  return null;
}

// Parse travel date strings into timestamp (null if missing or invalid)
export function parseJourneyDate(dateStr) {
  if (!dateStr) return null;
  const clean = String(dateStr).trim();
  if (!clean || INVALID_DATE_REGEX.test(clean)) return null;
  const matched = parseWithMatchers(clean);
  if (matched !== null) return matched;
  const parsed = Date.parse(clean);
  return Number.isNaN(parsed) ? null : parsed;
}

function getCreatedTimestamp(record) {
  return record && record.created_at ? new Date(record.created_at).getTime() : 0;
}

function compareDatesWithNullLast(dateA, dateB, descending) {
  if (dateA === null && dateB === null) return 0;
  if (dateA === null) return 1;
  if (dateB === null) return -1;
  return descending ? dateB - dateA : dateA - dateB;
}

// Sort PNR records by travel date or creation timestamp
export function comparePnrRecords(a, b, sortBy) {
  if (sortBy === 'added_desc') {
    return getCreatedTimestamp(b) - getCreatedTimestamp(a);
  }
  const dateA = parseJourneyDate(a.date_of_journey);
  const dateB = parseJourneyDate(b.date_of_journey);
  const dateDiff = compareDatesWithNullLast(dateA, dateB, sortBy === 'date_desc');
  if (dateDiff !== 0) return dateDiff;
  return getCreatedTimestamp(b) - getCreatedTimestamp(a);
}

export function getStatusBadgeClass(status) {
  return STATUS_BADGE_CLASSES[status] || 'unknown';
}

function extractStatusNumbers(passengers, pattern) {
  if (!Array.isArray(passengers)) return [];
  return passengers
    .filter((p) => pattern.test(String(p.current_status || '')))
    .map((p) => getWaitlistNumber(p.current_status))
    .filter((n) => n > 0);
}

// Format overall status badge label with current WL or RAC queue number(s)
export function getStatusBadgeLabel(record) {
  if (!record) return 'Unknown';
  const status = record.last_status || 'Unknown';
  const pattern = STATUS_NUMBER_MATCHERS[status];
  if (!pattern) return status;

  const nums = extractStatusNumbers(record.passengers, pattern);
  if (nums.length === 0) return status;

  const min = Math.min(...nums);
  const max = Math.max(...nums);
  return min === max ? `${status} (${min})` : `${status} (${min}-${max})`;
}

function formatAgeGender(p) {
  if (!p.age && !p.gender) return '';
  const agePart = p.age || '-';
  const genderPart = p.gender ? `, ${p.gender}` : '';
  return `(${agePart}${genderPart})`;
}

// Normalize passenger display fields for both list and grid views
export function formatPassengerData(p) {
  const currentClean = cleanStatusText(p.current_status);
  const bookingClean = cleanStatusText(p.booking_status);
  const chance = calculateChance(currentClean);
  const hasCoach = Boolean(p.coach && p.coach !== 'WL' && p.coach !== 'N/A' && p.coach !== '0');
  const isConfirmed = currentClean.toUpperCase().includes('CNF');
  const coachBerth = hasCoach ? `${p.coach}/${p.berth}` : '-';
  const ageGender = formatAgeGender(p);
  return { currentClean, bookingClean, chance, hasCoach, isConfirmed, coachBerth, ageGender };
}

function matchesSearchQuery(record, query) {
  if (!query) return true;
  const fields = [record.pnr_no, record.train_no, record.train_name, record.from_station, record.to_station];
  return fields.some((field) => String(field || '').toLowerCase().includes(query));
}

function matchesStatusFilter(record, selectedStatuses) {
  return selectedStatuses.length >= 3 || selectedStatuses.includes(record.last_status);
}

function matchesSingleLocation(value, selected) {
  return selected.length === 0 || selected.includes(value);
}

function matchesLocationFilter(record, selectedStates, selectedDistricts, selectedCities) {
  return (
    matchesSingleLocation(record.state, selectedStates) &&
    matchesSingleLocation(record.district, selectedDistricts) &&
    matchesSingleLocation(record.city, selectedCities)
  );
}

export function matchesPnrFilters(record, criteria) {
  if (!matchesSearchQuery(record, criteria.query)) return false;
  if (!matchesStatusFilter(record, criteria.selectedStatuses)) return false;
  return matchesLocationFilter(record, criteria.selectedStates, criteria.selectedDistricts, criteria.selectedCities);
}
