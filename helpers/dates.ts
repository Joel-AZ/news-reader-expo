const DDMMYYYY = /^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2})(?::(\d{2}))?)?$/;

export const parseApiDate = (value?: string | null): Date | null => {
  if (!value) return null;

  const match = value.match(DDMMYYYY);
  if (match) {
    const [, dd, mm, yyyy, hh = '0', min = '0', ss = '0'] = match;
    const date = new Date(
      Number(yyyy),
      Number(mm) - 1,
      Number(dd),
      Number(hh),
      Number(min),
      Number(ss),
    );
    return Number.isNaN(date.getTime()) ? null : date;
  }

  const iso = new Date(value);
  return Number.isNaN(iso.getTime()) ? null : iso;
};

export const formatDate = (value?: string | null, locale?: string): string => {
  const date = parseApiDate(value);
  if (!date) return '';
  return date.toLocaleDateString(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};
