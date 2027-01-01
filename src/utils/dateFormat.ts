import { AppLanguage } from '../types';

export const ENGLISH_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/**
 * Formats a calendar date with the month always written as a word.
 * EN: "5 June 2027"
 * VI: "5 tháng 6 năm 2027"
 */
export function formatDateWithWordMonth(
  day: number,
  month: number,
  year: number,
  lang: AppLanguage
): string {
  if (month < 1 || month > 12 || day < 1 || day > 31 || !Number.isFinite(year)) {
    return '';
  }
  const fullYear = year < 100 ? 2000 + year : year;
  if (lang === 'en') {
    return `${day} ${ENGLISH_MONTHS[month - 1]} ${fullYear}`;
  }
  return `${day} tháng ${month} năm ${fullYear}`;
}

/**
 * Formats a month/year date with the month always written as a word.
 * EN: "June 2027"
 * VI: "tháng 6 năm 2027"
 */
export function formatMonthYearWithWord(
  month: number,
  year: number,
  lang: AppLanguage
): string {
  if (month < 1 || month > 12 || !Number.isFinite(year)) {
    return '';
  }
  const fullYear = year < 100 ? 2000 + year : year;
  if (lang === 'en') {
    return `${ENGLISH_MONTHS[month - 1]} ${fullYear}`;
  }
  return `tháng ${month} năm ${fullYear}`;
}

/**
 * Converts unambiguous numeric dates in text to word-month form for speech.
 * Never guesses ambiguous D/M vs M/D dates in English mode.
 * In Vietnamese mode, labels typically use day/month/year (DD/MM/YYYY).
 */
export function formatNumericDatesForSpeech(text: string, lang: AppLanguage): string {
  if (!text) return '';
  let out = text;

  // ISO dates: YYYY-MM-DD (always unambiguous)
  out = out.replace(/\b(20\d{2})[\/\-\.](0?[1-9]|1[0-2])[\/\-\.](0?[1-9]|[12]\d|3[01])\b/g, (_m, y, mo, d) => {
    return formatDateWithWordMonth(parseInt(d, 10), parseInt(mo, 10), parseInt(y, 10), lang);
  });

  // Full 3-part numeric dates: A/B/YYYY or A.B.YYYY or A-B-YYYY
  out = out.replace(/\b(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](20\d{2})\b/g, (match, p1Str, p2Str, yStr) => {
    const p1 = parseInt(p1Str, 10);
    const p2 = parseInt(p2Str, 10);
    const year = parseInt(yStr, 10);

    if (p1 > 12 && p2 >= 1 && p2 <= 12) {
      // Unambiguously DD/MM/YYYY
      return formatDateWithWordMonth(p1, p2, year, lang);
    }
    if (p2 > 12 && p1 >= 1 && p1 <= 12) {
      // Unambiguously MM/DD/YYYY
      return formatDateWithWordMonth(p2, p1, year, lang);
    }
    if (p1 === p2 && p1 >= 1 && p1 <= 12) {
      // Same number for day & month (e.g. 05/05/2027) -> unambiguous
      return formatDateWithWordMonth(p1, p2, year, lang);
    }
    if (p1 >= 1 && p1 <= 12 && p2 >= 1 && p2 <= 12) {
      if (lang === 'vi') {
        // Vietnamese labels usually use day/month/year
        return formatDateWithWordMonth(p1, p2, year, 'vi');
      }
      // Ambiguous order in English mode -> leave as-is so we never guess the wrong month
      return match;
    }
    return match;
  });

  // Month/Year only: MM/YYYY (do not match the tail of a 3-part date like 05/06/2027)
  out = out.replace(/(?<![\d\/\-\.])(0?[1-9]|1[0-2])[\/\-\.](20\d{2})\b/g, (_m, mo, y) => {
    return formatMonthYearWithWord(parseInt(mo, 10), parseInt(y, 10), lang);
  });

  return out;
}

/**
 * Formats a timestamp with the month as a word for display in History.
 */
export function formatTimestampWithWordMonth(ts: number, lang: AppLanguage): string {
  const date = new Date(ts);
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  if (lang === 'en') {
    return `${day} ${ENGLISH_MONTHS[month - 1]} ${year}, ${hours}:${minutes}`;
  }
  return `${day} tháng ${month} năm ${year}, ${hours}:${minutes}`;
}
