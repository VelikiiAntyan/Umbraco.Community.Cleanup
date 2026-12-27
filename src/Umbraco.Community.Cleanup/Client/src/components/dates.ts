export function toIsoDate(date: Date) {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function fromIsoDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return date;
}

export function daysAgo(days: number) {
  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - days);

  return toIsoDate(date);
}

export function yearsAgo(years: number) {
  const now = new Date();
  const date = new Date(now.getFullYear() - years, now.getMonth(), now.getDate());

  return toIsoDate(date);
}

/** The analysis counts the default dates in it, so the saved number is the one on the page. */
export function browserTimeZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

export function startOfLocalDay(value: string) {
  return fromIsoDate(value).toISOString();
}

export function startOfNextLocalDay(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day + 1);

  return date.toISOString();
}

function isIsoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const isRealDate = year >= 1000 && toIsoDate(new Date(year, month - 1, day)) === value;

  return isRealDate;
}

export function readDateParam(params: URLSearchParams, name: string, defaultValue = "") {
  const value = params.get(name);
  if (value === "") {
    return "";
  }

  const isDate = value !== null && isIsoDate(value);

  return isDate ? value : defaultValue;
}

export function writeDateParam(params: URLSearchParams, name: string, value: string, defaultValue = "") {
  if (value !== defaultValue) {
    params.set(name, value);
  }
}
