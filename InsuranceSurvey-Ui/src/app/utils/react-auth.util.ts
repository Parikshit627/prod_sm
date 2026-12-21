const AUTH_KEYS = [
  'userName',
  'fullName',
  'logoUUID',
  'signUUID',
  'signName',
  'companyGenId',
  'creditUsed',
  'creditAssigned',
  'service',
  'regCode',
  'regAbbreviation',
  'roleId',
  'role',
];

export function buildReactAuthQuery(): string {
  const params = new URLSearchParams();
  AUTH_KEYS.forEach((key) => {
    const value = localStorage.getItem(key);
    if (value !== null && value !== '') {
      params.set(key, value);
    }
  });
  return params.toString();
}

/**
 * Appends the current Angular session's auth data to an internal React UI
 * link. React runs on a different origin/port locally, so it needs these
 * values to hydrate its localStorage before rendering dashboards/claims.
 */
export function appendReactAuth(url: string): string {
  const query = buildReactAuthQuery();
  if (!query) return url;
  return `${url}${url.includes('?') ? '&' : '?'}${query}`;
}
