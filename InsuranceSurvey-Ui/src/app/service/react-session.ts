const SESSION_KEYS = [
  'companyGenId',
  'userName',
  'roleId',
  'role',
  'regCode',
  'fullName',
  'regAbbreviation',
  'loginType',
  'licenseNumber',
  'logoUUID',
];

/**
 * Angular (port 4200) and React (port 3000) are different origins in local
 * development, so localStorage is not shared. Append the signed-in session to
 * React links so the React app can seed its own localStorage on load.
 */
export function appendReactSessionParams(
  url: string,
  extra: Record<string, string | number | undefined | null> = {},
): string {
  const params = new URLSearchParams();
  SESSION_KEYS.forEach((key) => {
    const value = localStorage.getItem(key);
    if (value) {
      params.set(key, value);
    }
  });

  const services = localStorage.getItem('service');
  if (services) {
    params.set('services', services);
  }

  Object.entries(extra).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value));
    }
  });

  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}${params.toString()}`;
}

