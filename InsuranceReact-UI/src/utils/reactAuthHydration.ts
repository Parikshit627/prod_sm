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

/**
 * Hydrates localStorage from auth query params passed by the Angular UI when
 * it opens the React UI on a different origin/port. The auth params are then
 * removed from the address bar while route params (type, cattleIntimationGenId,
 * etc.) are preserved.
 */
export function hydrateAuthFromUrl(): void {
  try {
    const params = new URLSearchParams(window.location.search);
    let changed = false;
    AUTH_KEYS.forEach((key) => {
      const value = params.get(key);
      if (value !== null && value !== '') {
        localStorage.setItem(key, value);
        params.delete(key);
        changed = true;
      }
    });
    if (changed) {
      const remaining = params.toString();
      const newUrl = `${window.location.pathname}${remaining ? `?${remaining}` : ''}${window.location.hash || ''}`;
      window.history.replaceState(window.history.state, '', newUrl);
    }
  } catch (error) {
    console.warn('[reactAuthHydration] Unable to hydrate auth from URL', error);
  }
}
