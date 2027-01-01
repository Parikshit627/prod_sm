const SESSION_QUERY_KEYS: Record<string, string> = {
  companyGenId: 'companyGenId',
  userName: 'userName',
  roleId: 'roleId',
  role: 'role',
  regCode: 'regCode',
  fullName: 'fullName',
  regAbbreviation: 'regAbbreviation',
  loginType: 'loginType',
  licenseNumber: 'licenseNumber',
  logoUUID: 'logoUUID',
  services: 'service',
};

/**
 * Sync the session handed over from the Angular shell into this origin's
 * localStorage, then remove the handoff params from the address bar.
 */
export function bootstrapSessionFromUrl(): void {
  if (typeof window === 'undefined') {
    return;
  }

  const params = new URLSearchParams(window.location.search);
  let changed = false;

  Object.entries(SESSION_QUERY_KEYS).forEach(([queryKey, storageKey]) => {
    const value = params.get(queryKey);
    if (value !== null && value !== '') {
      try {
        localStorage.setItem(storageKey, value);
      } catch (error) {
        console.warn('[SessionBootstrap] Unable to persist', storageKey, error);
      }
      params.delete(queryKey);
      changed = true;
    }
  });

  if (!changed) {
    return;
  }

  const query = params.toString();
  const nextUrl = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
  window.history.replaceState({}, document.title, nextUrl);
}

